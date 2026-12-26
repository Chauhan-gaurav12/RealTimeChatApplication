import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiLock,
  FiLink,
  FiClock,
  FiEyeOff,
  FiShield,
  FiArrowRight,
  FiUsers,
  FiDownloadCloud,
} from 'react-icons/fi';
import { RiShieldFlashLine, RiQrCodeLine } from 'react-icons/ri';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [joinTokenInput, setJoinTokenInput] = useState('');

  const handleJoinByToken = (e) => {
    e.preventDefault();
    const token = joinTokenInput.trim().replace(/^.*\/join\//, '');
    if (token) {
      navigate(`/join/${token}`);
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative px-4 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center max-w-5xl mx-auto flex-1 flex flex-col justify-center">
        {/* Glowing badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-semibold mb-6 mx-auto shadow-sm">
          <RiShieldFlashLine className="w-4 h-4" />
          <span>Zero-Footprint Private Communication</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-base-content leading-tight">
          Private Real-Time Chat via{' '}
          <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Secure Shareable Links
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-xl text-base-content/70 max-w-2xl mx-auto leading-relaxed">
          No usernames. No email searches. Create a private chat, get a unique invitation link,
          and share it. Choose permanent discussions or self-destructing rooms with sender-controlled temporary media.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to={isAuthenticated ? '/create-chat' : '/register'}
            className="btn btn-primary btn-lg rounded-2xl shadow-xl shadow-primary/25 gap-2 w-full sm:w-auto px-8"
          >
            Create Private Chat
            <FiArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="btn btn-outline btn-lg rounded-2xl w-full sm:w-auto px-8"
          >
            {isAuthenticated ? 'Open Dashboard' : 'Sign In'}
          </Link>
        </div>

        {/* Quick Join By Link / Token input */}
        <div className="mt-10 max-w-md mx-auto w-full">
          <form
            onSubmit={handleJoinByToken}
            className="flex items-center gap-2 bg-base-200/90 p-2 rounded-2xl border border-base-300 shadow-sm"
          >
            <FiLink className="w-5 h-5 text-primary ml-2 flex-shrink-0" />
            <input
              type="text"
              value={joinTokenInput}
              onChange={(e) => setJoinTokenInput(e.target.value)}
              placeholder="Paste invitation link or token..."
              className="bg-transparent text-xs sm:text-sm text-base-content focus:outline-none flex-1 font-mono"
            />
            <button type="submit" className="btn btn-primary btn-sm rounded-xl">
              Join
            </button>
          </form>
          <p className="text-[11px] text-base-content/50 mt-2 font-mono">
            Example: https://SmokerX.com/join/Ab7Kx92Lm
          </p>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="bg-base-200/40 border-t border-base-300 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-black text-base-content">
              Built with Total Sender Control
            </h2>
            <p className="text-sm text-base-content/70 mt-2">
              Every participant, timer, and file is enforced strictly on the server.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="card bg-base-100 border border-base-300 shadow-md p-6 rounded-3xl hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold mb-4">
                <FiLink className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg text-base-content mb-2">
                Unique Shareable Links
              </h3>
              <p className="text-sm text-base-content/70 leading-relaxed">
                Send a secure, non-guessable invitation link. Supports single-use one-time tokens or multi-participant links for 2 or more people.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="card bg-base-100 border border-base-300 shadow-md p-6 rounded-3xl hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center font-bold mb-4">
                <FiClock className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg text-base-content mb-2">
                Self-Destructing Chats
              </h3>
              <p className="text-sm text-base-content/70 leading-relaxed">
                Choose 10m, 30m, 1h, or custom durations. When the countdown hits zero, rooms are closed, and messages and files are permanently purged.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="card bg-base-100 border border-base-300 shadow-md p-6 rounded-3xl hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center font-bold mb-4">
                <FiEyeOff className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg text-base-content mb-2">
                Ephemeral Media Sharing
              </h3>
              <p className="text-sm text-base-content/70 leading-relaxed">
                Set media to expire in 30s or 5m. Saving media never extends the timer, and download access is locked unless explicitly granted by the sender.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="card bg-base-100 border border-base-300 shadow-md p-6 rounded-3xl hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-warning/10 text-warning flex items-center justify-center font-bold mb-4">
                <FiUsers className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg text-base-content mb-2">
                Live Participant Details
              </h3>
              <p className="text-sm text-base-content/70 leading-relaxed">
                View real-time roster details of everyone in the room: who joined, online status indicators, and host privileges.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="card bg-base-100 border border-base-300 shadow-md p-6 rounded-3xl hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-success/10 text-success flex items-center justify-center font-bold mb-4">
                <RiQrCodeLine className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg text-base-content mb-2">
                Dynamic QR Code Joining
              </h3>
              <p className="text-sm text-base-content/70 leading-relaxed">
                Generate clean QR codes containing the complete production link. Scan with any phone camera to step right into the conversation.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="card bg-base-100 border border-base-300 shadow-md p-6 rounded-3xl hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-error/10 text-error flex items-center justify-center font-bold mb-4">
                <FiShield className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-lg text-base-content mb-2">
                Zero Token Guessing
              </h3>
              <p className="text-sm text-base-content/70 leading-relaxed">
                High-entropy base62 tokens with strict rate-limiting. MongoDB IDs are never exposed in URLs or client-side responses.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
