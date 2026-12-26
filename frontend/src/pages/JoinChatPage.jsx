import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setGuestSession } from '../redux/slices/authSlice.js';
import {
  FiLock,
  FiClock,
  FiUser,
  FiShield,
  FiAlertTriangle,
  FiArrowRight,
  FiCheckCircle,
  FiUsers,
} from 'react-icons/fi';
import { RiShieldFlashLine } from 'react-icons/ri';
import api from '../services/api.js';
import { formatRemainingTime } from '../utils/formatters.js';
import toast from 'react-hot-toast';

const GUEST_AVATARS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=Shadow',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Guest',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Falcon',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Tiger',
];

export const JoinChatPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [invitation, setInvitation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Guest inputs
  const [guestName, setGuestName] = useState('');
  const [guestAvatar, setGuestAvatar] = useState(GUEST_AVATARS[0]);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const res = await api.get(`/join/${token}`);
        setInvitation(res.data.invitation);
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid or expired invitation link');
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      checkToken();
    }
  }, [token]);

  const handleJoin = async (e) => {
    e.preventDefault();

    if (!isAuthenticated && !guestName.trim()) {
      toast.error('Please enter your display name to join');
      return;
    }

    try {
      setIsJoining(true);
      const res = await api.post(`/join/${token}/join`, {
        guestName: guestName.trim(),
        guestAvatar,
      });

      // If joined as guest, update auth session
      if (res.data.session?.isGuest) {
        dispatch(setGuestSession(res.data.session));
      }

      toast.success(res.data.message || 'Joined private chat!');
      navigate(`/chat/${res.data.chatId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join chat');
      setError(err.response?.data?.message);
    } finally {
      setIsJoining(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center space-y-3">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm text-base-content/60">Verifying secure invitation link...</p>
        </div>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
        <div className="card w-full max-w-md bg-base-100 border border-error/30 shadow-2xl rounded-3xl p-6 sm:p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-error/15 text-error flex items-center justify-center mx-auto">
            <FiAlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-base-content">Invitation Unavailable</h2>
          <p className="text-sm text-base-content/70">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="btn btn-primary btn-sm rounded-xl mt-4"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6 sm:p-8 space-y-5 animate-fade-in">
        {/* Header */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto shadow-sm mb-3">
            <RiShieldFlashLine className="w-7 h-7" />
          </div>
          <span className="badge badge-primary badge-outline text-xs font-semibold mb-2">
            Private Chat Invitation
          </span>
          <h2 className="text-2xl font-black text-base-content">
            {invitation.chatName}
          </h2>
          <p className="text-xs text-base-content/60 mt-1">
            Invited by <strong className="text-base-content/90">{invitation.inviterName}</strong>
          </p>
        </div>

        {/* Room Properties Box */}
        <div className="bg-base-200/60 p-4 rounded-2xl border border-base-300 text-xs space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="text-base-content/60 flex items-center gap-1.5">
              <FiClock className="text-primary" /> Room Type:
            </span>
            <span className="capitalize font-bold text-base-content">
              {invitation.chatType}
            </span>
          </div>

          {invitation.remainingSeconds !== null && (
            <div className="flex justify-between items-center text-warning font-semibold">
              <span className="flex items-center gap-1.5">
                <FiClock /> Remaining Time:
              </span>
              <span className="font-mono">
                {formatRemainingTime(invitation.remainingSeconds)}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-base-content/60 flex items-center gap-1.5">
              <FiUsers className="text-secondary" /> Capacity:
            </span>
            <span className="font-bold text-base-content">
              {invitation.currentParticipantsCount} /{' '}
              {invitation.maxParticipants ? invitation.maxParticipants : 'Unlimited'} in room
            </span>
          </div>

          {invitation.isOneTime && (
            <div className="text-[11px] text-warning flex items-center gap-1.5 pt-1 border-t border-base-300">
              <FiLock /> This is a one-time link and will become invalid once you join.
            </div>
          )}
        </div>

        {/* Guest or Logged in User Setup */}
        <form onSubmit={handleJoin} className="space-y-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-base-200/50 border border-base-300">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-content font-bold flex items-center justify-center overflow-hidden">
                {user.profileImage ? (
                  <img src={user.profileImage} alt={user.name} />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>
              <div>
                <p className="text-xs text-base-content/60">Joining as:</p>
                <p className="font-bold text-sm text-base-content">{user.name}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="label text-xs font-bold text-base-content/80 pb-1">
                  Pick a Guest Avatar
                </label>
                <div className="flex items-center justify-center gap-2">
                  {GUEST_AVATARS.map((avatar, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setGuestAvatar(avatar)}
                      className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all p-0.5 ${
                        guestAvatar === avatar
                          ? 'border-primary ring-2 ring-primary/40 scale-110'
                          : 'border-base-300 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={avatar} alt={`Avatar ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label text-xs font-bold text-base-content/80">
                  Your Display Name
                </label>
                <div className="relative">
                  <FiUser className="w-4 h-4 absolute left-3.5 top-3.5 text-base-content/50" />
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Bob, Alex, Sam"
                    className="input input-bordered w-full pl-10 rounded-xl text-sm bg-base-200/50 focus:bg-base-100"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isJoining}
            className="btn btn-primary w-full rounded-2xl shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
          >
            {isJoining ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                Joining Room...
              </>
            ) : (
              <>
                <FiCheckCircle className="w-4 h-4" />
                Join Private Chat
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinChatPage;
