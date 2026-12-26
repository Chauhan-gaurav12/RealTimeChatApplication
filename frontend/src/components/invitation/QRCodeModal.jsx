import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { FiX, FiDownload, FiCopy } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const QRCodeModal = ({ isOpen, onClose, joinUrl, chatName }) => {
  const qrRef = useRef(null);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(joinUrl);
    toast.success('Invitation link copied to clipboard!');
  };

  const handleDownload = () => {
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width + 40;
      canvas.height = img.height + 40;
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 20, 20);
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `smokerX_Invite_${chatName || 'Chat'}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
        toast.success('QR Code image downloaded!');
      }
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="modal modal-open z-50 backdrop-blur-sm">
      <div className="modal-box max-w-sm text-center relative border border-base-300 shadow-2xl bg-base-100 rounded-3xl p-6">
        <button
          onClick={onClose}
          className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4"
        >
          <FiX className="w-5 h-5" />
        </button>

        <h3 className="font-extrabold text-lg text-base-content mb-1">
          Scan to Join Chat
        </h3>
        <p className="text-xs text-base-content/60 mb-5">
          Scan with any mobile camera or QR reader to enter "{chatName || 'Private Room'}"
        </p>

        <div className="flex justify-center my-4 p-4 bg-white rounded-2xl shadow-inner inline-block mx-auto border border-base-200">
          <QRCodeSVG
            id="qr-code-svg"
            value={joinUrl}
            size={200}
            level="H"
            includeMargin={true}
          />
        </div>

        <div className="bg-base-200/70 p-2.5 rounded-xl text-xs font-mono text-base-content/80 break-all mb-5 border border-base-300">
          {joinUrl}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleCopy}
            className="btn btn-outline btn-sm gap-2 rounded-xl"
          >
            <FiCopy className="w-4 h-4" />
            Copy
          </button>
          <button
            onClick={handleDownload}
            className="btn btn-primary btn-sm gap-2 rounded-xl"
          >
            <FiDownload className="w-4 h-4" />
            Download
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRCodeModal;
