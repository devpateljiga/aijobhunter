import express from 'express';
import { all, get, run } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const statuses = ['Saved', 'Applied', 'Interview', 'Rejected', 'Offer'];

function mapApplication(row) {
  return {
    id: row.id,
    userId: row.user_id,
    jobTitle: row.job_title,
    company: row.company,
    dateApplied: row.date_applied,
    status: row.status,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

router.get('/', authenticate, async (req, res, next) => {
  try {
    const rows = await all('SELECT * FROM applications WHERE user_id = ? ORDER BY date_applied DESC, id DESC', [req.user.id]);
    res.json({ applications: rows.map(mapApplication) });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const { jobTitle, company, dateApplied, status = 'Saved', notes = '' } = req.body;

    if (!jobTitle || !company || !dateApplied) {
      return res.status(400).json({ message: 'Job title, company, and date applied are required.' });
    }

    if (!statuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status.' });
    }

    const result = await run(
      `INSERT INTO applications (user_id, job_title, company, date_applied, status, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, jobTitle, company, dateApplied, status, notes]
    );
    const row = await get('SELECT * FROM applications WHERE id = ?', [result.id]);
    res.status(201).json({ application: mapApplication(row) });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const existing = await get('SELECT * FROM applications WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!existing) return res.status(404).json({ message: 'Application not found.' });

    const payload = {
      jobTitle: req.body.jobTitle ?? existing.job_title,
      company: req.body.company ?? existing.company,
      dateApplied: req.body.dateApplied ?? existing.date_applied,
      status: req.body.status ?? existing.status,
      notes: req.body.notes ?? existing.notes
    };

    if (!statuses.includes(payload.status)) {
      return res.status(400).json({ message: 'Invalid application status.' });
    }

    await run(
      `UPDATE applications
       SET job_title = ?, company = ?, date_applied = ?, status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [payload.jobTitle, payload.company, payload.dateApplied, payload.status, payload.notes, req.params.id, req.user.id]
    );
    const row = await get('SELECT * FROM applications WHERE id = ?', [req.params.id]);
    res.json({ application: mapApplication(row) });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const result = await run('DELETE FROM applications WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!result.changes) return res.status(404).json({ message: 'Application not found.' });
    res.json({ message: 'Application deleted.' });
  } catch (error) {
    next(error);
  }
});

export default router;
