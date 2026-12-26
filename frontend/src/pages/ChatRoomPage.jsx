import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchChatDetails,
  fetchMessages,
  addMessage,
  updateMessage,
  updateMessageStatus,
  removeMessage,
  setParticipants,
  setRemainingSeconds,
  decrementRemainingSeconds,
  setChatExpired,
  markMediaExpired,
  addTypingUser,
  removeTypingUser,
  clearCurrentChat,
} from '../redux/slices/chatSlice.js';
import { socketService } from '../socket/socketService.js';
import ChatHeader from '../components/chat/ChatHeader.jsx';
import MessageBubble from '../components/chat/MessageBubble.jsx';
import MessageInput from '../components/chat/MessageInput.jsx';
import ParticipantsModal from '../components/chat/ParticipantsModal.jsx';
import ChatSettingsDrawer from '../components/chat/ChatSettingsDrawer.jsx';
import MediaUploadModal from '../components/chat/MediaUploadModal.jsx';
import { FiSearch, FiAlertTriangle, FiArrowDown } from 'react-icons/fi';
import api from '../services/api.js';
import toast from 'react-hot-toast';

export const ChatRoomPage = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const {
    currentChat,
    messages,
    participants,
    typingUsers,
    remainingSeconds,
    isExpired,
  } = useSelector((state) => state.chat);

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);

  // Modals / Drawers
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [showMediaModal, setShowMediaModal] = useState(false);

  const messagesEndRef = useRef(null);
  const currentUserId = user?.id || user?._id;

  // 1. Initial Fetch
  useEffect(() => {
    if (chatId) {
      dispatch(fetchChatDetails(chatId));
      dispatch(fetchMessages(chatId));
    }
    return () => {
      dispatch(clearCurrentChat());
    };
  }, [chatId, dispatch]);

  // 2. Socket Connection & Listeners
  useEffect(() => {
    if (!chatId) return;

    const socket = socketService.getSocket();

    // Identify user to socket
    const actorUser = {
      id: currentUserId,
      name: user?.name || 'Guest',
      avatar: user?.profileImage || '',
      isGuest: user?.isGuest || false,
    };

    socket.emit('joinChat', { chatId, user: actorUser });

    // Handle incoming real-time events
    const handleReceiveMessage = (msg) => {
      if (msg.chatId === chatId) {
        dispatch(addMessage(msg));
        // Acknowledge delivered
        socket.emit('messageDelivered', { messageId: msg._id, chatId });
        // Acknowledge read if document is focused
        if (document.hasFocus()) {
          socket.emit('messageRead', { messageId: msg._id, chatId });
        }
      }
    };

    const handleMessageStatus = (data) => {
      dispatch(updateMessageStatus(data));
    };

    const handleMessageEdited = (msg) => {
      if (msg.chatId === chatId) {
        dispatch(updateMessage(msg));
      }
    };

    const handleMessageDeleted = ({ messageId }) => {
      dispatch(removeMessage(messageId));
    };

    const handleReactionUpdated = ({ messageId, reactions }) => {
      dispatch(updateMessage({ _id: messageId, reactions }));
    };

    const handleMediaExpired = (data) => {
      if (data.chatId === chatId) {
        dispatch(markMediaExpired(data));
        toast('A temporary media item has expired.', { icon: '⏳' });
      }
    };

    const handleChatExpired = (data) => {
      if (data.chatId === chatId) {
        dispatch(setChatExpired(true));
        toast.error('This private chat room duration has expired.', {
          duration: 6000,
        });
      }
    };

    const handleRemainingTime = (data) => {
      if (data.chatId === chatId) {
        dispatch(setRemainingSeconds(data.remainingSeconds));
      }
    };

    const handleParticipantsUpdated = (data) => {
      if (data.chatId === chatId) {
        dispatch(setParticipants(data.participants));
      }
    };

    const handleTyping = (data) => {
      if (data.chatId === chatId && data.userId !== currentUserId) {
        dispatch(addTypingUser(data));
      }
    };

    const handleStopTyping = (data) => {
      if (data.chatId === chatId) {
        dispatch(removeTypingUser(data.userId));
      }
    };

    socket.on('receiveMessage', handleReceiveMessage);
    socket.on('messageStatusUpdated', handleMessageStatus);
    socket.on('messageEdited', handleMessageEdited);
    socket.on('messageDeleted', handleMessageDeleted);
    socket.on('reactionUpdated', handleReactionUpdated);
    socket.on('mediaExpired', handleMediaExpired);
    socket.on('chatExpired', handleChatExpired);
    socket.on('chatRemainingTime', handleRemainingTime);
    socket.on('participantsUpdated', handleParticipantsUpdated);
    socket.on('typing', handleTyping);
    socket.on('stopTyping', handleStopTyping);

    return () => {
      socket.emit('leaveChat', { chatId });
      socket.off('receiveMessage', handleReceiveMessage);
      socket.off('messageStatusUpdated', handleMessageStatus);
      socket.off('messageEdited', handleMessageEdited);
      socket.off('messageDeleted', handleMessageDeleted);
      socket.off('reactionUpdated', handleReactionUpdated);
      socket.off('mediaExpired', handleMediaExpired);
      socket.off('chatExpired', handleChatExpired);
      socket.off('chatRemainingTime', handleRemainingTime);
      socket.off('participantsUpdated', handleParticipantsUpdated);
      socket.off('typing', handleTyping);
      socket.off('stopTyping', handleStopTyping);
    };
  }, [chatId, currentUserId, user, dispatch]);

  // 3. Countdown timer tick (every second)
  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0 || isExpired) return;

    const timer = setInterval(() => {
      dispatch(decrementRemainingSeconds());
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingSeconds, isExpired, dispatch]);

  // 4. Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 5. Message handlers
  const handleSendMessage = async (text) => {
    if (!text.trim() || isExpired) return;

    const socket = socketService.getSocket();

    // Check if editing
    if (editingMessage) {
      try {
        const res = await api.patch(`/messages/${editingMessage._id}`, {
          message: text,
        });
        dispatch(updateMessage(res.data.message));
        socket.emit('messageEdited', {
          chatId,
          message: res.data.message,
        });
        setEditingMessage(null);
      } catch (err) {
        toast.error('Failed to edit message');
      }
      return;
    }

    const messagePayload = {
      chatId,
      message: text,
      messageType: 'text',
      replyTo: replyingTo
        ? {
            messageId: replyingTo._id,
            senderName: replyingTo.senderName,
            message: replyingTo.message,
            messageType: replyingTo.messageType,
          }
        : null,
    };

    socket.emit('sendMessage', messagePayload);
    setReplyingTo(null);
  };

  const handleMediaUploaded = (media) => {
    const socket = socketService.getSocket();
    socket.emit('sendMessage', {
      chatId,
      message: '',
      messageType: media.fileType?.startsWith('image/') ? 'image' : 'file',
      mediaId: media.id,
      replyTo: replyingTo
        ? {
            messageId: replyingTo._id,
            senderName: replyingTo.senderName,
            message: replyingTo.message,
            messageType: replyingTo.messageType,
          }
        : null,
    });
    setReplyingTo(null);
  };

  const handleReact = async (messageId, emoji) => {
    try {
      const res = await api.post(`/messages/${messageId}/reaction`, { emoji });
      dispatch(updateMessage({ _id: messageId, reactions: res.data.reactions }));
      const socket = socketService.getSocket();
      socket.emit('reactionUpdated', {
        chatId,
        messageId,
        reactions: res.data.reactions,
      });
    } catch {}
  };

  const handleEditMessage = (msg) => {
    setEditingMessage(msg);
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message for everyone?')) return;
    try {
      await api.delete(`/messages/${messageId}`);
      dispatch(removeMessage(messageId));
      const socket = socketService.getSocket();
      socket.emit('messageDeleted', { chatId, messageId });
      toast.success('Message deleted');
    } catch (err) {
      toast.error('Failed to delete message');
    }
  };

  const handleEndChat = async () => {
    if (!window.confirm('Are you sure you want to end this chat? All media will be purged.')) return;
    try {
      await api.post(`/chats/${chatId}/end`);
      dispatch(setChatExpired(true));
      toast.success('Chat ended');
      setShowSettingsDrawer(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to end chat');
    }
  };

  const handleDeleteChat = async () => {
    if (!window.confirm('Delete this chat permanently from the database and storage?')) return;
    try {
      await api.delete(`/chats/${chatId}`);
      toast.success('Chat deleted permanently');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Failed to delete chat');
    }
  };

  const handleLeaveChat = () => {
    navigate('/dashboard');
  };

  const isOwner =
    currentChat &&
    (currentChat.owner?._id === currentUserId || currentChat.owner === currentUserId);

  const filteredMessages = searchQuery
    ? messages.filter((m) =>
        m.message?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : messages;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-base-100 max-w-5xl mx-auto border-x border-base-300 shadow-xl overflow-hidden relative">
      {/* 1. Header */}
      <ChatHeader
        chat={currentChat}
        participants={participants}
        remainingSeconds={remainingSeconds}
        isExpired={isExpired}
        onOpenParticipants={() => setShowParticipantsModal(true)}
        onOpenSettings={() => setShowSettingsDrawer(true)}
        onLeaveChat={handleLeaveChat}
      />

      {/* Optional Search Bar */}
      {showSearch && (
        <div className="p-2 bg-base-200/80 border-b border-base-300 flex items-center gap-2 px-4 animate-fade-in">
          <FiSearch className="text-base-content/50 w-4 h-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages in this conversation..."
            className="input input-xs input-bordered w-full rounded-lg"
            autoFocus
          />
          <button
            onClick={() => {
              setShowSearch(false);
              setSearchQuery('');
            }}
            className="btn btn-ghost btn-xs"
          >
            Clear
          </button>
        </div>
      )}

      {/* 2. Messages Timeline */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 relative bg-base-100/50">
        {/* Expired Chat Banner */}
        {isExpired && (
          <div className="alert alert-error shadow-lg rounded-2xl mb-4 text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiAlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>
                This chat has expired. No further messages can be sent, and temporary media files have been securely unlinked.
              </span>
            </div>
          </div>
        )}

        {/* Empty state */}
        {filteredMessages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-base-content/50 space-y-2">
            <p className="font-bold text-sm">No messages yet</p>
            <p className="text-xs max-w-xs">
              Say hello or share an expiring photo to begin this secure conversation.
            </p>
          </div>
        )}

        {/* Message Stream */}
        {filteredMessages.map((msg) => (
          <MessageBubble
            key={msg._id}
            message={msg}
            currentUserId={currentUserId}
            onReply={(m) => setReplyingTo(m)}
            onEdit={handleEditMessage}
            onDelete={handleDeleteMessage}
            onReact={handleReact}
          />
        ))}

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-base-content/60 italic py-1 px-3 bg-base-200/50 rounded-full w-fit animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
            <span>
              {typingUsers.map((u) => u.userName).join(', ')} is typing...
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Input Row */}
      <MessageInput
        onSendMessage={handleSendMessage}
        onOpenMediaModal={() => setShowMediaModal(true)}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        onTyping={() => {
          socketService.getSocket().emit('typing', { chatId });
        }}
        onStopTyping={() => {
          socketService.getSocket().emit('stopTyping', { chatId });
        }}
        isExpired={isExpired}
      />

      {/* 4. Modals & Drawers */}
      <ParticipantsModal
        isOpen={showParticipantsModal}
        onClose={() => setShowParticipantsModal(false)}
        participants={participants}
        maxParticipants={currentChat?.maxParticipants}
        chatName={currentChat?.chatName}
      />

      <ChatSettingsDrawer
        isOpen={showSettingsDrawer}
        onClose={() => setShowSettingsDrawer(false)}
        chat={currentChat}
        invitation={currentChat?.activeInvitation}
        isOwner={isOwner}
        onEndChat={handleEndChat}
        onDeleteChat={handleDeleteChat}
        onLinkUpdated={(inv) => {
          if (currentChat) {
            dispatch(fetchChatDetails(chatId));
          }
        }}
      />

      <MediaUploadModal
        isOpen={showMediaModal}
        onClose={() => setShowMediaModal(false)}
        chatId={chatId}
        onMediaUploaded={handleMediaUploaded}
      />
    </div>
  );
};

export default ChatRoomPage;
