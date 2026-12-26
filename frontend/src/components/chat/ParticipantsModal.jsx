import React from 'react';
import { FiUsers, FiX, FiShield, FiUserCheck, FiClock } from 'react-icons/fi';
import { formatTime, formatDate } from '../../utils/formatters.js';

export const ParticipantsModal = ({ isOpen, onClose, participants = [], maxParticipants, chatName }) => {
  if (!isOpen) return null;

  return (
    <div className="modal modal-open z-50 backdrop-blur-sm">
      <div className="modal-box max-w-md bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-base-300">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <FiUsers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-base-content">
                Participants in Chat
              </h3>
              <p className="text-xs text-base-content/60">
                {participants.length} {participants.length === 1 ? 'person' : 'people'} currently in this room
                {maxParticipants ? ` (Max: ${maxParticipants})` : ''}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-sm btn-circle btn-ghost">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Participants Roster */}
        <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-base-200 pr-1">
          {participants.length === 0 ? (
            <div className="text-center py-8 text-base-content/50 text-xs">
              No participants recorded yet.
            </div>
          ) : (
            participants.map((p, idx) => (
              <div key={p.id || idx} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Avatar with live status dot */}
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 flex items-center justify-center text-primary font-bold overflow-hidden border border-base-300">
                      {p.avatar ? (
                        <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <span>{p.name ? p.name.charAt(0).toUpperCase() : 'U'}</span>
                      )}
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-base-100 ${
                        p.isOnline ? 'bg-success animate-pulse' : 'bg-base-content/30'
                      }`}
                      title={p.isOnline ? 'Active right now' : 'Offline'}
                    />
                  </div>

                  {/* Name & Details */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-sm text-base-content truncate">
                        {p.name}
                      </span>
                      {p.role === 'owner' ? (
                        <span className="badge badge-primary badge-xs gap-1 font-semibold">
                          <FiShield className="w-2.5 h-2.5" /> Host
                        </span>
                      ) : (
                        <span className="badge badge-neutral badge-xs font-normal">
                          {p.isGuest ? 'Guest' : 'Member'}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-base-content/60 truncate flex items-center gap-1 mt-0.5">
                      <FiClock className="w-3 h-3 flex-shrink-0" />
                      {p.isOnline ? (
                        <span className="text-success font-medium">Online now</span>
                      ) : (
                        <span>Last active {formatTime(p.lastSeen)}</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="text-right flex-shrink-0">
                  {p.isOnline ? (
                    <span className="badge badge-success badge-sm badge-outline text-[11px]">
                      Active
                    </span>
                  ) : (
                    <span className="text-[10px] text-base-content/40 font-mono">
                      Offline
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Note */}
        <div className="mt-4 pt-3 border-t border-base-300 text-center">
          <p className="text-[11px] text-base-content/60">
            All participants share the same private real-time encryption room.
          </p>
          <button onClick={onClose} className="btn btn-primary btn-sm w-full mt-3 rounded-xl">
            Back to Chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParticipantsModal;
