import { Message } from '../models/Message.js';
import { Chat } from '../models/Chat.js';
import { Media } from '../models/Media.js';

export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    const messages = await Message.find({ chatId }).sort({ createdAt: 1 });

    const now = new Date();
    // Verify any media items in memory to reflect real-time expiration
    const formattedMessages = messages.map((m) => {
      const msgObj = m.toObject();
      if (
        msgObj.mediaData &&
        msgObj.mediaData.expiresAt &&
        now >= new Date(msgObj.mediaData.expiresAt)
      ) {
        msgObj.mediaData.isExpired = true;
      }
      return msgObj;
    });

    res.status(200).json({
      success: true,
      messages: formattedMessages,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const sendMessage = async (req, res) => {
  try {
    const {
      chatId,
      message,
      messageType = 'text',
      replyTo,
      mediaId,
    } = req.body;

    // 1. Verify chat from middleware
    const chat = req.chat;

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    if (!chat.isActive || chat.isExpired) {
      return res.status(410).json({
        success: false,
        message: 'Cannot send messages to an expired or ended chat',
      });
    }

    // 2. Verify requested chat ID
    if (chatId && chatId !== chat.chatId) {
      return res.status(403).json({
        success: false,
        message: 'Invalid chat ID',
      });
    }

    // 3. Validate message type
    const validMessageTypes = ['text', 'image', 'file'];

    if (!validMessageTypes.includes(messageType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid message type',
      });
    }

    // 4. Validate text message
    if (messageType === 'text' && !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot be empty',
      });
    }

    // 5. Validate media
    let mediaData = null;
    let media = null;

    if (mediaId) {
      media = await Media.findOne({
        _id: mediaId,
        chatId: chat.chatId,
      });

      if (!media) {
        return res.status(404).json({
          success: false,
          message: 'Media not found in this chat',
        });
      }

      // Check media expiry
      if (
        media.isExpired ||
        (media.expiresAt && new Date(media.expiresAt) <= new Date())
      ) {
        return res.status(410).json({
          success: false,
          message: 'Media has expired',
        });
      }

      // Check whether media has been deleted
      if (media.deletedFromDisk) {
        return res.status(410).json({
          success: false,
          message: 'Media is no longer available',
        });
      }

      // Check Cloudinary or local storage reference
      if (!media.cloudinaryPublicId && !media.storagePath) {
        return res.status(410).json({
          success: false,
          message: 'Media storage reference is missing',
        });
      }

      // Check media type
      const isImage = media.fileType?.startsWith('image/');
      const expectedMessageType = isImage ? 'image' : 'file';

      if (messageType !== expectedMessageType) {
        return res.status(400).json({
          success: false,
          message: 'Message type does not match uploaded media',
        });
      }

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
    } else if (messageType !== 'text') {
      return res.status(400).json({
        success: false,
        message: 'Media ID is required for image or file messages',
      });
    }

    // 6. Validate reply message
    if (replyTo) {
      const repliedMessage = await Message.findOne({
        _id: replyTo,
        chatId: chat.chatId,
      });

      if (!repliedMessage) {
        return res.status(404).json({
          success: false,
          message: 'Reply message not found in this chat',
        });
      }
    }

    // 7. Create message
    const newMessage = await Message.create({
      chatId: chat.chatId,
      senderId: req.actorId,
      senderName: req.actorName,
      senderAvatar: req.actorAvatar,
      message: message?.trim() || '',
      messageType,
      mediaId: media?._id || null,
      mediaData,
      replyTo: replyTo || null,
      status: 'sent',
    });

    // 8. Update media with message ID
    if (media) {
      await Media.findByIdAndUpdate(media._id, {
        messageId: newMessage._id,
      });
    }

    // 9. Update chat timestamp
    chat.updatedAt = new Date();
    await chat.save();

    return res.status(201).json({
      success: true,
      message: newMessage,
    });

  } catch (error) {
    console.error('Send message error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message,
    });
  }
};


export const editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { message } = req.body;

    const existingMessage = await Message.findById(messageId);
    if (!existingMessage) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    if (existingMessage.senderId !== req.actorId) {
      return res.status(403).json({ success: false, message: 'You can only edit your own messages' });
    }

    if (existingMessage.isDeleted) {
      return res.status(400).json({ success: false, message: 'Cannot edit a deleted message' });
    }

    existingMessage.message = message;
    existingMessage.isEdited = true;
    await existingMessage.save();

    res.status(200).json({
      success: true,
      message: existingMessage,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;

    const existingMessage = await Message.findById(messageId);
    if (!existingMessage) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    if (existingMessage.senderId !== req.actorId) {
      return res.status(403).json({ success: false, message: 'You can only delete your own messages' });
    }

    existingMessage.message = 'This message was deleted';
    existingMessage.isDeleted = true;
    await existingMessage.save();

    res.status(200).json({
      success: true,
      message: existingMessage,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const reactToMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;

    if (!emoji) {
      return res.status(400).json({ success: false, message: 'Emoji is required' });
    }

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    // Toggle or update user reaction
    const existingIndex = message.reactions.findIndex((r) => r.userId === req.actorId);
    if (existingIndex > -1) {
      if (message.reactions[existingIndex].emoji === emoji) {
        // Remove reaction if clicked same
        message.reactions.splice(existingIndex, 1);
      } else {
        message.reactions[existingIndex].emoji = emoji;
      }
    } else {
      message.reactions.push({
        userId: req.actorId,
        userName: req.actorName,
        emoji,
      });
    }

    await message.save();

    res.status(200).json({
      success: true,
      reactions: message.reactions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
