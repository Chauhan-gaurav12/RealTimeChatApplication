import React from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiPlusCircle, FiHome } from 'react-icons/fi';

export const ExpiredChatPage = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-100 border border-base-300 shadow-2xl rounded-3xl p-6 sm:p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-error/10 text-error flex items-center justify-center mx-auto">
          <FiClock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-base-content">This Chat Has Expired</h2>
        <p className="text-xs sm:text-sm text-base-content/70 leading-relaxed">
          The time limit configured by the chat creator has elapsed. In accordance with the privacy policy,
          all real-time connections have closed, and temporary media files have been securely unlinked from the server.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-4">
          <Link to="/create-chat" className="btn btn-primary btn-sm rounded-xl w-full sm:w-auto gap-2">
            <FiPlusCircle /> Create New Chat
          </Link>
          <Link to="/dashboard" className="btn btn-outline btn-sm rounded-xl w-full sm:w-auto gap-2">
            <FiHome /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ExpiredChatPage;
