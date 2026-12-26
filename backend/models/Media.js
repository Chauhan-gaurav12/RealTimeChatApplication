import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
    chatId: {
      type: String,
      required: true,
      index: true,
    },
    senderId: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    storagePath: {
      type: String,
      required: true,
    },
    cloudinaryPublicId: {
  type: String,
  default: null,
},

cloudinaryResourceType: {
  type: String,
  default: null,
},

cloudinaryFormat: {
  type: String,
  default: null,
},
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
    allowSave: {
      type: Boolean,
      default: true,
    },
    allowDownload: {
      type: Boolean,
      default: false,
    },
    isExpired: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedFromDisk: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Media = mongoose.model('Media', mediaSchema);
