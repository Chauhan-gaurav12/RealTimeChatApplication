import express from 'express';
import {
  getChatMessages,
  sendMessage,
  editMessage,
  deleteMessage,
  reactToMessage,
} from '../controllers/messageController.js';
import { identifyUserOrGuest, verifyChatParticipant } from '../middleware/auth.js';

const router = express.Router();

router.get('/:chatId', identifyUserOrGuest, verifyChatParticipant, getChatMessages);
router.post('/', identifyUserOrGuest, verifyChatParticipant, sendMessage);
router.patch('/:messageId', identifyUserOrGuest, editMessage);
router.delete('/:messageId', identifyUserOrGuest, deleteMessage);
router.post('/:messageId/reaction', identifyUserOrGuest, reactToMessage);

export default router;
