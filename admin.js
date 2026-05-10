import express from 'express';
import { all, get } from '../config/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { mapCv } from './cv.js';

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/users', async (_req, res, next) => {
  try {
    const users = await all(
      `SELECT id, name, email, role, created_at,
        (SELECT COUNT(*) FROM cvs WHERE cvs.user_id = users.id) AS cv_count,
        (SELECT COUNT(*) FROM applications WHERE applications.user_id = users.id) AS application_count
       FROM users
       ORDER BY created_at DESC`
    );
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

router.get('/cvs', async (_req, res, next) => {
  try {
    const rows = await all(
      `SELECT cvs.*, users.name AS user_name, users.email AS user_email
       FROM cvs
       JOIN users ON users.id = cvs.user_id
       ORDER BY cvs.created_at DESC`
    );
    res.json({
      cvs: rows.map((row) => ({
        ...mapCv(row),
        userName: row.user_name,
        userEmail: row.user_email
      }))
    });
  } catch (error) {
    next(error);
  }
});

router.get('/feedback', async (_req, res, next) => {
  try {
    const rows = await all(
      `SELECT feedback.*, users.name AS user_name, users.email AS user_email
       FROM feedback
       JOIN users ON users.id = feedback.user_id
       ORDER BY feedback.created_at DESC`
    );
    res.json({
      feedback: rows.map((row) => ({
        id: row.id,
        userName: row.user_name,
        userEmail: row.user_email,
        cvUsefulness: row.cv_usefulness,
        recommendationAccuracy: row.recommendation_accuracy,
        coverLetterUsefulness: row.cover_letter_usefulness,
        overallExperience: row.overall_experience,
        comments: row.comments,
        createdAt: row.created_at
      }))
    });
  } catch (error) {
    next(error);
  }
});

router.get('/metrics', async (_req, res, next) => {
  try {
    const userCount = await get('SELECT COUNT(*) AS value FROM users');
    const cvCount = await get('SELECT COUNT(*) AS value FROM cvs');
    const avgCvScore = await get('SELECT ROUND(AVG(score), 1) AS value FROM cvs');
    const avgJobMatch = await get('SELECT ROUND(AVG(match_percentage), 1) AS value FROM recommendations');
    const avgFeedback = await get(
      `SELECT ROUND(AVG((cv_usefulness + recommendation_accuracy + cover_letter_usefulness + overall_experience) / 4.0), 1) AS value
       FROM feedback`
    );
    const applicationCount = await get('SELECT COUNT(*) AS value FROM applications');

    res.json({
      metrics: {
        users: userCount.value || 0,
        cvAnalyses: cvCount.value || 0,
        averageCvScore: avgCvScore.value || 0,
        averageJobMatch: avgJobMatch.value || 0,
        averageFeedbackRating: avgFeedback.value || 0,
        applications: applicationCount.value || 0
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
