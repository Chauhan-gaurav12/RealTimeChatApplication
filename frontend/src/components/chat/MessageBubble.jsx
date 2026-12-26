import React, { useState, useEffect } from 'react';
import {
  FiCheck,
  FiCornerUpLeft,
  FiEdit2,
  FiTrash2,
  FiCopy,
  FiDownload,
  FiBookmark,
  FiClock,
  FiAlertCircle,
  FiMoreVertical,
} from 'react-icons/fi';
import { formatTime, formatRemainingTime, formatFileSize } from '../../utils/formatters.js';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

const QUICK_EMOJIS = ['❤️', '👍', '😂', '🔥', '😮', '😢'];

export const MessageBubble = ({
  message,
  currentUserId,
  onReply,
  onEdit,
  onDelete,
  onReact,
}) => {
  const isMine = message.senderId === currentUserId;
  const isSystem = message.messageType === 'system';

  // Live media timer
  const [mediaRemaining, setMediaRemaining] = useState(null);
  const [isMediaExpired, setIsMediaExpired] = useState(
    message.mediaData?.isExpired || false
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!message.mediaData?.expiresAt || isMediaExpired) return;

    const targetTime = new Date(message.mediaData.expiresAt).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diffSec = Math.floor((targetTime - now) / 1000);
      if (diffSec <= 0) {
        setMediaRemaining(0);
        setIsMediaExpired(true);
      } else {
        setMediaRemaining(diffSec);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [message.mediaData?.expiresAt, isMediaExpired]);

  const handleCopy = () => {
    if (message.message) {
      navigator.clipboard.writeText(message.message);
      toast.success('Message copied');
    }
  };

  const handleSaveMedia = async () => {
    if (!message.mediaId) return;
    try {
      setIsSaving(true);
      await api.post(`/media/${message.mediaId}/save`);
      toast.success('Saved to Saved Media panel! (Note: will still expire at original time)');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save media');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadMedia = () => {
    if (!message.mediaId) return;
    const downloadUrl = `${api.defaults.baseURL}/media/${message.mediaId}/download`;
    window.open(downloadUrl, '_blank');
  };

  if (isSystem) {
    return (
      <div className="flex justify-center my-3">
        <span className="text-xs bg-base-200/80 text-base-content/70 px-4 py-1.5 rounded-full border border-base-300 font-medium">
          {message.message}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`chat group relative mb-3 transition-opacity ${
        isMine ? 'chat-end' : 'chat-start'
      }`}
    >
      {/* Sender Avatar */}
      <div className="chat-image avatar placeholder">
        <div className="w-8 rounded-full bg-primary/20 text-primary font-bold text-xs flex items-center justify-center border border-base-300">
          {message.senderAvatar ? (
            <img src={message.senderAvatar} alt={message.senderName} />
          ) : (
            <span>{message.senderName?.charAt(0).toUpperCase() || 'U'}</span>
          )}
        </div>
      </div>

      {/* Header Info */}
      <div className="chat-header text-xs text-base-content/60 mb-1 flex items-center gap-1.5">
        <span className="font-bold text-base-content/80">{message.senderName}</span>
        <time className="text-[10px] font-mono">{formatTime(message.createdAt)}</time>
        {message.isEdited && (
          <span className="text-[10px] italic text-base-content/40">(edited)</span>
        )}
      </div>

      {/* Message Bubble Body */}
      <div
        className={`chat-bubble max-w-sm sm:max-w-md shadow-md rounded-2xl p-3 relative ${
          isMine
            ? 'bg-primary text-primary-content'
            : 'bg-base-200 text-base-content border border-base-300'
        } ${message.isDeleted ? 'opacity-60 italic' : ''}`}
      >
        {/* Reply Quote preview */}
        {message.replyTo && (
          <div
            className={`border-l-2 pl-2.5 py-1 mb-2 text-xs rounded-r-lg opacity-80 ${
              isMine
                ? 'border-white/50 bg-black/10 text-white'
                : 'border-primary bg-base-300 text-base-content'
            }`}
          >
            <p className="font-bold text-[10px]">{message.replyTo.senderName}</p>
            <p className="truncate text-xs">{message.replyTo.message || 'Media'}</p>
          </div>
        )}

        {/* Expiring Media Content */}
        {message.mediaData && (
          <div className="mb-2">
            {isMediaExpired ? (
              <div className="p-4 rounded-xl bg-error/10 border border-error/30 text-error flex flex-col items-center justify-center text-center">
                <FiAlertCircle className="w-6 h-6 mb-1" />
                <span className="font-bold text-xs">Media expired</span>
                <span className="text-[10px] opacity-75">File securely purged from server</span>
              </div>
            ) : (
              <div className="rounded-xl overflow-hidden border border-black/10 bg-black/5 relative">
                {message.mediaData.fileType?.startsWith('image/') ? (
                  <img
                    src={`${api.defaults.baseURL}${message.mediaData.url}`}
                    alt="Shared media"
                    className="max-h-60 w-full object-contain rounded-lg"
                    loading="lazy"
                  />
                ) : (
                  <div className="p-4 flex items-center gap-3">
                    <div className="p-3 rounded-lg bg-base-100/30 font-bold text-xs uppercase">
                      {message.mediaData.fileName?.split('.').pop()}
                    </div>
                    <div className="text-xs">
                      <p className="font-bold truncate max-w-[180px]">
                        {message.mediaData.fileName}
                      </p>
                      <p className="opacity-70 text-[10px]">
                        {formatFileSize(message.mediaData.fileSize)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Expiration Timer Banner */}
                {mediaRemaining !== null && (
                  <div className="bg-black/60 backdrop-blur-xs text-white text-[10px] font-mono py-1 px-2.5 flex items-center justify-between">
                    <span className="flex items-center gap-1 font-semibold">
                      <FiClock className="w-3 h-3 text-warning" />
                      Expires in {formatRemainingTime(mediaRemaining)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {/* Save Button */}
                      {message.mediaData.allowSave && (
                        <button
                          onClick={handleSaveMedia}
                          disabled={isSaving}
                          className="hover:text-primary transition-colors flex items-center gap-0.5"
                          title="Save to Saved Media"
                        >
                          <FiBookmark className="w-3 h-3" />
                          <span className="text-[9px]">Save</span>
                        </button>
                      )}

                      {/* Download Button - ONLY visible if sender allowed download */}
                      {message.mediaData.allowDownload && (
                        <button
                          onClick={handleDownloadMedia}
                          className="hover:text-accent transition-colors flex items-center gap-0.5 ml-1"
                          title="Download copy"
                        >
                          <FiDownload className="w-3 h-3" />
                          <span className="text-[9px]">Download</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Text Message */}
        {message.message && (
          <p className="break-words text-sm whitespace-pre-wrap leading-relaxed select-text">
            {message.message}
          </p>
        )}

        {/* Status Indicators for Sender */}
        {isMine && !message.isDeleted && (
          <div className="flex justify-end items-center gap-1 mt-1 text-[10px] opacity-80 font-mono">
            {message.status === 'read' ? (
              <span className="text-accent flex items-center" title="Read">
                <FiCheck className="-mr-1 text-xs" />
                <FiCheck className="text-xs" />
              </span>
            ) : message.status === 'delivered' ? (
              <span className="flex items-center" title="Delivered">
                <FiCheck className="-mr-1 text-xs" />
                <FiCheck className="text-xs" />
              </span>
            ) : (
              <span title="Sent">
                <FiCheck className="text-xs" />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Emoji Reactions List on the message bubble */}
      {message.reactions && message.reactions.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1 px-1">
          {Object.entries(
            message.reactions.reduce((acc, r) => {
              acc[r.emoji] = (acc[r.emoji] || 0) + 1;
              return acc;
            }, {})
          ).map(([emoji, count]) => (
            <button
              key={emoji}
              onClick={() => onReact(message._id, emoji)}
              className="badge badge-sm bg-base-200 border border-base-300 text-xs py-1 px-1.5 flex items-center gap-1 hover:scale-110 transition-transform"
            >
              <span>{emoji}</span>
              <span className="text-[10px] font-bold">{count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Quick Hover Actions (Reply, React, Copy, Edit, Delete) */}
      <div
        className={`absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-base-100/90 backdrop-blur-md border border-base-300 shadow-md rounded-full px-2 py-0.5 z-10 ${
          isMine ? 'right-12 -top-3' : 'left-12 -top-3'
        }`}
      >
        {/* Quick Emojis */}
        <div className="flex items-center gap-0.5 pr-1 border-r border-base-300">
          {QUICK_EMOJIS.slice(0, 3).map((emoji) => (
            <button
              key={emoji}
              onClick={() => onReact(message._id, emoji)}
              className="hover:scale-125 transition-transform text-xs p-1"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Reply */}
        <button
          onClick={() => onReply(message)}
          className="btn btn-ghost btn-xs btn-circle text-base-content/70 hover:text-primary"
          title="Reply"
        >
          <FiCornerUpLeft className="w-3.5 h-3.5" />
        </button>

        {/* Copy */}
        <button
          onClick={handleCopy}
          className="btn btn-ghost btn-xs btn-circle text-base-content/70"
          title="Copy"
        >
          <FiCopy className="w-3.5 h-3.5" />
        </button>

        {/* Edit (Own message only) */}
        {isMine && !message.isDeleted && (
          <button
            onClick={() => onEdit(message)}
            className="btn btn-ghost btn-xs btn-circle text-base-content/70 hover:text-secondary"
            title="Edit"
          >
            <FiEdit2 className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Delete (Own message only) */}
        {isMine && !message.isDeleted && (
          <button
            onClick={() => onDelete(message._id)}
            className="btn btn-ghost btn-xs btn-circle text-base-content/70 hover:text-error"
            title="Delete"
          >
            <FiTrash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
