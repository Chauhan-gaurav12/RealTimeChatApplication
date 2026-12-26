import React from 'react';
import { Link } from 'react-router-dom';
import { FiAlertCircle, FiHome } from 'react-icons/fi';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6 sm:p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-warning/15 text-warning flex items-center justify-center mx-auto">
          <FiAlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-black text-base-content">404</h2>
        <p className="text-sm text-base-content/70">
          The requested page or conversation link does not exist.
        </p>
        <Link to="/" className="btn btn-primary btn-sm rounded-xl gap-2 mt-2">
          <FiHome /> Return Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
