import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api.js';

export const fetchUserChats = createAsyncThunk(
  'chat/fetchUserChats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/chats');
      return response.data.chats;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load chats');
    }
  }
);

export const fetchChatDetails = createAsyncThunk(
  'chat/fetchChatDetails',
  async (chatId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/chats/${chatId}`);
      return response.data.chat;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load chat details');
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async (chatId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/messages/${chatId}`);
      return response.data.messages;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load messages');
    }
  }
);

const initialState = {
  chats: [],
  currentChat: null,
  messages: [],
  participants: [],
  typingUsers: [], // [{ userId, userName }]
  remainingSeconds: null,
  isExpired: false,
  isLoading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state, action) => {
      // Check if message already exists
      const exists = state.messages.some((m) => m._id === action.payload._id);
      if (!exists) {
        state.messages.push(action.payload);
      }
    },
    updateMessage: (state, action) => {
      const index = state.messages.findIndex((m) => m._id === action.payload._id);
      if (index !== -1) {
        state.messages[index] = { ...state.messages[index], ...action.payload };
      }
    },
    updateMessageStatus: (state, action) => {
      const { messageId, status, deliveredTo, readBy } = action.payload;
      const msg = state.messages.find((m) => m._id === messageId);
      if (msg) {
        if (status) msg.status = status;
        if (deliveredTo) msg.deliveredTo = deliveredTo;
        if (readBy) msg.readBy = readBy;
      }
    },
    removeMessage: (state, action) => {
      const msg = state.messages.find((m) => m._id === action.payload);
      if (msg) {
        msg.isDeleted = true;
        msg.message = 'This message was deleted';
      }
    },
    setParticipants: (state, action) => {
      state.participants = action.payload;
    },
    updateParticipantStatus: (state, action) => {
      const { userId, isOnline } = action.payload;
      const p = state.participants.find((item) => item.id === userId);
      if (p) {
        p.isOnline = isOnline;
        if (!isOnline) p.lastSeen = new Date().toISOString();
      }
    },
    setRemainingSeconds: (state, action) => {
      state.remainingSeconds = action.payload;
      if (action.payload <= 0) {
        state.isExpired = true;
      }
    },
    decrementRemainingSeconds: (state) => {
      if (state.remainingSeconds !== null && state.remainingSeconds > 0) {
        state.remainingSeconds -= 1;
        if (state.remainingSeconds <= 0) {
          state.isExpired = true;
        }
      }
    },
    setChatExpired: (state, action) => {
      state.isExpired = action.payload;
      if (action.payload) {
        state.remainingSeconds = 0;
      }
    },
    addTypingUser: (state, action) => {
      const { userId, userName } = action.payload;
      if (!state.typingUsers.some((u) => u.userId === userId)) {
        state.typingUsers.push({ userId, userName });
      }
    },
    removeTypingUser: (state, action) => {
      state.typingUsers = state.typingUsers.filter((u) => u.userId !== action.payload);
    },
    markMediaExpired: (state, action) => {
      const { mediaId, messageId } = action.payload;
      const msg = state.messages.find(
        (m) => m._id === messageId || (m.mediaId && m.mediaId.toString() === mediaId)
      );
      if (msg && msg.mediaData) {
        msg.mediaData.isExpired = true;
      }
    },
    clearCurrentChat: (state) => {
      state.currentChat = null;
      state.messages = [];
      state.participants = [];
      state.typingUsers = [];
      state.remainingSeconds = null;
      state.isExpired = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchUserChats
      .addCase(fetchUserChats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchUserChats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.chats = action.payload;
      })
      .addCase(fetchUserChats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // fetchChatDetails
      .addCase(fetchChatDetails.fulfilled, (state, action) => {
        state.currentChat = action.payload;
        state.isExpired = action.payload.isExpired;
        state.remainingSeconds = action.payload.remainingSeconds;
        // Build participant roster
        if (action.payload.participants) {
          state.participants = action.payload.participants.map((p) => {
            if (p.user) {
              return {
                id: p.user._id,
                name: p.user.name,
                avatar: p.user.profileImage,
                role: p.role,
                isOnline: p.isOnline,
                lastSeen: p.lastSeen,
                isGuest: false,
              };
            }
            return {
              id: p.guestInfo?.guestId || 'guest',
              name: p.guestInfo?.name || 'Guest',
              avatar: p.guestInfo?.avatar,
              role: p.role,
              isOnline: p.isOnline,
              lastSeen: p.lastSeen,
              isGuest: true,
            };
          });
        }
      })
      // fetchMessages
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.messages = action.payload;
      });
  },
});

export const {
  addMessage,
  updateMessage,
  updateMessageStatus,
  removeMessage,
  setParticipants,
  updateParticipantStatus,
  setRemainingSeconds,
  decrementRemainingSeconds,
  setChatExpired,
  addTypingUser,
  removeTypingUser,
  markMediaExpired,
  clearCurrentChat,
} = chatSlice.actions;

export default chatSlice.reducer;
