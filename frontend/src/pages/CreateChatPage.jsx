import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiClock,
  FiShield,
  FiLink,
  FiUsers,
  FiCheck,
  FiLock,
  FiBookmark,
  FiDownload,
  FiCopy,
  FiArrowRight,
} from 'react-icons/fi';
import { BsQrCode } from 'react-icons/bs';
import api from '../services/api.js';
import toast from 'react-hot-toast';
import QRCodeModal from '../components/invitation/QRCodeModal.jsx';

export const CreateChatPage = () => {
  const navigate = useNavigate();

  // Form states
  const [chatName, setChatName] = useState('');
  const [chatType, setChatType] = useState('temporary'); // 'permanent' | 'temporary'
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [customMinutes, setCustomMinutes] = useState(45);
  const [isCustomDuration, setIsCustomDuration] = useState(false);

  // Participants mode
  const [maxParticipants, setMaxParticipants] = useState(2); // 2 = 1-to-1, 5, 10, 0 = unlimited

  // Invitation link options
  const [isOneTime, setIsOneTime] = useState(true);
  const [linkDuration, setLinkDuration] = useState(10); // in minutes
  const [enableLinkExpiry, setEnableLinkExpiry] = useState(true);

  // Default Media Permissions
  const [defaultMediaExp, setDefaultMediaExp] = useState(300); // 5 mins in seconds
  const [allowSave, setAllowSave] = useState(true);
  const [allowDownload, setAllowDownload] = useState(false);

  // Loading & Result states
  const [isLoading, setIsLoading] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);
  const [showQR, setShowQR] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!chatName.trim()) {
      toast.error('Please enter a chat room name');
      return;
    }

    try {
      setIsLoading(true);
      const payload = {
        chatName: chatName.trim(),
        chatType,
        duration:
          chatType === 'temporary'
            ? isCustomDuration
              ? parseInt(customMinutes, 10) || 20
              : durationMinutes
            : null,
        maxParticipants: parseInt(maxParticipants, 10) || 2,
        isOneTime,
        linkDuration: enableLinkExpiry ? parseInt(linkDuration, 10) : null,
        defaultMediaSettings: {
          expirationDuration: defaultMediaExp,
          allowSave,
          allowDownload,
        },
      };

      const res = await api.post('/chats', payload);
      toast.success('Private room & unique invitation link created!');
      setCreatedResult(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create private chat');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (createdResult?.invitation?.joinUrl) {
      navigator.clipboard.writeText(createdResult.invitation.joinUrl);
      toast.success('Link copied to clipboard!');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-8">
      {/* If Chat is Created, Show Success Share Card */}
      {createdResult ? (
        <div className="card bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6 sm:p-8 text-center space-y-6 animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-success/15 text-success flex items-center justify-center mx-auto shadow-sm">
            <FiCheck className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-black text-base-content">
              Private Chat is Ready!
            </h2>
            <p className="text-sm text-base-content/70 mt-1">
              "{createdResult.chat.chatName}" has been created. Share this secure invitation link to connect.
            </p>
          </div>

          {/* Invitation URL Box */}
          <div className="bg-base-200 p-4 rounded-2xl border border-base-300 font-mono text-sm break-all text-primary font-bold select-all shadow-inner">
            {createdResult.invitation.joinUrl}
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
            <button
              onClick={handleCopyLink}
              className="btn btn-outline gap-2 rounded-xl"
            >
              <FiCopy className="w-4 h-4" /> Copy Link
            </button>
            <button
              onClick={() => setShowQR(true)}
              className="btn btn-outline gap-2 rounded-xl"
            >
              <BsQrCode className="w-4 h-4" /> View QR Code
            </button>
          </div>

          <div className="pt-4 border-t border-base-300 flex justify-center">
            <button
              onClick={() => navigate(`/chat/${createdResult.chat.chatId}`)}
              className="btn btn-primary btn-lg rounded-2xl shadow-xl shadow-primary/20 gap-2 w-full sm:w-auto px-8"
            >
              Enter Chat Room Now <FiArrowRight className="w-5 h-5" />
            </button>
          </div>

          <QRCodeModal
            isOpen={showQR}
            onClose={() => setShowQR(false)}
            joinUrl={createdResult.invitation.joinUrl}
            chatName={createdResult.chat.chatName}
          />
        </div>
      ) : (
        /* Chat Creation Form */
        <div className="card bg-base-100 border border-base-300 shadow-xl rounded-3xl p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-black text-base-content">
              Create Private Chat
            </h1>
            <p className="text-xs sm:text-sm text-base-content/60 mt-1">
              Configure your room duration, member capacity, and sender-controlled media policies.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 1. Chat Name */}
            <div>
              <label className="label text-xs font-bold text-base-content/80">
                Chat Name
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={chatName}
                onChange={(e) => setChatName(e.target.value)}
                placeholder="e.g. Project Discussion, Secret Sync, Quick Catchup"
                className="input input-bordered w-full rounded-2xl text-sm bg-base-200/50 focus:bg-base-100"
              />
            </div>

            {/* 2. Chat Type */}
            <div>
              <label className="label text-xs font-bold text-base-content/80">
                Chat Duration Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setChatType('temporary')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    chatType === 'temporary'
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-base-300 bg-base-200/40 hover:bg-base-200/80'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-base-content mb-1">
                    <FiClock className="text-primary w-4 h-4" />
                    Temporary Chat
                  </div>
                  <p className="text-[11px] text-base-content/60">
                    Self-destructs after selected time. Purges messages and media on server.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setChatType('permanent')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    chatType === 'permanent'
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-base-300 bg-base-200/40 hover:bg-base-200/80'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-base-content mb-1">
                    <FiShield className="text-success w-4 h-4" />
                    Permanent Chat
                  </div>
                  <p className="text-[11px] text-base-content/60">
                    Remains active indefinitely until owner manually ends or deletes it.
                  </p>
                </button>
              </div>
            </div>

            {/* 3. Duration Selector (If Temporary) */}
            {chatType === 'temporary' && (
              <div className="bg-base-200/50 p-4 rounded-2xl border border-base-300 space-y-2">
                <label className="label-text font-bold text-xs text-base-content/80">
                  Select Room Active Duration
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
                    { label: '10 min', val: 10 },
                    { label: '20 min', val: 20 },
                    { label: '30 min', val: 30 },
                    { label: '1 hour', val: 60 },
                    { label: '6 hours', val: 360 },
                    { label: '24 hours', val: 1440 },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => {
                        setDurationMinutes(opt.val);
                        setIsCustomDuration(false);
                      }}
                      className={`btn btn-xs rounded-xl ${
                        !isCustomDuration && durationMinutes === opt.val
                          ? 'btn-primary font-bold'
                          : 'btn-ghost border border-base-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCustomDuration(!isCustomDuration)}
                    className={`btn btn-xs rounded-lg ${
                      isCustomDuration ? 'btn-primary' : 'btn-outline'
                    }`}
                  >
                    Custom Duration
                  </button>
                  {isCustomDuration && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="10080"
                        value={customMinutes}
                        onChange={(e) => setCustomMinutes(e.target.value)}
                        className="input input-xs input-bordered w-20 font-mono"
                      />
                      <span className="text-xs text-base-content/70">minutes</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. Multi-Participant Capacity Setting */}
            <div className="bg-base-200/50 p-4 rounded-2xl border border-base-300 space-y-2">
              <label className="label-text font-bold text-xs text-base-content/80 flex items-center gap-1.5">
                <FiUsers className="text-secondary" /> Participant Capacity (1-on-1 vs Multi-Person)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: '1-to-1 (2)', val: 2 },
                  { label: '3 Persons', val: 3 },
                  { label: '5 Persons', val: 5 },
                  { label: 'Unlimited', val: 0 },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setMaxParticipants(opt.val)}
                    className={`btn btn-xs rounded-xl ${
                      maxParticipants === opt.val
                        ? 'btn-secondary font-bold'
                        : 'btn-ghost border border-base-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-base-content/60">
                All participants who join using the link can communicate in real time and see each other's details.
              </p>
            </div>

            {/* 5. Invitation Link Configurations */}
            <div className="space-y-3 bg-base-200/50 p-4 rounded-2xl border border-base-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-base-content">One-Time Invitation Link</p>
                  <p className="text-[11px] text-base-content/60">
                    If enabled, the link self-revokes after the first guest joins.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isOneTime}
                  onChange={(e) => setIsOneTime(e.target.checked)}
                  className="toggle toggle-warning toggle-sm"
                />
              </div>

              <div className="divider my-1"></div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-base-content">
                    Independent Link Expiration
                  </p>
                  <p className="text-[11px] text-base-content/60">
                    Require guests to join within a specific time window.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={enableLinkExpiry}
                  onChange={(e) => setEnableLinkExpiry(e.target.checked)}
                  className="toggle toggle-primary toggle-sm"
                />
              </div>

              {enableLinkExpiry && (
                <div className="flex items-center gap-2 pt-1 pl-1">
                  <span className="text-xs text-base-content/70">Link expires after:</span>
                  <select
                    value={linkDuration}
                    onChange={(e) => setLinkDuration(Number(e.target.value))}
                    className="select select-xs select-bordered rounded-lg font-mono"
                  >
                    <option value={5}>5 minutes</option>
                    <option value={10}>10 minutes</option>
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                  </select>
                </div>
              )}
            </div>

            {/* 6. Default Media Settings */}
            <div className="space-y-3 bg-base-200/50 p-4 rounded-2xl border border-base-300 text-xs">
              <h4 className="font-bold text-xs text-base-content/80 flex items-center gap-1.5">
                <FiLock className="text-accent" /> Default Media Permissions
              </h4>
              <div className="flex items-center justify-between">
                <span>Allow Recipients to Save to App Vault</span>
                <input
                  type="checkbox"
                  checked={allowSave}
                  onChange={(e) => setAllowSave(e.target.checked)}
                  className="toggle toggle-primary toggle-xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <span>Allow Recipients to Download Physical File</span>
                <input
                  type="checkbox"
                  checked={allowDownload}
                  onChange={(e) => setAllowDownload(e.target.checked)}
                  className="toggle toggle-accent toggle-xs"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full rounded-2xl shadow-xl shadow-primary/20 flex items-center justify-center gap-2 text-base"
            >
              {isLoading ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Generating Secure Room & Link...
                </>
              ) : (
                <>
                  <FiLink className="w-5 h-5" />
                  Generate Unique Link & Open Chat
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default CreateChatPage;
