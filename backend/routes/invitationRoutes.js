import express from 'express';
import {
  verifyInvitation,
  joinChatWithToken,
} from '../controllers/invitationController.js';
import { revokeInvitation } from '../controllers/chatController.js';
import { protect, identifyUserOrGuest } from '../middleware/auth.js';
import { joinTokenLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/:token', joinTokenLimiter, verifyInvitation);
router.post('/:token/join', joinTokenLimiter, identifyUserOrGuest, joinChatWithToken);
router.delete('/:token/revoke', protect, revokeInvitation);

export default router;
