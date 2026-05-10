import express from 'express';
import { all, fromJson, get, run, toJson } from '../config/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

export function mapJob(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    requiredSkills: fromJson(row.required_skills),
    description: row.description,
    salaryRange: row.salary_range,
    category: row.category,
    createdAt: row.created_at
  };
}

router.get('/', async (_req, res, next) => {
  try {
    const rows = await all('SELECT * FROM jobs ORDER BY created_at DESC, id DESC');
    res.json({ jobs: rows.map(mapJob) });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const row = await get('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ message: 'Job not found.' });
    res.json({ job: mapJob(row) });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { title, company, location, requiredSkills, description, salaryRange, category = 'Technology' } = req.body;

    if (!title || !company || !location || !description || !salaryRange) {
      return res.status(400).json({ message: 'Title, company, location, description, and salary range are required.' });
    }

    const skills = Array.isArray(requiredSkills)
      ? requiredSkills
      : String(requiredSkills || '').split(',').map((skill) => skill.trim()).filter(Boolean);

    const result = await run(
      `INSERT INTO jobs (title, company, location, required_skills, description, salary_range, category)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, company, location, toJson(skills), description, salaryRange, category]
    );
    const row = await get('SELECT * FROM jobs WHERE id = ?', [result.id]);
    res.status(201).json({ job: mapJob(row) });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const existing = await get('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ message: 'Job not found.' });

    const payload = { ...mapJob(existing), ...req.body };
    const skills = Array.isArray(payload.requiredSkills)
      ? payload.requiredSkills
      : String(payload.requiredSkills || '').split(',').map((skill) => skill.trim()).filter(Boolean);

    await run(
      `UPDATE jobs
       SET title = ?, company = ?, location = ?, required_skills = ?, description = ?, salary_range = ?, category = ?
       WHERE id = ?`,
      [
        payload.title,
        payload.company,
        payload.location,
        toJson(skills),
        payload.description,
        payload.salaryRange,
        payload.category,
        req.params.id
      ]
    );
    const row = await get('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
    res.json({ job: mapJob(row) });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const result = await run('DELETE FROM jobs WHERE id = ?', [req.params.id]);
    if (!result.changes) return res.status(404).json({ message: 'Job not found.' });
    res.json({ message: 'Job deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
