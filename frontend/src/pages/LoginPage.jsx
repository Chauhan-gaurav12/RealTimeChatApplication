import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../redux/slices/authSlice.js';
import { FiMail, FiLock, FiArrowRight, FiUser } from 'react-icons/fi';
import { RiShieldFlashLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, error } = useSelector((state) => state.auth);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    try {
      await dispatch(loginUser({ email, password })).unwrap();
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err || 'Login failed');
    }
  };

  const handleFillDemo = (name, demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    toast(`Filled ${name} credentials`, { icon: '🔑' });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white mx-auto shadow-md shadow-primary/20 mb-3">
            <RiShieldFlashLine className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-base-content">Sign In to smokerX private chat</h2>
          <p className="text-xs text-base-content/60 mt-1">
            Access your private rooms, shared links, and saved media
          </p>
        </div>

        {error && (
          <div className="alert alert-error text-xs py-2 px-3 mb-4 rounded-xl">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label text-xs font-bold text-base-content/70">Email Address</label>
            <div className="relative">
              <FiMail className="w-4 h-4 absolute left-3.5 top-3.5 text-base-content/50" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input input-bordered w-full pl-10 rounded-xl text-sm bg-base-200/50 focus:bg-base-100"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center">
              <label className="label text-xs font-bold text-base-content/70">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs text-primary hover:underline font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <FiLock className="w-4 h-4 absolute left-3.5 top-3.5 text-base-content/50" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input input-bordered w-full pl-10 rounded-xl text-sm bg-base-200/50 focus:bg-base-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full rounded-xl shadow-md mt-2 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              <>
                Sign In
                <FiArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Accounts for effortless dual-user testing */}
        <div className="mt-6 pt-5 border-t border-base-300">
          <p className="text-[11px] text-center font-bold uppercase tracking-wider text-base-content/50 mb-2.5">
            Quick 1-Click Testing Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleFillDemo('User A (Alice)', 'alice@smokerx.com', 'password123')}
              className="btn btn-outline btn-xs rounded-lg gap-1 text-[11px]"
            >
              <FiUser className="w-3 h-3" /> User A (Alice)
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('User B (Bob)', 'bob@smokerx.com', 'password123')}
              className="btn btn-outline btn-xs rounded-lg gap-1 text-[11px]"
            >
              <FiUser className="w-3 h-3" /> User B (Bob)
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-base-content/70 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary font-bold hover:underline">
            Sign up now
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
