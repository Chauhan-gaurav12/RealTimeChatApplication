import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../redux/slices/authSlice.js';
import { FiUser, FiMail, FiLock, FiArrowRight, FiCheck } from 'react-icons/fi';
import { RiShieldFlashLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const AVATAR_OPTIONS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=Alice',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Bob',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Charlie',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Diana',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Eve',
];

export const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error('All fields are required');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      await dispatch(
        registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
        })
      ).unwrap();
      toast.success('Account created successfully! Welcome to smokerX private chat.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white mx-auto shadow-md shadow-primary/20 mb-3">
            <RiShieldFlashLine className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-base-content">Create an Account</h2>
          <p className="text-xs text-base-content/60 mt-1">
            Start creating private self-destructing rooms in seconds
          </p>
        </div>

        {error && (
          <div className="alert alert-error text-xs py-2 px-3 mb-4 rounded-xl">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Avatar picker */}
          <div>
            <label className="label text-xs font-bold text-base-content/70 pb-1">
              Choose Profile Avatar
            </label>
            <div className="flex items-center justify-center gap-2 py-1">
              {AVATAR_OPTIONS.map((avatar, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`w-11 h-11 rounded-full overflow-hidden border-2 transition-all p-0.5 ${
                    selectedAvatar === avatar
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
            <label className="label text-xs font-bold text-base-content/70">Full Name</label>
            <div className="relative">
              <FiUser className="w-4 h-4 absolute left-3.5 top-3.5 text-base-content/50" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alice Walker"
                className="input input-bordered w-full pl-10 rounded-xl text-sm bg-base-200/50 focus:bg-base-100"
              />
            </div>
          </div>

          <div>
            <label className="label text-xs font-bold text-base-content/70">Email Address</label>
            <div className="relative">
              <FiMail className="w-4 h-4 absolute left-3.5 top-3.5 text-base-content/50" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alice@smokerx.com"
                className="input input-bordered w-full pl-10 rounded-xl text-sm bg-base-200/50 focus:bg-base-100"
              />
            </div>
          </div>

          <div>
            <label className="label text-xs font-bold text-base-content/70">Password</label>
            <div className="relative">
              <FiLock className="w-4 h-4 absolute left-3.5 top-3.5 text-base-content/50" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="input input-bordered w-full pl-10 rounded-xl text-sm bg-base-200/50 focus:bg-base-100"
              />
            </div>
          </div>

          <div>
            <label className="label text-xs font-bold text-base-content/70">Confirm Password</label>
            <div className="relative">
              <FiLock className="w-4 h-4 absolute left-3.5 top-3.5 text-base-content/50" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                className="input input-bordered w-full pl-10 rounded-xl text-sm bg-base-200/50 focus:bg-base-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full rounded-xl shadow-md mt-3 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              <>
                Create Account
                <FiArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-base-content/70 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-bold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
