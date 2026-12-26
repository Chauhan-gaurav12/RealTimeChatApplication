
import { Chat } from '../models/Chat.js';
import { Invitation } from '../models/Invitation.js';
import { Message } from '../models/Message.js';
import { Media } from '../models/Media.js';
import { SavedMedia } from '../models/SavedMedia.js';
import {
  generateSecureToken,
  generateChatId,
} from '../utils/tokenGenerator.js';

import fs from 'fs';

import {
  deleteFromCloudinary,
} from '../services/cloudinaryService.js';

// --------------------------------------------------
// HELPER: Delete Cloudinary or old local media
// --------------------------------------------------

const deleteStoredMedia = async (media) => {
  // New Cloudinary files
  if (media.cloudinaryPublicId) {
    const result = await deleteFromCloudinary(
      media.cloudinaryPublicId,
      media.cloudinaryResourceType
    );

    if (
      result?.result !== 'ok' &&
      result?.result !== 'not found'
    ) {
      throw new Error('Cloudinary media deletion failed');
    }

    return true;
  }

  // Support old locally stored files
  if (media.storagePath) {
    if (fs.existsSync(media.storagePath)) {
      await fs.promises.unlink(media.storagePath);
    }

    return true;
  }

  return true;
};

// --------------------------------------------------
// GET BASE DOMAIN
// --------------------------------------------------

const getBaseDomain = () => {
  const isProduction = process.env.NODE_ENV === 'production';

  const fallback = isProduction
    ? 'https://smokerx.vercel.app'
    : 'http://localhost:5173';

  const configuredDomain = isProduction
    ? process.env.PRODUCTION_DOMAIN
    : process.env.APP_URL;

  const domains = (configuredDomain || fallback)
    .split(',')
    .map(domain => domain.trim())
    .filter(Boolean);

  // In production, never use localhost as the frontend URL.
  const selectedDomain = isProduction
    ? domains.find(domain => !/localhost|127\.0\.0\.1/i.test(domain))
    : domains[0];

  return (selectedDomain || fallback).replace(/\/+$/, '');
};

// --------------------------------------------------
// 1. CREATE CHAT
// --------------------------------------------------

