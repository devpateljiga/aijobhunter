import express from 'express';
import { all, fromJson, get, run, toJson } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { matchJobToSkills } from '../services/aiService.js';
import { mapJob } from './jobs.js';
import { mapCv } from './cv.js';

const router = express.Router();

function mapRecommendation(row) {
  return {
    id: row.id,
    userId: row.user_id,
    cvId: row.cv_id,
    jobId: row.job_id,
    matchPercentage: row.match_percentage,
    matchedSkills: fromJson(row.matched_skills),
    missingSkills: fromJson(row.missing_skills),
    reason: row.reason,
    createdAt: row.created_at,
    job: {
      id: row.job_id,
      title: row.title,
      company: row.company,
      location: row.location,
      requiredSkills: fromJson(row.required_skills),
      description: row.description,
      salaryRange: row.salary_range,
      category: row.category
    }
  };
}

router.post('/generate', authenticate, async (req, res, next) => {
  try {
    const cv = req.body.cvId
      ? await get('SELECT * FROM cvs WHERE id = ? AND user_id = ?', [req.body.cvId, req.user.id])
      : await get('SELECT * FROM cvs WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [req.user.id]);

    if (!cv) {
      return res.status(400).json({ message: 'Analyse a CV before generating job recommendations.' });
    }

    const detectedSkills = fromJson(cv.detected_skills);
    const jobRows = await all('SELECT * FROM jobs ORDER BY created_at DESC, id DESC');
    const recommendations = [];

    await run('DELETE FROM recommendations WHERE user_id = ?', [req.user.id]);

    for (const jobRow of jobRows) {
      const job = mapJob(jobRow);
      const match = matchJobToSkills(job, detectedSkills);
      const result = await run(
        `INSERT INTO recommendations (user_id, cv_id, job_id, match_percentage, matched_skills, missing_skills, reason)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          cv.id,
          job.id,
          match.matchPercentage,
          toJson(match.matchedSkills),
          toJson(match.missingSkills),
          match.reason
        ]
      );
      recommendations.push({
        id: result.id,
        userId: req.user.id,
        cvId: cv.id,
        jobId: job.id,
        ...match,
        job
      });
    }

    recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);
    res.status(201).json({ cv: mapCv(cv), recommendations });
  } catch (error) {
    next(error);
  }
});

router.get('/latest', authenticate, async (req, res, next) => {
  try {
    const rows = await all(
      `SELECT r.*, j.title, j.company, j.location, j.required_skills, j.description, j.salary_range, j.category
       FROM recommendations r
       JOIN jobs j ON j.id = r.job_id
       WHERE r.user_id = ?
       ORDER BY r.match_percentage DESC, r.created_at DESC`,
      [req.user.id]
    );
    res.json({ recommendations: rows.map(mapRecommendation) });
  } catch (error) {
    next(error);
  }
});

export default router;
