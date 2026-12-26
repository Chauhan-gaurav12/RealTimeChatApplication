import React from 'react';
import { RiShieldFlashLine, RiLockPasswordLine, RiTimerFlashLine } from 'react-icons/ri';

export const Footer = () => {
  return (
    <footer className="footer footer-center p-8 bg-base-200/50 text-base-content border-t border-base-300">
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-2 font-bold text-lg">
          <RiShieldFlashLine className="w-6 h-6 text-primary" />
          <span>smokerX private chat</span>
        </div>
        <div className="flex flex-wrap justify-center gap-6 text-xs text-base-content/70">
          <span className="flex items-center gap-1.5">
            <RiLockPasswordLine className="text-secondary" />
            End-to-End Link Authorization
          </span>
          <span className="flex items-center gap-1.5">
            <RiTimerFlashLine className="text-accent" />
            Self-Destructing Rooms & Ephemeral Media
          </span>
          <span>Zero Server Footprint After Expiration</span>
        </div>
        <p className="text-xs text-base-content/50 mt-1">
          Designed for private, instant, link-based conversations. Running on{' '}
          <span className="text-primary font-mono">
            {import.meta.env.VITE_PRODUCTION_DOMAIN || 'https://SmokerX.com'}
          </span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
