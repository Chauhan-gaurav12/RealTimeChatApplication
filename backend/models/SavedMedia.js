import mongoose from 'mongoose';

const savedMediaSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    mediaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Media',
      required: true,
    },
    chatId: {
      type: String,
      required: true,
      index: true,
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate saves of the same media by the same user
savedMediaSchema.index({ userId: 1, mediaId: 1 }, { unique: true });

export const SavedMedia = mongoose.model('SavedMedia', savedMediaSchema);
