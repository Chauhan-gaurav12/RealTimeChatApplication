
import { Media } from '../models/Media.js';
import { SavedMedia } from '../models/SavedMedia.js';
import { Chat } from '../models/Chat.js';

import {
  uploadToCloudinary,
  deleteFromCloudinary,
  getCloudinaryAccessUrl,
} from '../services/cloudinaryService.js';

// --------------------------------------------------
// HELPER 1: Check whether a user/guest belongs to chat
// --------------------------------------------------

const checkChatAccess = async (chatId, actorId) => {
  if (!chatId || !actorId) {
    return false;
  }

  const chat = await Chat.findOne({ chatId });

  if (!chat || !chat.isActive || chat.isExpired) {
    return false;
  }

  // Check chat expiration
  if (chat.expiresAt && new Date() >= new Date(chat.expiresAt)) {
    chat.isExpired = true;
    chat.isActive = false;
    await chat.save();

    return false;
  }

  // Check chat owner
  const isOwner =
    String(chat.ownerId) === String(actorId);

  // Check registered users and guests
  const isParticipant = (chat.participants || []).some((participant) => {
    const isRegisteredUser =
      participant.user &&
      String(participant.user) === String(actorId);

    const isGuest =
      participant.guestInfo?.guestId &&
      String(participant.guestInfo.guestId) === String(actorId);

    return isRegisteredUser || isGuest;
  });

  return isOwner || isParticipant;
};

// --------------------------------------------------
// HELPER 2: Check whether media has expired
// --------------------------------------------------

const isMediaExpired = (media) => {
  return (
    media.isExpired ||
    (media.expiresAt && new Date() >= new Date(media.expiresAt))
  );
};

// --------------------------------------------------
// HELPER 3: Mark media as expired
// --------------------------------------------------

const markMediaExpired = async (media) => {
  if (!media.isExpired) {
    media.isExpired = true;
    await media.save();
  }
};

// --------------------------------------------------
// 1. UPLOAD MEDIA
// --------------------------------------------------

export const uploadMedia = async (req, res) => {
  let uploadedFile = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const {
      chatId,
      expirationDuration = 300,
      allowSave = 'true',
      allowDownload = 'false',
    } = req.body;

    if (!chatId) {
      return res.status(400).json({
        success: false,
        message: 'Chat ID is required',
      });
    }

    // Verify that uploader belongs to this chat
    const hasAccess = await checkChatAccess(chatId, req.actorId);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to upload media to this chat',
      });
    }

    // Upload file to Cloudinary
    uploadedFile = await uploadToCloudinary(req.file);

    const parsedDuration = Number.parseInt(expirationDuration, 10);

    const durationSeconds =
      Number.isFinite(parsedDuration) && parsedDuration > 0
        ? Math.min(parsedDuration, 86400)
        : 300;

    const expiresAt = new Date(
      Date.now() + durationSeconds * 1000
    );

    // Save media information in MongoDB
    const media = await Media.create({
      chatId,
      senderId: req.actorId,

      fileName: req.file.originalname,
      originalName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,

      // Empty because file is stored on Cloudinary
      storagePath: null,

      cloudinaryPublicId: uploadedFile.public_id,
      cloudinaryResourceType: uploadedFile.resource_type,
      cloudinaryFormat: uploadedFile.format,

      expiresAt,

      allowSave: allowSave === 'true',
      allowDownload: allowDownload === 'true',

      isExpired: false,
      deletedFromDisk: false,
    });

    return res.status(201).json({
      success: true,
      message: 'Media uploaded successfully',

      media: {
        id: media._id,
        fileName: media.fileName,
        originalName: media.originalName,
        fileType: media.fileType,
        fileSize: media.fileSize,

        url: `/media/${media._id}/view`,
        downloadUrl: `/media/${media._id}/download`,

        expiresAt: media.expiresAt,
        allowSave: media.allowSave,
        allowDownload: media.allowDownload,
        isExpired: false,
      },
    });

  } catch (error) {
    // If MongoDB save fails, delete uploaded Cloudinary file
    if (uploadedFile?.public_id) {
      try {
        await deleteFromCloudinary(
          uploadedFile.public_id,
          uploadedFile.resource_type
        );
      } catch (deleteError) {
        console.error(
          'Cloudinary rollback failed:',
          deleteError.message
        );
      }
    }

    console.error('Media upload error:', error);

    return res.status(500).json({
      success: false,
      message: 'Media upload failed',
    });
  }
};

// --------------------------------------------------
// 2. VIEW MEDIA
// --------------------------------------------------

export const viewMedia = async (req, res) => {
  try {
    const { mediaId } = req.params;

    const media = await Media.findById(mediaId);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }

    // Verify chat membership before giving access
    const hasAccess = await checkChatAccess(
      media.chatId,
      req.actorId
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this media',
      });
    }

    // Check media expiration
    if (isMediaExpired(media)) {
      await markMediaExpired(media);

      return res.status(410).json({
        success: false,
        isExpired: true,
        message: 'This temporary media has expired.',
      });
    }

    // Check Cloudinary information
    if (
      !media.cloudinaryPublicId ||
      !media.cloudinaryResourceType ||
      !media.cloudinaryFormat
    ) {
      return res.status(404).json({
        success: false,
        message: 'Cloudinary file information not found',
      });
    }

    // Generate a temporary signed URL
    const secureUrl = getCloudinaryAccessUrl(media, false);

    res.setHeader('Cache-Control', 'private, no-store');

    return res.redirect(302, secureUrl);

  } catch (error) {
    console.error('View media error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to view media',
    });
  }
};

