import React from 'react';
import { FiUsers, FiSettings, FiArrowLeft, FiLogOut } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import CountdownBadge from './CountdownBadge.jsx';

export const ChatHeader = ({
  chat,
  participants = [],
  remainingSeconds,
  isExpired,
  onOpenParticipants,
  onOpenSettings,
  onLeaveChat,
}) => {
  const onlineCount = participants.filter((p) => p.isOnline).length;

  return (
    <div className="px-4 py-3 bg-base-100/90 backdrop-blur-md border-b border-base-300 flex items-center justify-between gap-3 sticky top-16 z-30 shadow-xs">
      {/* Left: Back & Chat Info */}
      <div className="flex items-center gap-3 min-w-0">
        <Link
          to="/dashboard"
          className="btn btn-ghost btn-circle btn-sm md:hidden"
          title="Back to Dashboard"
        >
          <FiArrowLeft className="w-5 h-5" />
        </Link>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-extrabold text-base sm:text-lg text-base-content truncate">
              {chat?.chatName || 'Private Chat'}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-base-content/60 mt-0.5">
            {/* Live active participants trigger button */}
            <button
              onClick={onOpenParticipants}
              className="badge badge-sm badge-ghost hover:badge-primary gap-1 font-medium transition-colors cursor-pointer"
              title="Click to view details of everyone in this chat"
            >
              <FiUsers className="w-3 h-3 text-primary" />
              <span>
                {participants.length} {participants.length === 1 ? 'person' : 'people'} ({onlineCount} active)
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: Countdown & Controls */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Countdown Badge */}
        <CountdownBadge
          remainingSeconds={remainingSeconds}
          chatType={chat?.chatType}
          isExpired={isExpired}
        />

        {/* View Participants Button (Icon on mobile) */}
        <button
          onClick={onOpenParticipants}
          className="btn btn-ghost btn-circle btn-sm text-base-content/70 hover:text-primary"
          title="View chat members"
        >
          <FiUsers className="w-4 h-4" />
        </button>

        {/* Chat Settings Button */}
        <button
          onClick={onOpenSettings}
          className="btn btn-ghost btn-circle btn-sm text-base-content/70 hover:text-primary"
          title="Chat Settings & Share"
        >
          <FiSettings className="w-4 h-4" />
        </button>

        {/* Exit Button */}
        <button
          onClick={onLeaveChat}
          className="btn btn-ghost btn-circle btn-sm text-error hover:bg-error/10"
          title="Leave / End Chat"
        >
          <FiLogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
