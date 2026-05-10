import express from 'express';
import { all, get, run } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

function mapFeedback(row) {
  return {
    id: row.id,
    userId: row.user_id,
    cvUsefulness: row.cv_usefulness,
    recommendationAccuracy: row.recommendation_accuracy,
    coverLetterUsefulness: row.cover_letter_usefulness,
    overallExperience: row.overall_experience,
    comments: row.comments || '',
    createdAt: row.created_at
  };
}

function rating(value) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 5 ? number : null;
}

router.post('/', authenticate, async (req, res, next) => {
  try {
    const cvUsefulness = rating(req.body.cvUsefulness);
    const recommendationAccuracy = rating(req.body.recommendationAccuracy);
    const coverLetterUsefulness = rating(req.body.coverLetterUsefulness);
    const overallExperience = rating(req.body.overallExperience);

    if (!cvUsefulness || !recommendationAccuracy || !coverLetterUsefulness || !overallExperience) {
      return res.status(400).json({ message: 'All ratings must be between 1 and 5.' });
    }

    const result = await run(
      `INSERT INTO feedback (
        user_id, cv_usefulness, recommendation_accuracy, cover_letter_usefulness, overall_experience, comments
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        cvUsefulness,
        recommendationAccuracy,
        coverLetterUsefulness,
        overallExperience,
        req.body.comments || ''
      ]
    );
    const row = await get('SELECT * FROM feedback WHERE id = ?', [result.id]);
    res.status(201).json({ feedback: mapFeedback(row) });
  } catch (error) {
    next(error);
  }
});

router.get('/my', authenticate, async (req, res, next) => {
  try {
    const rows = await all('SELECT * FROM feedback WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json({ feedback: rows.map(mapFeedback) });
  } catch (error) {
    next(error);
  }
});

export default router;