export const createChat = async (req, res) => {
  try {
    const {
      chatName,
      chatType = 'permanent',
      duration,
      maxParticipants = 2,
      linkDuration,
      isOneTime = false,
      defaultMediaSettings,
    } = req.body;

    if (!chatName || !chatName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a chat name',
      });
    }

    let chatExpiresAt = null;
    let parsedDuration = null;

    if (chatType === 'temporary') {
      parsedDuration = parseInt(duration, 10);

      if (!parsedDuration || parsedDuration <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Valid duration in minutes is required for temporary chats',
        });
      }

      chatExpiresAt = new Date(
        Date.now() + parsedDuration * 60 * 1000
      );
    }

    const chatId = generateChatId();

    const newChat = await Chat.create({
      chatId,
      ownerId: req.user._id,
      chatName: chatName.trim(),
      chatType,
      duration: parsedDuration,
      startedAt: new Date(),
      expiresAt: chatExpiresAt,
      maxParticipants: parseInt(maxParticipants, 10) || 2,

      participants: [
        {
          user: req.user._id,
          guestInfo: null,
          role: 'owner',
          joinedAt: new Date(),
          isOnline: true,
        },
      ],

      defaultMediaSettings: {
        expirationDuration:
          defaultMediaSettings?.expirationDuration || 300,

        allowSave:
          defaultMediaSettings?.allowSave !== undefined
            ? defaultMediaSettings.allowSave
            : true,

        allowDownload:
          defaultMediaSettings?.allowDownload !== undefined
            ? defaultMediaSettings.allowDownload
            : false,
      },
    });

    // Generate invitation token
    const inviteToken = generateSecureToken(10);

    let inviteExpiresAt = null;

    if (linkDuration && parseInt(linkDuration, 10) > 0) {
      inviteExpiresAt = new Date(
        Date.now() + parseInt(linkDuration, 10) * 60 * 1000
      );
    } else if (chatExpiresAt) {
      inviteExpiresAt = chatExpiresAt;
    }

    const invitation = await Invitation.create({
      chatId: newChat.chatId,
      chatRef: newChat._id,
      token: inviteToken,
      createdBy: req.user._id,
      expiresAt: inviteExpiresAt,
      isOneTime: !!isOneTime,
    });

    const baseDomain = getBaseDomain();
    const joinUrl = `${baseDomain}/join/${inviteToken}`;

    return res.status(201).json({
      success: true,
      message: 'Private chat created successfully',

      chat: newChat,

      invitation: {
        token: invitation.token,
        joinUrl,
        expiresAt: invitation.expiresAt,
        isOneTime: invitation.isOneTime,
      },
    });

  } catch (error) {
    console.error('Create chat error:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// --------------------------------------------------
// 2. GET USER CHATS
// --------------------------------------------------

export const getUserChats = async (req, res) => {
  try {
    const userId = req.user._id;

    const chats = await Chat.find({
      $or: [
        { ownerId: userId },
        { 'participants.user': userId },
      ],
    })
      .populate('ownerId', 'name email profileImage')
      .populate(
        'participants.user',
        'name email profileImage status lastSeen'
      )
      .sort({ updatedAt: -1 });

    const now = new Date();

    const formattedChats = await Promise.all(
      chats.map(async (chat) => {
        const isTemporary = chat.chatType === 'temporary';

        let remainingSeconds = null;
        let isExpired = chat.isExpired;

        if (isTemporary && chat.expiresAt) {
          const diffMs =
            new Date(chat.expiresAt).getTime() - now.getTime();

          remainingSeconds = Math.max(
            0,
            Math.floor(diffMs / 1000)
          );

          if (diffMs <= 0) {
            isExpired = true;
          }
        }

        const lastMessage = await Message.findOne({
          chatId: chat.chatId,
        })
          .sort({ createdAt: -1 })
          .select('message messageType senderName createdAt');

        let activeInvitation = null;

        if (
          chat.ownerId &&
          chat.ownerId._id.toString() === userId.toString()
        ) {
          const inv = await Invitation.findOne({
            chatId: chat.chatId,
            isRevoked: false,
            isUsed: false,
          }).sort({ createdAt: -1 });

          if (inv) {
            activeInvitation = {
              token: inv.token,
              joinUrl: `${getBaseDomain()}/join/${inv.token}`,
              expiresAt: inv.expiresAt,
              isOneTime: inv.isOneTime,
            };
          }
        }

        return {
          id: chat._id,
          chatId: chat.chatId,
          chatName: chat.chatName,
          chatType: chat.chatType,
          duration: chat.duration,
          startedAt: chat.startedAt,
          expiresAt: chat.expiresAt,
          remainingSeconds,

          isActive: chat.isActive && !isExpired,
          isExpired,

          maxParticipants: chat.maxParticipants,
          participantsCount: chat.participants.length,
          participants: chat.participants,

          owner: chat.ownerId,
          lastMessage,
          activeInvitation,
          updatedAt: chat.updatedAt,
        };
      })
    );

    return res.status(200).json({
      success: true,
      chats: formattedChats,
    });

  } catch (error) {
    console.error('Get user chats error:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// --------------------------------------------------
// 3. GET CHAT DETAILS
// --------------------------------------------------

export const getChatDetails = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findOne({ chatId })
      .populate(
        'ownerId',
        'name email profileImage status lastSeen'
      )
      .populate(
        'participants.user',
        'name email profileImage status lastSeen'
      );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    const now = new Date();

    let remainingSeconds = null;
    let isExpired = chat.isExpired;

    if (chat.chatType === 'temporary' && chat.expiresAt) {
      const diffMs =
        new Date(chat.expiresAt).getTime() - now.getTime();

      remainingSeconds = Math.max(
        0,
        Math.floor(diffMs / 1000)
      );

      if (diffMs <= 0) {
        isExpired = true;
      }
    }

    const inv = await Invitation.findOne({
      chatId: chat.chatId,
      isRevoked: false,
      isUsed: false,
    }).sort({ createdAt: -1 });

    let activeInvitation = null;

    if (inv) {
      activeInvitation = {
        token: inv.token,
        joinUrl: `${getBaseDomain()}/join/${inv.token}`,
        expiresAt: inv.expiresAt,
        isOneTime: inv.isOneTime,
      };
    }

    return res.status(200).json({
      success: true,

      chat: {
        id: chat._id,
        chatId: chat.chatId,
        chatName: chat.chatName,
        chatType: chat.chatType,
        duration: chat.duration,
        startedAt: chat.startedAt,
        expiresAt: chat.expiresAt,
        remainingSeconds,

        isActive: chat.isActive && !isExpired,
        isExpired,

        maxParticipants: chat.maxParticipants,
        participants: chat.participants,
        owner: chat.ownerId,

        defaultMediaSettings: chat.defaultMediaSettings,
        activeInvitation,
        createdAt: chat.createdAt,
      },
    });

  } catch (error) {
    console.error('Get chat details error:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// --------------------------------------------------
// 4. END CHAT
// --------------------------------------------------

export const endChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findOne({ chatId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Only owner can end chat
    if (String(chat.ownerId) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the chat owner can end this conversation',
      });
    }

    chat.isActive = false;
    chat.isExpired = true;
    chat.endedAt = new Date();
    chat.endedBy = req.user._id;

    await chat.save();

    // Revoke invitations
    await Invitation.updateMany(
      { chatId, isRevoked: false },
      { isRevoked: true }
    );

    // Delete chat media from Cloudinary
    const chatMedias = await Media.find({ chatId });

    let deletedCount = 0;
    let failedCount = 0;

    for (const media of chatMedias) {
      media.isExpired = true;

      try {
        await deleteStoredMedia(media);

        media.deletedFromDisk = true;
        deletedCount++;

      } catch (deleteError) {
        media.deletedFromDisk = false;
        failedCount++;

        console.error(
          `Media deletion failed (${media._id}):`,
          deleteError.message
        );
      }

      await media.save();
    }

    // Remove saved media references
    await SavedMedia.deleteMany({ chatId });

    return res.status(200).json({
      success: true,
      message: 'Chat ended successfully',

      mediaDeleted: deletedCount,
      mediaCleanupPending: failedCount,
    });

  } catch (error) {
    console.error('End chat error:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// --------------------------------------------------
// 5. DELETE CHAT
// --------------------------------------------------

export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findOne({ chatId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Only owner can delete chat
    if (String(chat.ownerId) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the chat owner can delete this chat',
      });
    }

    // Find all media belonging to chat
    const chatMedias = await Media.find({ chatId });

    const failedMedia = [];

    for (const media of chatMedias) {
      try {
        await deleteStoredMedia(media);

        media.deletedFromDisk = true;
        await media.save();

      } catch (deleteError) {
        media.deletedFromDisk = false;
        await media.save();

        failedMedia.push({
          mediaId: media._id,
          error: deleteError.message,
        });

        console.error(
          `Media deletion failed (${media._id}):`,
          deleteError.message
        );
      }
    }

    // Keep database records if any Cloudinary deletion failed.
    if (failedMedia.length > 0) {
      return res.status(502).json({
        success: false,
        message: 'Some media files could not be deleted. Please retry.',
        failedMedia,
      });
    }

    // Delete database records after successful file deletion
    await Media.deleteMany({ chatId });
    await SavedMedia.deleteMany({ chatId });
    await Message.deleteMany({ chatId });
    await Invitation.deleteMany({ chatId });
    await Chat.deleteOne({ chatId });

    return res.status(200).json({
      success: true,
      message: 'Chat and all associated records deleted permanently',
    });

  } catch (error) {
    console.error('Delete chat error:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// --------------------------------------------------
// 6. GENERATE NEW INVITATION
// --------------------------------------------------

export const generateNewInvitation = async (req, res) => {
  try {
    const { chatId } = req.params;

    const {
      isOneTime = false,
      linkDuration,
    } = req.body;

    const chat = await Chat.findOne({ chatId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    if (String(chat.ownerId) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the chat owner can generate invitation links',
      });
    }

    if (chat.isExpired || !chat.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Cannot create invitation for an expired or inactive chat',
      });
    }

    // Revoke previous active links
    await Invitation.updateMany(
      { chatId, isRevoked: false },
      { isRevoked: true }
    );

    let expiresAt = null;

    if (linkDuration && parseInt(linkDuration, 10) > 0) {
      expiresAt = new Date(
        Date.now() + parseInt(linkDuration, 10) * 60 * 1000
      );
    } else if (chat.expiresAt) {
      expiresAt = chat.expiresAt;
    }

    const token = generateSecureToken(10);

    const newInvitation = await Invitation.create({
      chatId: chat.chatId,
      chatRef: chat._id,
      token,
      createdBy: req.user._id,
      expiresAt,
      isOneTime: !!isOneTime,
    });

    const joinUrl = `${getBaseDomain()}/join/${token}`;

    return res.status(201).json({
      success: true,
      message: 'New invitation link generated',

      invitation: {
        token: newInvitation.token,
        joinUrl,
        expiresAt: newInvitation.expiresAt,
        isOneTime: newInvitation.isOneTime,
      },
    });

  } catch (error) {
    console.error('Generate invitation error:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// --------------------------------------------------
// 7. REVOKE INVITATION
// --------------------------------------------------

export const revokeInvitation = async (req, res) => {
  try {
    const { token } = req.params;

    const invitation = await Invitation.findOne({ token })
      .populate('chatRef');

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Invitation not found',
      });
    }

    if (
      String(invitation.createdBy) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only the invitation creator can revoke this link',
      });
    }

    invitation.isRevoked = true;

    await invitation.save();

    return res.status(200).json({
      success: true,
      message: 'Invitation link has been revoked',
    });

  } catch (error) {
    console.error('Revoke invitation error:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
