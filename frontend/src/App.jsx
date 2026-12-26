import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser } from './redux/slices/authSlice.js';

import Navbar from './components/common/Navbar.jsx';
import Footer from './components/common/Footer.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CreateChatPage from './pages/CreateChatPage.jsx';
import JoinChatPage from './pages/JoinChatPage.jsx';
import ChatRoomPage from './pages/ChatRoomPage.jsx';
import SavedMediaPage from './pages/SavedMediaPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import ExpiredChatPage from './pages/ExpiredChatPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export const App = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { token, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !isAuthenticated) {
      dispatch(fetchCurrentUser());
    }
  }, [token, isAuthenticated, dispatch]);

  // Hide footer on active chat room for max screen space
  const isChatRoom = location.pathname.startsWith('/chat/');

  return (
    <div className="flex flex-col min-h-screen bg-base-100 text-base-content font-sans">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/join/:token" element={<JoinChatPage />} />
          <Route path="/expired" element={<ExpiredChatPage />} />

          {/* Chat Room (Accessible to both registered users & guests with verified session) */}
          <Route path="/chat/:chatId" element={<ChatRoomPage />} />

          {/* Protected Dashboard & Settings */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-chat"
            element={
              <ProtectedRoute>
                <CreateChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved-media"
            element={
              <ProtectedRoute>
                <SavedMediaPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {!isChatRoom && <Footer />}
    </div>
  );
};

export default App;
