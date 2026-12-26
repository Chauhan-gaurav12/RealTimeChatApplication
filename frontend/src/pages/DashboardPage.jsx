import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserChats } from '../redux/slices/chatSlice.js';
import {
  FiMessageSquare,
  FiPlusCircle,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiBookmark,
  FiShare2,
  FiUsers,
  FiArrowRight,
  FiRefreshCw,
} from 'react-icons/fi';
import { formatTime, formatDate, formatRemainingTime } from '../utils/formatters.js';
import toast from 'react-hot-toast';

export const DashboardPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { chats, isLoading } = useSelector((state) => state.chat);

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'permanent' | 'temporary' | 'expired' | 'links'

  useEffect(() => {
    dispatch(fetchUserChats());
    const interval = setInterval(() => {
      dispatch(fetchUserChats());
    }, 15000); // Poll status periodically
    return () => clearInterval(interval);
  }, [dispatch]);

  // Filters
  const activeChats = chats.filter((c) => c.isActive && !c.isExpired);
  const permanentChats = chats.filter((c) => c.chatType === 'permanent' && !c.isExpired);
  const temporaryChats = chats.filter((c) => c.chatType === 'temporary' && !c.isExpired);
  const expiredChats = chats.filter((c) => c.isExpired || !c.isActive);
  const sharedLinks = chats.filter((c) => c.activeInvitation);

  let filteredChats = chats;
  if (activeTab === 'permanent') filteredChats = permanentChats;
  if (activeTab === 'temporary') filteredChats = temporaryChats;
  if (activeTab === 'expired') filteredChats = expiredChats;

  const handleCopyLink = (joinUrl) => {
    navigator.clipboard.writeText(joinUrl);
    toast.success('Invitation link copied!');
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-base-200 to-base-300/60 p-6 rounded-3xl border border-base-300 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-base-content">
            Hello, {user?.name || 'Explorer'} 👋
          </h1>
          <p className="text-xs sm:text-sm text-base-content/70 mt-1">
            Manage your private conversations, temporary time-limited rooms, and expiring links.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => dispatch(fetchUserChats())}
            className="btn btn-ghost btn-circle btn-sm"
            title="Refresh Chats"
          >
            <FiRefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-primary' : ''}`} />
          </button>
          <Link
            to="/create-chat"
            className="btn btn-primary btn-sm sm:btn-md rounded-2xl shadow-lg shadow-primary/20 gap-2"
          >
            <FiPlusCircle className="w-5 h-5" />
            Create Private Chat
          </Link>
        </div>
      </div>

      {/* Metric Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card bg-base-100 border border-base-300 p-4 rounded-2xl shadow-xs">
          <span className="text-xs text-base-content/60 font-semibold">Active Rooms</span>
          <span className="text-2xl font-black text-primary mt-1">{activeChats.length}</span>
        </div>
        <div className="card bg-base-100 border border-base-300 p-4 rounded-2xl shadow-xs">
          <span className="text-xs text-base-content/60 font-semibold">Temporary</span>
          <span className="text-2xl font-black text-warning mt-1">{temporaryChats.length}</span>
        </div>
        <div className="card bg-base-100 border border-base-300 p-4 rounded-2xl shadow-xs">
          <span className="text-xs text-base-content/60 font-semibold">Permanent</span>
          <span className="text-2xl font-black text-success mt-1">{permanentChats.length}</span>
        </div>
        <div className="card bg-base-100 border border-base-300 p-4 rounded-2xl shadow-xs">
          <span className="text-xs text-base-content/60 font-semibold">Expired & Purged</span>
          <span className="text-2xl font-black text-base-content/40 mt-1">{expiredChats.length}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-base-300 pb-2 text-sm font-medium">
        <button
          onClick={() => setActiveTab('all')}
          className={`btn btn-sm rounded-xl ${
            activeTab === 'all' ? 'btn-primary' : 'btn-ghost text-base-content/70'
          }`}
        >
          All Chats ({chats.length})
        </button>
        <button
          onClick={() => setActiveTab('permanent')}
          className={`btn btn-sm rounded-xl ${
            activeTab === 'permanent' ? 'btn-primary' : 'btn-ghost text-base-content/70'
          }`}
        >
          Permanent ({permanentChats.length})
        </button>
        <button
          onClick={() => setActiveTab('temporary')}
          className={`btn btn-sm rounded-xl ${
            activeTab === 'temporary' ? 'btn-primary' : 'btn-ghost text-base-content/70'
          }`}
        >
          Temporary ({temporaryChats.length})
        </button>
        <button
          onClick={() => setActiveTab('expired')}
          className={`btn btn-sm rounded-xl ${
            activeTab === 'expired' ? 'btn-primary' : 'btn-ghost text-base-content/70'
          }`}
        >
          Expired ({expiredChats.length})
        </button>
        <button
          onClick={() => setActiveTab('links')}
          className={`btn btn-sm rounded-xl ${
            activeTab === 'links' ? 'btn-primary' : 'btn-ghost text-base-content/70'
          }`}
        >
          Shared Links ({sharedLinks.length})
        </button>
      </div>

      {/* Shared Links View */}
      {activeTab === 'links' ? (
        <div className="space-y-4">
          {sharedLinks.length === 0 ? (
            <div className="text-center py-12 bg-base-100 border border-base-300 rounded-3xl p-6">
              <FiShare2 className="w-10 h-10 text-base-content/30 mx-auto mb-3" />
              <p className="font-bold text-base text-base-content">No active shared links</p>
              <p className="text-xs text-base-content/60 mt-1">
                When you create a chat, unique invitation links will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sharedLinks.map((c) => (
                <div
                  key={c.chatId}
                  className="card bg-base-100 border border-base-300 p-5 rounded-3xl shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-base text-base-content truncate">
                      {c.chatName}
                    </h3>
                    <span className="badge badge-sm badge-primary">
                      {c.chatType}
                    </span>
                  </div>

                  <div className="bg-base-200 p-2.5 rounded-xl text-xs font-mono text-base-content/80 break-all select-all border border-base-300">
                    {c.activeInvitation.joinUrl}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      onClick={() => handleCopyLink(c.activeInvitation.joinUrl)}
                      className="btn btn-outline btn-xs rounded-lg gap-1"
                    >
                      Copy Link
                    </button>
                    <Link
                      to={`/chat/${c.chatId}`}
                      className="btn btn-primary btn-xs rounded-lg gap-1"
                    >
                      Enter Room <FiArrowRight />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Chat Cards Grid */
        <div className="space-y-4">
          {isLoading && chats.length === 0 ? (
            <div className="flex justify-center py-16">
              <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="text-center py-16 bg-base-100 border border-base-300 rounded-3xl p-8">
              <FiMessageSquare className="w-12 h-12 text-base-content/30 mx-auto mb-3" />
              <h3 className="font-bold text-lg text-base-content">No conversations found</h3>
              <p className="text-xs text-base-content/60 mt-1 max-w-sm mx-auto">
                Create a private one-to-one or multi-person room and share the link to start chatting.
              </p>
              <Link to="/create-chat" className="btn btn-primary btn-sm rounded-xl mt-5">
                <FiPlusCircle /> Create Chat Now
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredChats.map((c) => (
                <div
                  key={c.chatId}
                  className={`card bg-base-100 border transition-all rounded-3xl p-5 shadow-sm hover:shadow-md flex flex-col justify-between ${
                    c.isExpired
                      ? 'border-base-300 opacity-70 bg-base-200/40'
                      : 'border-base-300 hover:border-primary/50'
                  }`}
                >
                  <div>
                    {/* Top Row: Title & Badges */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-base text-base-content truncate" title={c.chatName}>
                          {c.chatName}
                        </h3>
                        <p className="text-[11px] font-mono text-base-content/50 truncate">
                          ID: {c.chatId}
                        </p>
                      </div>

                      {c.isExpired ? (
                        <span className="badge badge-error badge-sm gap-1 font-semibold flex-shrink-0">
                          <FiXCircle className="w-3 h-3" /> Expired
                        </span>
                      ) : c.chatType === 'temporary' ? (
                        <span className="badge badge-warning badge-sm gap-1 font-semibold flex-shrink-0">
                          <FiClock className="w-3 h-3" />
                          {formatRemainingTime(c.remainingSeconds)}
                        </span>
                      ) : (
                        <span className="badge badge-success badge-sm gap-1 font-semibold flex-shrink-0">
                          <FiCheckCircle className="w-3 h-3" /> Permanent
                        </span>
                      )}
                    </div>

                    {/* Participants counter */}
                    <div className="flex items-center gap-2 text-xs text-base-content/70 mb-3">
                      <FiUsers className="w-3.5 h-3.5 text-primary" />
                      <span>
                        {c.participantsCount} {c.participantsCount === 1 ? 'member' : 'members'}
                        {c.maxParticipants ? ` (Max ${c.maxParticipants})` : ''}
                      </span>
                    </div>

                    {/* Last Message Snippet */}
                    <div className="p-3 bg-base-200/60 rounded-2xl text-xs text-base-content/80 border border-base-300/60 min-h-[44px] flex items-center">
                      {c.lastMessage ? (
                        <p className="truncate">
                          <strong className="text-base-content/90">{c.lastMessage.senderName}: </strong>
                          {c.lastMessage.messageType === 'image'
                            ? '📷 Shared an image'
                            : c.lastMessage.messageType === 'file'
                            ? '📎 Shared a file'
                            : c.lastMessage.message}
                        </p>
                      ) : (
                        <span className="italic text-base-content/40">No messages yet</span>
                      )}
                    </div>
                  </div>

                  {/* Bottom Activity & Action */}
                  <div className="mt-4 pt-3 border-t border-base-300/70 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-base-content/50">
                      Active {formatTime(c.updatedAt)}
                    </span>
                    {c.isExpired ? (
                      <Link
                        to={`/chat/${c.chatId}`}
                        className="btn btn-ghost btn-xs text-base-content/60"
                      >
                        View Logs
                      </Link>
                    ) : (
                      <Link
                        to={`/chat/${c.chatId}`}
                        className="btn btn-primary btn-xs rounded-lg gap-1"
                      >
                        Enter Chat <FiArrowRight />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
