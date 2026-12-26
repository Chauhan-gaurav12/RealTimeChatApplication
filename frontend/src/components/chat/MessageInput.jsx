import React, { useState, useRef, useEffect } from 'react';
import { FiSend, FiPaperclip, FiSmile, FiX } from 'react-icons/fi';

const EMOJI_LIST = ['😊', '😂', '🔥', '❤️', '👍', '🎉', '🚀', '👀', '💯', '🙏', '👏', '✨'];

export const MessageInput = ({
  onSendMessage,
  onOpenMediaModal,
  replyingTo,
  onCancelReply,
  onTyping,
  onStopTyping,
  isExpired,
}) => {
  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  const handleInputChange = (e) => {
    setText(e.target.value);

    // Typing indication
    if (onTyping) onTyping();

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      if (onStopTyping) onStopTyping();
    }, 1500);
  };

  const handleSend = (e) => {
    if (e) e.preventDefault();
    if (!text.trim() || isExpired) return;

    onSendMessage(text.trim());
    setText('');
    setShowEmojiPicker(false);
    if (onStopTyping) onStopTyping();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectEmoji = (emoji) => {
    setText((prev) => prev + emoji);
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="p-3 bg-base-100/90 backdrop-blur-md border-t border-base-300 relative">
      {/* Replying banner */}
      {replyingTo && (
        <div className="flex items-center justify-between bg-base-200/80 px-3 py-1.5 rounded-xl mb-2 text-xs border border-base-300">
          <div className="flex items-center gap-2 truncate">
            <span className="font-bold text-primary">Replying to {replyingTo.senderName}:</span>
            <span className="truncate text-base-content/70">
              {replyingTo.message || 'Media file'}
            </span>
          </div>
          <button
            onClick={onCancelReply}
            className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-error"
          >
            <FiX className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Emoji Picker Row */}
      {showEmojiPicker && (
        <div className="absolute bottom-16 left-3 bg-base-200/95 backdrop-blur-md border border-base-300 p-2.5 rounded-2xl shadow-xl z-20 flex flex-wrap gap-2 max-w-xs">
          {EMOJI_LIST.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => handleSelectEmoji(emoji)}
              className="text-lg hover:scale-125 transition-transform p-1 rounded-lg hover:bg-base-300"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Input row */}
      <form onSubmit={handleSend} className="flex items-center gap-2">
        {/* Attachment button */}
        <button
          type="button"
          onClick={onOpenMediaModal}
          disabled={isExpired}
          className="btn btn-circle btn-ghost btn-sm text-base-content/70 hover:text-primary hover:bg-base-200"
          title="Share temporary photo or file"
        >
          <FiPaperclip className="w-5 h-5" />
        </button>

        {/* Emoji toggle button */}
        <button
          type="button"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          disabled={isExpired}
          className={`btn btn-circle btn-ghost btn-sm text-base-content/70 hover:text-warning hover:bg-base-200 ${
            showEmojiPicker ? 'text-warning' : ''
          }`}
          title="Emojis"
        >
          <FiSmile className="w-5 h-5" />
        </button>

        {/* Text Area */}
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          disabled={isExpired}
          placeholder={
            isExpired
              ? 'This chat has expired. New messages are disabled.'
              : 'Type a message... (Press Enter to send)'
          }
          className="input input-sm sm:input-md input-bordered flex-1 rounded-2xl bg-base-200/60 focus:bg-base-100 focus:border-primary text-sm"
        />

        {/* Send Button */}
        <button
          type="submit"
          disabled={!text.trim() || isExpired}
          className="btn btn-circle btn-primary btn-sm sm:btn-md shadow-md hover:scale-105 transition-transform"
          title="Send message"
        >
          <FiSend className="w-4 h-4 text-white" />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
