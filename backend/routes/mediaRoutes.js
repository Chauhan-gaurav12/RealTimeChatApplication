import express from 'express';
import {
  uploadMedia,
  viewMedia,
  downloadMedia,
  saveMediaToVault,
  getSavedMedia,
  deleteSavedMedia,
} from '../controllers/mediaController.js';
import  upload  from '../middleware/upload.js';
import { identifyUserOrGuest } from '../middleware/auth.js';

const router = express.Router();

router.post('/upload', identifyUserOrGuest, upload.single('file'), uploadMedia);

router.get('/:mediaId/view', identifyUserOrGuest, viewMedia);

router.get('/:mediaId/download', identifyUserOrGuest, downloadMedia);

router.post('/:mediaId/save', identifyUserOrGuest, saveMediaToVault);

router.get('/saved/all', identifyUserOrGuest, getSavedMedia);

router.delete('/saved/:savedMediaId', identifyUserOrGuest, deleteSavedMedia);

export default router;
