import React from 'react';
import { FiX, FiInfo, FiClock, FiShield, FiTrash2, FiSlash } from 'react-icons/fi';
import ShareLinkCard from '../invitation/ShareLinkCard.jsx';
import { formatDate, formatTime } from '../../utils/formatters.js';

export const ChatSettingsDrawer = ({
  isOpen,
  onClose,
  chat,
  invitation,
  isOwner,
  onEndChat,
  onDeleteChat,
  onLinkUpdated,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs transition-opacity animate-fade-in">
      <div className="w-full max-w-sm bg-base-100 h-full shadow-2xl border-l border-base-300 flex flex-col overflow-y-auto">
        {/* Drawer Header */}
        <div className="p-4 border-b border-base-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiInfo className="w-5 h-5 text-primary" />
            <h3 className="font-extrabold text-base text-base-content">Chat Settings</h3>
          </div>
          <button onClick={onClose} className="btn btn-sm btn-circle btn-ghost">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-5 flex-1">
          {/* Chat Metadata Box */}
          <div className="bg-base-200/50 p-4 rounded-2xl border border-base-300 space-y-2.5 text-xs">
            <h4 className="font-bold text-xs uppercase tracking-wider text-base-content/70 mb-2">
              Room Information
            </h4>
            <div className="flex justify-between">
              <span className="text-base-content/60">Chat Name:</span>
              <span className="font-bold text-base-content">{chat?.chatName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/60">Type:</span>
              <span className="capitalize font-bold text-base-content">
                {chat?.chatType} {chat?.duration ? `(${chat.duration}m)` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/60">Room ID:</span>
              <span className="font-mono text-base-content/80">{chat?.chatId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/60">Created:</span>
              <span>{formatDate(chat?.createdAt)} {formatTime(chat?.createdAt)}</span>
            </div>
            {chat?.expiresAt && (
              <div className="flex justify-between text-warning font-semibold">
                <span>Expires At:</span>
                <span>{formatTime(chat.expiresAt)}</span>
              </div>
            )}
          </div>

          {/* Invitation Link & QR Section */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-base-content/70 mb-2">
              Share Invitation
            </h4>
            {invitation ? (
              <ShareLinkCard
                invitation={invitation}
                chatId={chat?.chatId}
                chatName={chat?.chatName}
                isOwner={isOwner}
                onLinkUpdated={onLinkUpdated}
              />
            ) : (
              <div className="p-4 rounded-2xl bg-base-200 text-center text-xs text-base-content/60">
                No active invitation link found.
              </div>
            )}
          </div>

          {/* Media Policy Controls Notice */}
          <div className="bg-base-200/50 p-4 rounded-2xl border border-base-300 text-xs space-y-1.5">
            <h4 className="font-bold uppercase tracking-wider text-base-content/70 mb-1 flex items-center gap-1.5">
              <FiShield className="text-accent" /> Privacy & Expiration Rules
            </h4>
            <p className="text-base-content/70 leading-relaxed">
              • Temporary chats automatically purge messages and files upon expiration.
            </p>
            <p className="text-base-content/70 leading-relaxed">
              • Saving shared media inside the app does <strong>not</strong> extend its original expiration timer.
            </p>
            <p className="text-base-content/70 leading-relaxed">
              • Backend strictly enforces download permissions.
            </p>
          </div>

          {/* Owner Actions */}
          {isOwner && (
            <div className="space-y-2 pt-2 border-t border-base-300">
              <button
                onClick={onEndChat}
                className="btn btn-warning btn-outline btn-sm w-full gap-2 rounded-xl"
              >
                <FiSlash className="w-4 h-4" />
                End Conversation Early
              </button>
              <button
                onClick={onDeleteChat}
                className="btn btn-error btn-outline btn-sm w-full gap-2 rounded-xl"
              >
                <FiTrash2 className="w-4 h-4" />
                Delete Chat Permanently
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatSettingsDrawer;
