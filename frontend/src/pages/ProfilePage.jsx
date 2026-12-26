import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateUserProfile } from '../redux/slices/authSlice.js';
import { FiUser, FiMail, FiLock, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AVATAR_PRESETS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=Alice',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Bob',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Charlie',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Diana',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Eve',
];

export const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      const payload = {
        name: name.trim(),
        profileImage,
      };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      await dispatch(updateUserProfile(payload)).unwrap();
      toast.success('Profile updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err || 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-8">
      <div className="card bg-base-100 border border-base-300 shadow-xl rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-black text-base-content">User Profile</h1>
          <p className="text-xs text-base-content/60 mt-1">
            Update your account details and password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar display & presets */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary bg-base-200 flex items-center justify-center font-bold text-2xl text-primary shadow-md">
              {profileImage ? (
                <img src={profileImage} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user?.name?.charAt(0).toUpperCase() || 'U'
              )}
            </div>

            <div className="flex gap-2">
              {AVATAR_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setProfileImage(p)}
                  className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-transform ${
                    profileImage === p ? 'border-primary scale-110' : 'border-base-300 opacity-60'
                  }`}
                >
                  <img src={p} alt={`Avatar option ${idx + 1}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label text-xs font-bold text-base-content/70">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input input-bordered w-full rounded-xl text-sm bg-base-200/50"
            />
          </div>

          <div>
            <label className="label text-xs font-bold text-base-content/70">Email (Read Only)</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="input input-bordered w-full rounded-xl text-sm bg-base-300/40 text-base-content/60 cursor-not-allowed"
            />
          </div>

          <div className="divider my-2">Change Password</div>

          <div>
            <label className="label text-xs font-bold text-base-content/70">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Leave blank to keep unchanged"
              className="input input-bordered w-full rounded-xl text-sm bg-base-200/50"
            />
          </div>

          <div>
            <label className="label text-xs font-bold text-base-content/70">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="input input-bordered w-full rounded-xl text-sm bg-base-200/50"
            />
          </div>

          <button
            type="submit"
            disabled={isUpdating}
            className="btn btn-primary w-full rounded-xl shadow-md mt-4"
          >
            {isUpdating ? <span className="loading loading-spinner loading-sm"></span> : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
