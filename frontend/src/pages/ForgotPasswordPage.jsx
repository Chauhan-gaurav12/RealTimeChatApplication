import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiArrowLeft, FiCheck } from 'react-icons/fi';
import api from '../services/api.js';
import toast from 'react-hot-toast';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resetTokenPreview, setResetTokenPreview] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      setIsLoading(true);
      const res = await api.post('/auth/forgot-password', { email });
      toast.success(res.data.message);
      if (res.data.resetToken) {
        setResetTokenPreview(res.data.resetToken);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6 sm:p-8">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-base-content/60 hover:text-primary mb-4">
          <FiArrowLeft className="w-3.5 h-3.5" /> Back to Login
        </Link>

        <h2 className="text-2xl font-black text-base-content mb-1">Forgot Password</h2>
        <p className="text-xs text-base-content/60 mb-6">
          Enter your registered email address to receive a secure password reset link.
        </p>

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
                className="input input-bordered w-full pl-10 rounded-xl text-sm bg-base-200/50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full rounded-xl shadow-md"
          >
            {isLoading ? <span className="loading loading-spinner loading-sm"></span> : 'Send Reset Link'}
          </button>
        </form>

        {resetTokenPreview && (
          <div className="mt-6 p-4 rounded-2xl bg-base-200 border border-base-300 text-xs">
            <p className="font-bold text-success flex items-center gap-1 mb-1">
              <FiCheck className="w-4 h-4" /> Reset Token Generated (Dev Mode)
            </p>
            <p className="text-base-content/70 font-mono break-all mb-3">{resetTokenPreview}</p>
            <Link
              to={`/reset-password?token=${resetTokenPreview}`}
              className="btn btn-sm btn-secondary w-full rounded-xl"
            >
              Proceed to Reset Password
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
