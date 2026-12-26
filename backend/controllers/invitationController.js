import { Invitation } from '../models/Invitation.js';
import { Chat } from '../models/Chat.js';
import crypto from 'crypto';

export const verifyInvitation = async (req, res) => {
  try {
    const { token } = req.params;

    const invitation = await Invitation.findOne({ token })
      .populate('createdBy', 'name email profileImage')
      .populate('chatRef');

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Invalid invitation link or token not found.',
      });
    }

    if (invitation.isRevoked) {
      return res.status(410).json({
        success: false,
        message: 'This invitation link has been revoked by the creator.',
      });
    }

    const now = new Date();
    if (invitation.expiresAt && now > new Date(invitation.expiresAt)) {
      invitation.isRevoked = true;
      await invitation.save();
      return res.status(410).json({
        success: false,
        message: 'This invitation link has expired.',
      });
    }

    if (invitation.isOneTime && invitation.isUsed) {
      return res.status(410).json({
        success: false,
        message: 'This one-time invitation link has already been used.',
      });
    }

    const chat = invitation.chatRef;
    if (!chat || !chat.isActive || chat.isExpired) {
      return res.status(410).json({
        success: false,
        message: 'The requested chat has ended or expired.',
      });
    }

    if (chat.chatType === 'temporary' && chat.expiresAt && now > new Date(chat.expiresAt)) {
      chat.isActive = false;
      chat.isExpired = true;
      await chat.save();
      return res.status(410).json({
        success: false,
        message: 'The requested chat has expired.',
      });
    }

    // Check capacity
    const currentCount = chat.participants ? chat.participants.length : 0;
    const isFull = chat.maxParticipants > 0 && currentCount >= chat.maxParticipants;

    let remainingSeconds = null;
    if (chat.chatType === 'temporary' && chat.expiresAt) {
      remainingSeconds = Math.max(0, Math.floor((new Date(chat.expiresAt).getTime() - now.getTime()) / 1000));
    }

    res.status(200).json({
      success: true,
      invitation: {
        token: invitation.token,
        isOneTime: invitation.isOneTime,
        expiresAt: invitation.expiresAt,
        inviterName: invitation.createdBy?.name || 'Someone',
        inviterAvatar: invitation.createdBy?.profileImage || '',
        chatName: chat.chatName,
        chatType: chat.chatType,
        remainingSeconds,
        currentParticipantsCount: currentCount,
        maxParticipants: chat.maxParticipants,
        isFull,
        mediaSettings: chat.defaultMediaSettings,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const joinChatWithToken = async (req, res) => {
  try {
    const { token } = req.params;
    const { guestName, guestAvatar } = req.body;

    const invitation = await Invitation.findOne({ token }).populate('chatRef');

    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invalid invitation link.' });
    }

    if (invitation.isRevoked) {
      return res.status(410).json({ success: false, message: 'Invitation link has been revoked.' });
    }

    const now = new Date();
    if (invitation.expiresAt && now > new Date(invitation.expiresAt)) {
      invitation.isRevoked = true;
      await invitation.save();
      return res.status(410).json({ success: false, message: 'Invitation link has expired.' });
    }

    if (invitation.isOneTime && invitation.isUsed) {
      return res.status(410).json({ success: false, message: 'This one-time link has already been used.' });
    }

    const chat = invitation.chatRef;
    if (!chat || !chat.isActive || chat.isExpired) {
      return res.status(410).json({ success: false, message: 'This chat has expired or ended.' });
    }

    // Determine identity: logged in user OR guest
    const isRegisteredUser = !!req.user;
    let participantId = isRegisteredUser ? req.user._id.toString() : null;
    let participantName = isRegisteredUser ? req.user.name : (guestName || 'Guest User').trim();
    let participantAvatar = isRegisteredUser ? (req.user.profileImage || '') : (guestAvatar || '');
    let guestId = null;

    if (!isRegisteredUser) {
      guestId = 'guest_' + crypto.randomBytes(6).toString('hex');
      participantId = guestId;
    }

    // Check if already in participants
    const alreadyParticipant = chat.participants.find((p) => {
      if (isRegisteredUser && p.user && p.user.toString() === participantId) return true;
      if (!isRegisteredUser && p.guestInfo && p.guestInfo.name === participantName) return true;
      return false;
    });

    if (!alreadyParticipant) {
      // Check participant capacity
      if (chat.maxParticipants > 0 && chat.participants.length >= chat.maxParticipants) {
        return res.status(403).json({
          success: false,
          message: `This chat is full (maximum ${chat.maxParticipants} participants reached).`,
        });
      }

      // Add to participants
      const newParticipant = {
        user: isRegisteredUser ? req.user._id : null,
        guestInfo: isRegisteredUser ? null : {
          guestId,
          name: participantName,
          avatar: participantAvatar,
        },
        role: 'member',
        joinedAt: new Date(),
        isOnline: true,
      };

      chat.participants.push(newParticipant);
      await chat.save();

      // If one-time link, mark as used & revoked
      if (invitation.isOneTime) {
        invitation.isUsed = true;
        invitation.isRevoked = true;
      }
      invitation.usedCount += 1;
      invitation.usedBy.push({
        userId: isRegisteredUser ? req.user._id : null,
        guestId,
        name: participantName,
        usedAt: new Date(),
      });
      await invitation.save();
    }

    // If guest, set guest cookies for subsequent API requests
    if (!isRegisteredUser) {
      res.cookie('guestId', guestId, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: false,
      });
      res.cookie('guestName', encodeURIComponent(participantName), {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: false,
      });
      res.cookie('guestAvatar', participantAvatar, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: false,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Successfully joined private chat',
      chatId: chat.chatId,
      session: {
        id: participantId,
        name: participantName,
        avatar: participantAvatar,
        isGuest: !isRegisteredUser,
        guestId,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
