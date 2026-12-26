import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Chat } from '../models/Chat.js';
import { Message } from '../models/Message.js';
import { Media } from '../models/Media.js';

// Map of userId/guestId to Set of socketIds
const activeUserSockets = new Map();

export const initSocketHandler = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const guestInfo = socket.handshake.auth?.guest;

      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          const user = await User.findById(decoded.id).select('name email profileImage');
          if (user) {
            socket.user = {
              id: user._id.toString(),
              name: user.name,
              avatar: user.profileImage || '',
              isGuest: false,
            };
            return next();
          }
        } catch {
          // Fall through
        }
      }

      if (guestInfo && guestInfo.id) {
        socket.user = {
          id: guestInfo.id,
          name: guestInfo.name || 'Guest User',
          avatar: guestInfo.avatar || '',
          isGuest: true,
        };
        return next();
      }

      // Anonymous connection allowed, identity resolved upon joinChat
      socket.user = {
        id: 'anon_' + socket.id,
        name: 'Guest',
        avatar: '',
        isGuest: true,
      };
      next();
    } catch (err) {
      next(err);
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user?.id;
    if (userId) {
      if (!activeUserSockets.has(userId)) {
        activeUserSockets.set(userId, new Set());
      }
      activeUserSockets.get(userId).add(socket.id);
    }

    console.log(`[Socket] Client connected: ${socket.id} (User: ${socket.user?.name || 'Anon'})`);

    // 1. JOIN CHAT ROOM
    socket.on('joinChat', async ({ chatId, user }) => {
      try {
        if (!chatId) return;

        const effectiveUser = user || socket.user;
        const roomName = `chat:${chatId}`;
        socket.join(roomName);

        const chat = await Chat.findOne({ chatId })
          .populate('ownerId', 'name profileImage status lastSeen')
          .populate('participants.user', 'name profileImage status lastSeen');

        if (!chat) {
          socket.emit('error', { message: 'Chat room not found' });
          return;
        }

        // Check expiration
        const now = new Date();
        if (chat.isExpired || (chat.chatType === 'temporary' && chat.expiresAt && now >= new Date(chat.expiresAt))) {
          chat.isExpired = true;
          chat.isActive = false;
          await chat.save();
          socket.emit('chatExpired', {
            chatId,
            message: 'This private chat has expired.',
          });
          return;
        }

        // Update participant online status in chat
        let participantFound = false;
        for (const p of chat.participants) {
          if (p.user && p.user._id.toString() === effectiveUser.id) {
            p.isOnline = true;
            p.lastSeen = now;
            participantFound = true;
          } else if (p.guestInfo && p.guestInfo.guestId === effectiveUser.id) {
            p.isOnline = true;
            p.lastSeen = now;
            participantFound = true;
          }
        }

        if (participantFound) {
          await chat.save();
        }

        // Broadcast updated participant roster to everyone in the chat room
        const activeRoster = chat.participants.map((p) => {
          if (p.user) {
            return {
              id: p.user._id.toString(),
              name: p.user.name,
              avatar: p.user.profileImage || '',
              role: p.role,
              isOnline: p.isOnline,
              lastSeen: p.lastSeen,
              joinedAt: p.joinedAt,
              isGuest: false,
            };
          }
          return {
            id: p.guestInfo?.guestId || 'guest',
            name: p.guestInfo?.name || 'Guest',
            avatar: p.guestInfo?.avatar || '',
            role: p.role,
            isOnline: p.isOnline,
            lastSeen: p.lastSeen,
            joinedAt: p.joinedAt,
            isGuest: true,
          };
        });

        io.to(roomName).emit('participantsUpdated', {
          chatId,
          participants: activeRoster,
          total: activeRoster.length,
          maxParticipants: chat.maxParticipants,
        });

        // Inform others that this participant has entered
        socket.to(roomName).emit('userOnline', {
          userId: effectiveUser.id,
          userName: effectiveUser.name,
          chatId,
        });

        // Send current remaining seconds if temporary
        if (chat.chatType === 'temporary' && chat.expiresAt) {
          const remainingSeconds = Math.max(
            0,
            Math.floor((new Date(chat.expiresAt).getTime() - now.getTime()) / 1000)
          );
          socket.emit('chatRemainingTime', {
            chatId,
            remainingSeconds,
            expiresAt: chat.expiresAt,
          });
        }
      } catch (err) {
        console.error('[Socket] joinChat error:', err.message);
      }
    });

    // 2. LEAVE CHAT ROOM
    socket.on('leaveChat', async ({ chatId }) => {
      try {
        if (!chatId) return;
        const roomName = `chat:${chatId}`;
        socket.leave(roomName);

        const chat = await Chat.findOne({ chatId });
        if (chat) {
          for (const p of chat.participants) {
            if (
              (p.user && p.user.toString() === socket.user.id) ||
              (p.guestInfo && p.guestInfo.guestId === socket.user.id)
            ) {
              p.isOnline = false;
              p.lastSeen = new Date();
            }
          }
          await chat.save();
        }

        io.to(roomName).emit('userOffline', {
          userId: socket.user.id,
          chatId,
        });
      } catch (err) {
        console.error('[Socket] leaveChat error:', err.message);
      }
    });

    // 3. SEND MESSAGE
    socket.on('sendMessage', async (data) => {
      try {
        const { chatId, message, messageType = 'text', replyTo, mediaId } = data;
        if (!chatId) return;

        const chat = await Chat.findOne({ chatId });
        if (!chat || chat.isExpired || !chat.isActive) {
          socket.emit('error', { message: 'Chat is inactive or expired' });
          return;
        }

        let mediaData = null;
        if (mediaId) {
          const media = await Media.findById(mediaId);
          if (media && !media.isExpired) {
            mediaData = {
              fileName: media.fileName,
              fileType: media.fileType,
              fileSize: media.fileSize,
              url: `/media/${media._id}/view`,
              expiresAt: media.expiresAt,
              allowSave: media.allowSave,
              allowDownload: media.allowDownload,
              isExpired: media.isExpired,
            };
          }
        }

        const senderId = socket.user.id;
        const senderName = socket.user.name;
        const senderAvatar = socket.user.avatar || '';

        const newMsg = await Message.create({
          chatId,
          senderId,
          senderName,
          senderAvatar,
          message: message || '',
          messageType,
          mediaId: mediaId || null,
          mediaData,
          replyTo: replyTo || null,
          status: 'sent',
        });

        if (mediaId) {
          await Media.findByIdAndUpdate(mediaId, { messageId: newMsg._id });
        }

        chat.updatedAt = new Date();
        await chat.save();

        io.to(`chat:${chatId}`).emit('receiveMessage', newMsg);
      } catch (err) {
        console.error('[Socket] sendMessage error:', err.message);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // 4. TYPING INDICATORS
    socket.on('typing', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('typing', {
        chatId,
        userId: socket.user.id,
        userName: socket.user.name,
      });
    });

    socket.on('stopTyping', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('stopTyping', {
        chatId,
        userId: socket.user.id,
      });
    });

    // 5. MESSAGE DELIVERED / READ RECEIPTS
    socket.on('messageDelivered', async ({ messageId, chatId }) => {
      try {
        if (!messageId) return;
        const msg = await Message.findById(messageId);
        if (msg) {
          if (!msg.deliveredTo.includes(socket.user.id)) {
            msg.deliveredTo.push(socket.user.id);
          }
          if (msg.status === 'sent') {
            msg.status = 'delivered';
          }
          await msg.save();
          io.to(`chat:${chatId}`).emit('messageStatusUpdated', {
            messageId,
            status: msg.status,
            deliveredTo: msg.deliveredTo,
            readBy: msg.readBy,
          });
        }
      } catch (err) {}
    });

    socket.on('messageRead', async ({ messageId, chatId }) => {
      try {
        if (!messageId) return;
        const msg = await Message.findById(messageId);
        if (msg) {
          if (!msg.readBy.includes(socket.user.id)) {
            msg.readBy.push(socket.user.id);
          }
          msg.status = 'read';
          await msg.save();
          io.to(`chat:${chatId}`).emit('messageStatusUpdated', {
            messageId,
            status: 'read',
            deliveredTo: msg.deliveredTo,
            readBy: msg.readBy,
          });
        }
      } catch (err) {}
    });

    // 6. MESSAGE EDIT / DELETE / REACTION BROADCASTS
    socket.on('messageEdited', ({ chatId, message }) => {
      socket.to(`chat:${chatId}`).emit('messageEdited', message);
    });

    socket.on('messageDeleted', ({ chatId, messageId }) => {
      socket.to(`chat:${chatId}`).emit('messageDeleted', { messageId });
    });

    socket.on('reactionUpdated', ({ chatId, messageId, reactions }) => {
      io.to(`chat:${chatId}`).emit('reactionUpdated', { messageId, reactions });
    });

    // 7. DISCONNECT
    socket.on('disconnect', async () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
      if (userId && activeUserSockets.has(userId)) {
        activeUserSockets.get(userId).delete(socket.id);
        if (activeUserSockets.get(userId).size === 0) {
          activeUserSockets.delete(userId);
          // Mark user as offline across chats
          try {
            await Chat.updateMany(
              {
                $or: [
                  { 'participants.user': userId },
                  { 'participants.guestInfo.guestId': userId },
                ],
              },
              {
                $set: {
                  'participants.$[elem].isOnline': false,
                  'participants.$[elem].lastSeen': new Date(),
                },
              },
              {
                arrayFilters: [
                  {
                    $or: [
                      { 'elem.user': userId },
                      { 'elem.guestInfo.guestId': userId },
                    ],
                  },
                ],
              }
            );
          } catch {}
        }
      }
    });
  });
};
