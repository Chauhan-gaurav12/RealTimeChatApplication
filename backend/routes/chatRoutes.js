import express from 'express';
import {
  createChat,
  getUserChats,
  getChatDetails,
  endChat,
  deleteChat,
  generateNewInvitation,
} from '../controllers/chatController.js';
import { protect, identifyUserOrGuest } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createChat);
router.get('/', protect, getUserChats);
router.get('/:chatId', identifyUserOrGuest, getChatDetails);
router.post('/:chatId/end', protect, endChat);
router.delete('/:chatId', protect, deleteChat);
router.post('/:chatId/invitation', protect, generateNewInvitation);

export default router;
