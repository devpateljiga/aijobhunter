import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { generateCoverLetter } from '../services/aiService.js';

const router = express.Router();

router.post('/generate', authenticate, (req, res) => {
  const coverLetter = generateCoverLetter(req.body);
  res.json({ coverLetter });
});

export default router;
