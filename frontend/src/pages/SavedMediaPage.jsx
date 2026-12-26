import React, { useEffect, useState } from 'react';
import {
  FiBookmark,
  FiClock,
  FiDownload,
  FiTrash2,
  FiAlertCircle,
  FiInfo,
  FiRefreshCw,
} from 'react-icons/fi';
import api from '../services/api.js';
import { formatTime, formatDate, formatRemainingTime, formatFileSize } from '../utils/formatters.js';
import toast from 'react-hot-toast';

export const SavedMediaPage = () => {
  const [savedMedia, setSavedMedia] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSaved = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/media/saved/all');
      setSavedMedia(res.data.savedMedia);
    } catch (err) {
      toast.error('Failed to load saved media');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
    // Refresh countdown every 5s
    const timer = setInterval(() => {
      fetchSaved();
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleDownload = (mediaId) => {
    const downloadUrl = `${api.defaults.baseURL}/media/${mediaId}/download`;
    window.open(downloadUrl, '_blank');
  };

  const handleRemove = async (savedId) => {
    try {
      await api.delete(`/media/saved/${savedId}`);
      toast.success('Removed from Saved Media panel');
      setSavedMedia((prev) => prev.filter((item) => item.id !== savedId));
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-base-200/50 p-6 rounded-3xl border border-base-300">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-base-content flex items-center gap-2">
            <FiBookmark className="text-accent" /> Saved Media Panel
          </h1>
          <p className="text-xs sm:text-sm text-base-content/70 mt-1">
            Media references saved during active conversations.
          </p>
        </div>

        <button
          onClick={fetchSaved}
          className="btn btn-ghost btn-circle btn-sm self-end sm:self-auto"
          title="Refresh"
        >
          <FiRefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Important Security Notice Card */}
      <div className="alert bg-primary/10 border border-primary/20 text-xs rounded-2xl flex items-start gap-2">
        <FiInfo className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <span className="leading-relaxed">
          <strong>Expiration Rule:</strong> Saving an image does <strong>not</strong> extend its original expiration timer.
          When the sender's configured timer expires, the physical file is unlinked on the server and displays as <em>Media expired</em>.
        </span>
      </div>

      {/* Content Grid */}
      {isLoading && savedMedia.length === 0 ? (
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : savedMedia.length === 0 ? (
        <div className="text-center py-20 bg-base-100 border border-base-300 rounded-3xl p-8 space-y-3">
          <FiBookmark className="w-12 h-12 text-base-content/30 mx-auto" />
          <h3 className="font-bold text-lg text-base-content">No Saved Media</h3>
          <p className="text-xs text-base-content/60 max-w-sm mx-auto">
            When you receive images in a private chat where the sender allows saving, you can bookmark them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {savedMedia.map((item) => (
            <div
              key={item.id}
              className="card bg-base-100 border border-base-300 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              {/* Media Preview or Expired Banner */}
              <div className="relative h-44 bg-base-200 flex items-center justify-center overflow-hidden">
                {item.isExpired ? (
                  <div className="text-center p-4 text-error space-y-1">
                    <FiAlertCircle className="w-8 h-8 mx-auto opacity-70" />
                    <p className="font-bold text-xs">Media expired</p>
                    <p className="text-[10px] opacity-75">File securely purged</p>
                  </div>
                ) : item.fileType?.startsWith('image/') ? (
                  <img
                    src={`${api.defaults.baseURL}${item.url}`}
                    alt="Saved photo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4 text-base-content/70">
                    <p className="font-bold text-sm">{item.originalName}</p>
                    <p className="text-xs opacity-60 font-mono">{formatFileSize(item.fileSize)}</p>
                  </div>
                )}

                {/* Expiration badge */}
                {!item.isExpired && item.remainingSeconds !== null && (
                  <span className="badge badge-warning badge-xs font-mono absolute top-2 right-2 shadow-sm flex items-center gap-1">
                    <FiClock className="w-3 h-3" />
                    {formatRemainingTime(item.remainingSeconds)}
                  </span>
                )}
              </div>

              {/* Info & Actions */}
              <div className="p-4 space-y-3">
                <div>
                  <p className="font-bold text-xs text-base-content truncate" title={item.originalName}>
                    {item.originalName || 'Shared Media'}
                  </p>
                  <p className="text-[10px] text-base-content/50 mt-0.5">
                    Saved on {formatDate(item.savedAt)}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-base-200">
                  {/* Download Button: Only if allowed by sender and not expired */}
                  {!item.isExpired && item.allowDownload ? (
                    <button
                      onClick={() => handleDownload(item.mediaId)}
                      className="btn btn-outline btn-xs gap-1 rounded-lg"
                      title="Download physical file"
                    >
                      <FiDownload className="w-3 h-3" /> Download
                    </button>
                  ) : (
                    <span className="text-[10px] text-base-content/40 italic">
                      {item.isExpired ? 'Expired' : 'Download disabled by sender'}
                    </span>
                  )}

                  <button
                    onClick={() => handleRemove(item.id)}
                    className="btn btn-ghost btn-circle btn-xs text-error hover:bg-error/10"
                    title="Remove from Saved Media"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedMediaPage;
