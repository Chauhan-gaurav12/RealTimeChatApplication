import mongoose from 'mongoose';

const participantSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  guestInfo: {
    guestId: { type: String, default: null },
    name: { type: String, default: '' },
    avatar: { type: String, default: '' },
  },
  role: {
    type: String,
    enum: ['owner', 'member'],
    default: 'member',
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  lastSeen: {
    type: Date,
    default: Date.now,
  },
});

const chatSchema = new mongoose.Schema(
  {
    chatId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    chatName: {
      type: String,
      required: [true, 'Please provide a chat name'],
      trim: true,
      maxLength: [100, 'Chat name cannot exceed 100 characters'],
    },
    chatType: {
      type: String,
      enum: ['permanent', 'temporary'],
      default: 'permanent',
      index: true,
    },
    duration: {
      type: Number, // Duration in minutes
      default: null,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isExpired: {
      type: Boolean,
      default: false,
      index: true,
    },
    maxParticipants: {
      type: Number,
      default: 2, // 2 for strictly 1-to-1, or higher for multi-participant
    },
    participants: [participantSchema],
    defaultMediaSettings: {
      expirationDuration: {
        type: Number, // in seconds: e.g. 30, 60, 300, 600, 1200
        default: 300, // 5 minutes default
      },
      allowSave: {
        type: Boolean,
        default: true,
      },
      allowDownload: {
        type: Boolean,
        default: false,
      },
    },
    endedAt: Date,
    endedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

export const Chat = mongoose.model('Chat', chatSchema);