// --------------------------------------------------
// 3. DOWNLOAD MEDIA
// --------------------------------------------------

export const downloadMedia = async (req, res) => {
  try {
    const { mediaId } = req.params;

    const media = await Media.findById(mediaId);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }

    // Verify chat membership
    const hasAccess = await checkChatAccess(
      media.chatId,
      req.actorId
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this media',
      });
    }

    // Check expiration
    if (isMediaExpired(media)) {
      await markMediaExpired(media);

      return res.status(410).json({
        success: false,
        isExpired: true,
        message: 'This media has expired.',
      });
    }

    // Sender can download their own file
    const isSender =
      String(media.senderId) === String(req.actorId);

    // Other participants need download permission
    if (!isSender && !media.allowDownload) {
      return res.status(403).json({
        success: false,
        message: 'The sender has not permitted downloading this media.',
      });
    }

    // Check Cloudinary information
    if (
      !media.cloudinaryPublicId ||
      !media.cloudinaryResourceType ||
      !media.cloudinaryFormat
    ) {
      return res.status(404).json({
        success: false,
        message: 'Cloudinary file information not found',
      });
    }

    // Generate temporary signed download URL
    const secureUrl = getCloudinaryAccessUrl(media, true);

    res.setHeader('Cache-Control', 'private, no-store');

    return res.redirect(302, secureUrl);

  } catch (error) {
    console.error('Download media error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to download media',
    });
  }
};

// --------------------------------------------------
// 4. SAVE MEDIA TO VAULT
// --------------------------------------------------

export const saveMediaToVault = async (req, res) => {
  try {
    const { mediaId } = req.params;

    const media = await Media.findById(mediaId);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media not found',
      });
    }

    // Verify chat membership
    const hasAccess = await checkChatAccess(
      media.chatId,
      req.actorId
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to save this media',
      });
    }

    // Check expiration
    if (isMediaExpired(media)) {
      await markMediaExpired(media);

      return res.status(410).json({
        success: false,
        isExpired: true,
        message: 'Cannot save: Media has already expired.',
      });
    }

    // Check save permission
    const isSender =
      String(media.senderId) === String(req.actorId);

    if (!isSender && !media.allowSave) {
      return res.status(403).json({
        success: false,
        message: 'The sender has not permitted saving this media.',
      });
    }

    // Check whether already saved
    const existingSave = await SavedMedia.findOne({
      userId: req.actorId,
      mediaId: media._id,
    });

    if (existingSave) {
      return res.status(200).json({
        success: true,
        message: 'Media is already saved in your panel',
        savedMedia: existingSave,
      });
    }

    // Save reference in SavedMedia collection
    const savedRecord = await SavedMedia.create({
      userId: req.actorId,
      mediaId: media._id,
      chatId: media.chatId,
      savedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Media saved successfully',
      savedMedia: savedRecord,
    });

  } catch (error) {
    console.error('Save media error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to save media',
    });
  }
};

// --------------------------------------------------
// 5. GET SAVED MEDIA
// --------------------------------------------------

export const getSavedMedia = async (req, res) => {
  try {
    const savedList = await SavedMedia.find({
      userId: req.actorId,
    })
      .populate('mediaId')
      .sort({ savedAt: -1 });

    const now = new Date();

    const formattedList = await Promise.all(
      savedList.map(async (item) => {
        const media = item.mediaId;

        if (!media) {
          return {
            id: item._id,
            savedAt: item.savedAt,
            isExpired: true,
            statusMessage: 'Media expired or unavailable',
          };
        }

        const expired =
          media.isExpired ||
          (media.expiresAt && now >= new Date(media.expiresAt));

        if (expired && !media.isExpired) {
          await markMediaExpired(media);
        }

        let remainingSeconds = null;

        if (!expired && media.expiresAt) {
          remainingSeconds = Math.max(
            0,
            Math.floor(
              (new Date(media.expiresAt).getTime() - now.getTime()) /
              1000
            )
          );
        }

        return {
          id: item._id,
          mediaId: media._id,
          chatId: item.chatId,

          fileName: media.fileName,
          originalName: media.originalName,
          fileType: media.fileType,
          fileSize: media.fileSize,

          url: expired
            ? null
            : `/media/${media._id}/view`,

          downloadUrl:
            !expired && media.allowDownload
              ? `/media/${media._id}/download`
              : null,

          allowDownload: media.allowDownload,
          expiresAt: media.expiresAt,
          remainingSeconds,
          isExpired: Boolean(expired),
          savedAt: item.savedAt,
        };
      })
    );

    return res.status(200).json({
      success: true,
      savedMedia: formattedList,
    });

  } catch (error) {
    console.error('Get saved media error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve saved media',
    });
  }
};

// --------------------------------------------------
// 6. DELETE SAVED MEDIA
// --------------------------------------------------

export const deleteSavedMedia = async (req, res) => {
  try {
    const { savedMediaId } = req.params;

    const deletedRecord = await SavedMedia.findOneAndDelete({
      _id: savedMediaId,
      userId: req.actorId,
    });

    if (!deletedRecord) {
      return res.status(404).json({
        success: false,
        message: 'Saved media record not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Media removed from Saved Media panel',
    });

  } catch (error) {
    console.error('Delete saved media error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to delete saved media',
    });
  }
};
