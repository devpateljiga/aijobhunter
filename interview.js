import express from 'express';
import { fromJson, get } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { generateInterviewGuide } from '../services/aiService.js';
import { mapJob } from './jobs.js';

const router = express.Router();

router.get('/:jobId', authenticate, async (req, res, next) => {
  try {
    const row = await get('SELECT * FROM jobs WHERE id = ?', [req.params.jobId]);
    if (!row) return res.status(404).json({ message: 'Job not found.' });

    const job = mapJob(row);
    const guide = generateInterviewGuide({ ...job, requiredSkills: fromJson(row.required_skills) });
    res.json({ job, guide });
  } catch (error) {
    next(error);
  }
});

export default router;
