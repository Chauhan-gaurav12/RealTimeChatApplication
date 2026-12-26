import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../../redux/slices/authSlice.js';
import ThemeToggle from './ThemeToggle.jsx';
import ConnectionStatus from './ConnectionStatus.jsx';
import { FiMessageSquare, FiPlusCircle, FiBookmark, FiUser, FiLogOut, FiSettings } from 'react-icons/fi';
import { RiShieldFlashLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

export const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch {
      toast.error('Logout failed');
    }
  };

  return (
    <header className="navbar bg-base-100/80 backdrop-blur-md border-b border-base-300 sticky top-0 z-50 px-4 lg:px-8">
      {/* Brand */}
      <div className="navbar-start gap-2">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-primary/20 transition-transform group-hover:scale-105">
            <RiShieldFlashLine className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              SmokerX
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-base-content/60 hidden sm:block">
              Private Chat
            </span>
          </div>
        </Link>
      </div>

      {/* Center Nav Links (Desktop) */}
      <div className="navbar-center hidden md:flex">
        {isAuthenticated && (
          <ul className="menu menu-horizontal px-1 gap-1 font-medium">
            <li>
              <Link to="/dashboard" className="flex items-center gap-2 rounded-lg hover:bg-base-200">
                <FiMessageSquare className="w-4 h-4 text-primary" />
                Dashboard
              </Link>
            </li>
            <li>
              <Link to="/create-chat" className="flex items-center gap-2 rounded-lg hover:bg-base-200">
                <FiPlusCircle className="w-4 h-4 text-secondary" />
                Create Chat
              </Link>
            </li>
            <li>
              <Link to="/saved-media" className="flex items-center gap-2 rounded-lg hover:bg-base-200">
                <FiBookmark className="w-4 h-4 text-accent" />
                Saved Media
              </Link>
            </li>
          </ul>
        )}
      </div>

      {/* Right Controls */}
      <div className="navbar-end gap-3">
        <ConnectionStatus />
        <ThemeToggle />

        {isAuthenticated ? (
          <div className="dropdown dropdown-end">
            <label tabIndex={0} className="btn btn-ghost btn-circle avatar placeholder cursor-pointer ring-2 ring-primary/30">
              <div className="w-9 rounded-full bg-primary text-primary-content flex items-center justify-center font-bold">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt={user.name} />
                ) : (
                  user?.name ? user.name.charAt(0).toUpperCase() : 'U'
                )}
              </div>
            </label>
            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow-2xl bg-base-200 rounded-2xl w-56 border border-base-300">
              <li className="menu-title px-4 py-2 border-b border-base-300/50">
                <p className="font-bold text-base-content text-sm truncate">{user?.name}</p>
                <p className="text-xs font-normal text-base-content/60 truncate">{user?.email}</p>
              </li>
              <li className="mt-1">
                <Link to="/dashboard" className="flex items-center gap-2 py-2">
                  <FiMessageSquare className="w-4 h-4" />
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/create-chat" className="flex items-center gap-2 py-2">
                  <FiPlusCircle className="w-4 h-4" />
                  Create Private Chat
                </Link>
              </li>
              <li>
                <Link to="/saved-media" className="flex items-center gap-2 py-2">
                  <FiBookmark className="w-4 h-4" />
                  Saved Media
                </Link>
              </li>
              <li>
                <Link to="/profile" className="flex items-center gap-2 py-2">
                  <FiUser className="w-4 h-4" />
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/settings" className="flex items-center gap-2 py-2">
                  <FiSettings className="w-4 h-4" />
                  Settings
                </Link>
              </li>
              <div className="divider my-1"></div>
              <li>
                <button onClick={handleLogout} className="flex items-center gap-2 text-error py-2 hover:bg-error/10">
                  <FiLogOut className="w-4 h-4" />
                  Logout
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn btn-ghost btn-sm">
              Log In
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm rounded-lg shadow-sm">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
