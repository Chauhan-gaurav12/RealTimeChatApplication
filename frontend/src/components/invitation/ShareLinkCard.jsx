import React, { useState } from 'react';
import { FiCopy, FiShare2, FiRefreshCw, FiSlash } from 'react-icons/fi';
import { BsQrCode } from 'react-icons/bs';
import QRCodeModal from './QRCodeModal.jsx';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { formatRemainingTime } from '../../utils/formatters.js';

export const ShareLinkCard = ({ invitation, chatId, chatName, isOwner, onLinkUpdated }) => {
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!invitation) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(invitation.joinUrl);
    toast.success('Invitation link copied to clipboard!');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Join "${chatName}" on smokerX private chat`,
          text: `You have been invited to a private chat on smokerX private chat. Click to join:`,
          url: invitation.joinUrl,
        });
      } catch {}
    } else {
      handleCopy();
    }
  };

  const handleGenerateNew = async () => {
    try {
      setLoading(true);
      const res = await api.post(`/chats/${chatId}/invitation`, {
        isOneTime: invitation.isOneTime,
      });
      toast.success('Generated new invitation link');
      if (onLinkUpdated) onLinkUpdated(res.data.invitation);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create new link');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async () => {
    try {
      setLoading(true);
      await api.delete(`/join/${invitation.token}/revoke`);
      toast.success('Invitation link revoked');
      if (onLinkUpdated) onLinkUpdated(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to revoke link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-base-200/60 border border-base-300 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-base-content/70">
          Invitation Link
        </span>
        <div className="flex items-center gap-1.5">
          {invitation.isOneTime && (
            <span className="badge badge-warning badge-xs font-semibold">One-Time</span>
          )}
          {invitation.expiresAt && (
            <span className="badge badge-neutral badge-xs font-mono">
              Expiring
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 bg-base-100 p-2 rounded-xl border border-base-300 font-mono text-xs text-base-content/85 select-all overflow-hidden mb-3">
        <span className="truncate flex-1">{invitation.joinUrl}</span>
        <button
          onClick={handleCopy}
          className="btn btn-ghost btn-xs btn-circle text-primary"
          title="Copy Link"
        >
          <FiCopy className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={handleCopy}
          className="btn btn-sm btn-outline gap-1.5 flex-1 rounded-xl"
        >
          <FiCopy className="w-3.5 h-3.5" />
          Copy
        </button>
        <button
          onClick={() => setShowQR(true)}
          className="btn btn-sm btn-outline gap-1.5 flex-1 rounded-xl"
        >
          <BsQrCode className="w-3.5 h-3.5" />
          QR Code
        </button>
        <button
          onClick={handleShare}
          className="btn btn-sm btn-primary gap-1.5 flex-1 rounded-xl"
        >
          <FiShare2 className="w-3.5 h-3.5" />
          Share
        </button>
      </div>

      {isOwner && (
        <div className="flex items-center justify-between border-t border-base-300/60 mt-3 pt-3 text-xs">
          <button
            onClick={handleGenerateNew}
            disabled={loading}
            className="link link-hover text-primary flex items-center gap-1"
          >
            <FiRefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            Generate New
          </button>
          <button
            onClick={handleRevoke}
            disabled={loading}
            className="link link-hover text-error flex items-center gap-1"
          >
            <FiSlash className="w-3 h-3" />
            Revoke Link
          </button>
        </div>
      )}

      <QRCodeModal
        isOpen={showQR}
        onClose={() => setShowQR(false)}
        joinUrl={invitation.joinUrl}
        chatName={chatName}
      />
    </div>
  );
};

export default ShareLinkCard;
