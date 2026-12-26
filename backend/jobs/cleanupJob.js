import {
  deleteFromCloudinary,
} from '../services/cloudinaryService.js';
import { Chat } from '../models/Chat.js';
import { Media } from '../models/Media.js';
import { SavedMedia } from '../models/SavedMedia.js';
import { Message } from '../models/Message.js';
import { Invitation } from '../models/Invitation.js';

let ioInstance = null;

export const setIoInstance = (io) => {
  ioInstance = io;
};

/**
 * Perform one cycle of automated cleanup for expired media, chats, and invitations
 */
export const runCleanupCycle = async () => {
  const now = new Date();

  try {
    // 1. CLEANUP EXPIRED MEDIA
    const expiredMedias = await Media.find({
      expiresAt: { $ne: null, $lte: now },
      $or: [{ isExpired: false }, { deletedFromDisk: false }],
    });

    for (const media of expiredMedias) {
      // Physically delete from disk storage
      // Delete expired media from Cloudinary
    if (media.cloudinaryPublicId && !media.deletedFromDisk) {
      try {
      await deleteFromCloudinary(
        media.cloudinaryPublicId,
        media.cloudinaryResourceType
      );

      console.log(
        `[Cleanup] Cloudinary file deleted: ${media.fileName}`
      );

      media.deletedFromDisk = true;

    } catch (error) {
      console.error(
        '[Cleanup] Cloudinary deletion failed:',
        error.message
      );

      // Don't mark it as deleted if deletion failed
      continue;
    }
  }

media.isExpired = true;
media.deletedFromDisk = true;

await media.save();

      media.isExpired = true;
      media.deletedFromDisk = true;
      await media.save();

      // Update message preview
      if (media.messageId) {
        await Message.findByIdAndUpdate(media.messageId, {
          'mediaData.isExpired': true,
        });
      }

      // Remove from SavedMedia collection
      await SavedMedia.deleteMany({ mediaId: media._id });

      // Notify clients in chat room via Socket.IO
      if (ioInstance && media.chatId) {
        ioInstance.to(`chat:${media.chatId}`).emit('mediaExpired', {
          mediaId: media._id.toString(),
          messageId: media.messageId ? media.messageId.toString() : null,
          chatId: media.chatId,
        });
      }
    }

    // 2. CLEANUP EXPIRED TEMPORARY CHATS
    const expiredChats = await Chat.find({
      chatType: 'temporary',
      expiresAt: { $ne: null, $lte: now },
      isActive: true,
    });

    for (const chat of expiredChats) {
      chat.isActive = false;
      chat.isExpired = true;
      chat.endedAt = now;
      await chat.save();

      console.log(`[Cleanup] Temporary chat expired: ${chat.chatId} ("${chat.chatName}")`);

      // Invalidate all invitations for this chat
      await Invitation.updateMany(
        { chatId: chat.chatId, isRevoked: false },
        { isRevoked: true }
      );

      // Clean up all remaining media associated with this chat
      const chatMedias = await Media.find({ chatId: chat.chatId });
      for (const m of chatMedias) {
        if (m.cloudinaryPublicId && !m.deletedFromDisk) {
          try {
            await deleteFromCloudinary(
              m.cloudinaryPublicId,
              m.cloudinaryResourceType
            );

            m.deletedFromDisk = true;

          } catch (error) {
            console.error(
              'Temporary chat media deletion failed:',
              error.message
            );
          }
        }

        m.deletedFromDisk = true;
        await m.save();
      }
      await SavedMedia.deleteMany({ chatId: chat.chatId });

      // Notify socket room that chat has expired
      if (ioInstance) {
        ioInstance.to(`chat:${chat.chatId}`).emit('chatExpired', {
          chatId: chat.chatId,
          expiredAt: now,
          message: 'This temporary chat duration has completed and the chat has expired.',
        });
      }
    }

    // 3. EXPIRED INVITATION TOKENS
    await Invitation.updateMany(
      {
        expiresAt: { $ne: null, $lte: now },
        isRevoked: false,
      },
      { isRevoked: true }
    );
  } catch (error) {
    console.error('[Cleanup] Error during automated cleanup cycle:', error.message);
  }
};

/**
 * Start the recurring background worker (runs every 10 seconds)
 */
export const startCleanupJob = (intervalMs = 10000) => {
  console.log(`[Cleanup] Background cleanup worker initialized (running every ${intervalMs / 1000}s)`);
  // Run once immediately
  runCleanupCycle();
  // Set recurring timer
  return setInterval(runCleanupCycle, intervalMs);
};
