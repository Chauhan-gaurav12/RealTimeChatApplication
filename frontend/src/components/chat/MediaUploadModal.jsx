import React, { useState } from 'react';
import { FiX, FiUploadCloud, FiClock, FiBookmark, FiDownload, FiCheck } from 'react-icons/fi';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import { formatFileSize } from '../../utils/formatters.js';

export const MediaUploadModal = ({ isOpen, onClose, chatId, onMediaUploaded }) => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [expirationDuration, setExpirationDuration] = useState(300); // 5 mins default in seconds
  const [customMinutes, setCustomMinutes] = useState(15);
  const [isCustom, setIsCustom] = useState(false);
  const [allowSave, setAllowSave] = useState(true);
  const [allowDownload, setAllowDownload] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    if (selected.size > 10 * 1024 * 1024) {
      toast.error('File size cannot exceed 10MB');
      return;
    }

    setFile(selected);
    if (selected.type.startsWith('image/')) {
      const url = URL.createObjectURL(selected);
      setPreviewUrl(url);
    } else {
      setPreviewUrl('');
    }
  };

  const handleSend = async () => {
    if (!file) {
      toast.error('Please choose a file or image to send');
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('chatId', chatId);

      const effectiveDuration = isCustom
        ? Math.max(10, (parseInt(customMinutes, 10) || 5) * 60)
        : expirationDuration;

      formData.append('expirationDuration', effectiveDuration);
      formData.append('allowSave', allowSave);
      formData.append('allowDownload', allowDownload);

      const res = await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Media uploaded and secured');
      onMediaUploaded(res.data.media);
      handleClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload media');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setIsCustom(false);
    onClose();
  };

  return (
    <div className="modal modal-open z-50 backdrop-blur-sm">
      <div className="modal-box max-w-md bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6">
        <button
          onClick={handleClose}
          className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4"
        >
          <FiX className="w-5 h-5" />
        </button>

        <h3 className="font-extrabold text-lg text-base-content mb-1">
          Temporary Media Sharing
        </h3>
        <p className="text-xs text-base-content/60 mb-4">
          Control how long this media remains accessible and whether recipients can save or download it.
        </p>

        {/* File Picker / Preview */}
        {!file ? (
          <label className="border-2 border-dashed border-base-300 hover:border-primary rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-base-200/50 mb-4">
            <FiUploadCloud className="w-10 h-10 text-primary mb-2 animate-bounce" />
            <span className="text-sm font-bold text-base-content">
              Click to select an image or document
            </span>
            <span className="text-xs text-base-content/50 mt-1">
              Supports JPG, PNG, WEBP, GIF, PDF (Max 10MB)
            </span>
            <input
              type="file"
              className="hidden"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
            />
          </label>
        ) : (
          <div className="relative rounded-2xl overflow-hidden border border-base-300 bg-base-200/70 p-3 mb-4">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="max-h-48 w-full object-contain rounded-xl bg-black/20"
              />
            ) : (
              <div className="py-6 text-center">
                <p className="font-bold text-sm text-base-content">{file.name}</p>
                <p className="text-xs text-base-content/60">{formatFileSize(file.size)}</p>
              </div>
            )}
            <button
              onClick={() => {
                setFile(null);
                setPreviewUrl('');
              }}
              className="btn btn-xs btn-circle btn-error absolute top-2 right-2"
              title="Remove file"
            >
              <FiX className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Sender Controls Box */}
        <div className="space-y-4 bg-base-200/40 p-4 rounded-2xl border border-base-300 text-sm">
          {/* Expiration Duration */}
          <div>
            <label className="label-text font-bold flex items-center gap-1.5 text-xs text-base-content/80 mb-1.5">
              <FiClock className="text-primary" /> Media Expiration:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: '30s', val: 30 },
                { label: '1 min', val: 60 },
                { label: '5 min', val: 300 },
                { label: '10 min', val: 600 },
                { label: '20 min', val: 1200 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    setExpirationDuration(opt.val);
                    setIsCustom(false);
                  }}
                  className={`btn btn-xs rounded-lg ${
                    !isCustom && expirationDuration === opt.val
                      ? 'btn-primary font-bold'
                      : 'btn-ghost border border-base-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIsCustom(true)}
                className={`btn btn-xs rounded-lg ${
                  isCustom ? 'btn-primary font-bold' : 'btn-ghost border border-base-300'
                }`}
              >
                Custom
              </button>
            </div>

            {isCustom && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="1440"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  className="input input-sm input-bordered w-24 text-xs font-mono"
                />
                <span className="text-xs text-base-content/70">minutes</span>
              </div>
            )}
          </div>

          <div className="divider my-1"></div>

          {/* Permissions Switches */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiBookmark className="text-secondary w-4 h-4" />
              <div>
                <p className="font-bold text-xs text-base-content">Allow Recipient to Save</p>
                <p className="text-[10px] text-base-content/60">
                  Save reference in their Saved Media (does not extend timer)
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={allowSave}
              onChange={(e) => setAllowSave(e.target.checked)}
              className="toggle toggle-primary toggle-sm"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiDownload className="text-accent w-4 h-4" />
              <div>
                <p className="font-bold text-xs text-base-content">Allow Recipient to Download</p>
                <p className="text-[10px] text-base-content/60">
                  Allow downloading direct file to their device
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={allowDownload}
              onChange={(e) => setAllowDownload(e.target.checked)}
              className="toggle toggle-accent toggle-sm"
            />
          </div>
        </div>

        {/* Send Action */}
        <div className="mt-5">
          <button
            onClick={handleSend}
            disabled={!file || isUploading}
            className="btn btn-primary w-full rounded-2xl shadow-md flex items-center justify-center gap-2"
          >
            {isUploading ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                Encrypting & Uploading...
              </>
            ) : (
              <>
                <FiCheck className="w-4 h-4" />
                Send Temporary Media
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaUploadModal;
