import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Chat } from '../models/Chat.js';

/**
 * Protect routes - requires valid JWT authentication for registered users
 */
export const protect = async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, please log in to access this resource',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists',
      });
    }
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token',
    });
  }
};

/**
 * Flexible auth that supports registered user OR guest participant session
 */
export const identifyUserOrGuest = async (req, res, next) => {
  let token;
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
        req.actorId = user._id.toString();
        req.actorName = user.name;
        req.actorAvatar = user.profileImage || '';
        req.isGuest = false;
        return next();
      }
    } catch {
      // Fall through to guest check
    }
  }

  // Check guest headers/cookies
  const guestId = req.headers['x-guest-id'] || req.cookies?.guestId;
  const guestName = req.headers['x-guest-name'] || req.cookies?.guestName || 'Guest';
  const guestAvatar = req.headers['x-guest-avatar'] || req.cookies?.guestAvatar || '';

  if (guestId) {
    req.actorId = guestId;
    req.actorName = decodeURIComponent(guestName);
    req.actorAvatar = guestAvatar;
    req.isGuest = true;
    return next();
  }

  // No auth provided
  req.actorId = null;
  next();
};

/**
 * Verify actor is a participant in the requested chat
 */
export const verifyChatParticipant = async (req, res, next) => {
  const chatId = req.params.chatId || req.body.chatId;
  if (!chatId) {
    return res.status(400).json({ success: false, message: 'Chat ID required' });
  }

  const chat = await Chat.findOne({ chatId });
  if (!chat) {
    return res.status(404).json({ success: false, message: 'Chat room not found' });
  }

  // Check expiration
  if (chat.isExpired || (chat.expiresAt && new Date() >= new Date(chat.expiresAt))) {
    chat.isExpired = true;
    chat.isActive = false;
    await chat.save();
    return res.status(410).json({
      success: false,
      isExpired: true,
      message: 'This private chat has expired',
    });
  }

  // Check participant presence
  const actorId = req.actorId || (req.user ? req.user._id.toString() : null);
  if (!actorId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const isOwner = chat.ownerId.toString() === actorId;
  const isParticipant = chat.participants.some((p) => {
    if (p.user && p.user.toString() === actorId) return true;
    if (p.guestInfo && p.guestInfo.guestId === actorId) return true;
    return false;
  });

  if (!isOwner && !isParticipant) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You are not an authorized participant of this chat.',
    });
  }

  req.chat = chat;
  next();
};
