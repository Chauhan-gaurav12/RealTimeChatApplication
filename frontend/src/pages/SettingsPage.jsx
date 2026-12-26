import React, { useState } from 'react';
import { FiSettings, FiShield, FiVolume2, FiMoon, FiGlobe } from 'react-icons/fi';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import toast from 'react-hot-toast';

export const SettingsPage = () => {
  const [soundsEnabled, setSoundsEnabled] = useState(
    () => localStorage.getItem('smokerx_sounds') !== 'false'
  );

  const handleToggleSound = (e) => {
    const val = e.target.checked;
    setSoundsEnabled(val);
    localStorage.setItem('smokerx_sounds', val ? 'true' : 'false');
    toast.success(`Sound effects ${val ? 'enabled' : 'muted'}`);
  };

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-8 space-y-6">
      <div className="card bg-base-100 border border-base-300 shadow-xl rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-black text-base-content flex items-center gap-2">
            <FiSettings className="text-primary" /> Application Settings
          </h1>
          <p className="text-xs text-base-content/60 mt-1">
            Configure system preferences, notifications, and security protocols
          </p>
        </div>

        <div className="space-y-4">
          {/* Sounds */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-base-200/50 border border-base-300">
            <div className="flex items-center gap-3">
              <FiVolume2 className="text-secondary w-5 h-5" />
              <div>
                <p className="font-bold text-xs text-base-content">Audio Chimes</p>
                <p className="text-[11px] text-base-content/60">
                  Play subtle chimes for incoming messages and room expirations
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={soundsEnabled}
              onChange={handleToggleSound}
              className="toggle toggle-primary toggle-sm"
            />
          </div>

          {/* Theme Selector */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-base-200/50 border border-base-300">
            <div className="flex items-center gap-3">
              <FiMoon className="text-primary w-5 h-5" />
              <div>
                <p className="font-bold text-xs text-base-content">Appearance Theme</p>
                <p className="text-[11px] text-base-content/60">
                  Toggle Dark / Light interface styling
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>

          {/* Network & Production info */}
          <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300 space-y-2 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-base-content/70 flex items-center gap-2 mb-2">
              <FiGlobe className="text-accent" /> Network & Origin
            </h4>
            <div className="flex justify-between">
              <span className="text-base-content/60">Production Domain:</span>
              <span className="font-mono font-bold text-primary">
                {import.meta.env.VITE_PRODUCTION_DOMAIN || 'https://SmokerX.com'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/60">API Gateway:</span>
              <span className="font-mono text-base-content/80">
                {import.meta.env.VITE_API_URL || '/api'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/60">Encryption / Session:</span>
              <span className="text-success font-semibold">JWT HTTP-Only + WebSockets</span>
            </div>
          </div>

          {/* Data privacy policy */}
          <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300 space-y-2 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-base-content/70 flex items-center gap-2 mb-2">
              <FiShield className="text-success" /> Server Ephemeral Purge Guarantee
            </h4>
            <p className="text-base-content/70 leading-relaxed">
              When temporary chat rooms and temporary media reach their configured expiration timestamps,
              the server's automated worker unlinks the storage files and clears room references.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
