import express from 'express';
import multer from 'multer';
import { all, fromJson, get, run, toJson } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { analyseCv } from '../services/aiService.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

export function mapCv(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    fileName: row.file_name,
    originalText: row.original_text,
    score: row.score,
    detectedSkills: fromJson(row.detected_skills),
    missingSkills: fromJson(row.missing_skills),
    formattingSuggestions: fromJson(row.formatting_suggestions),
    atsKeywords: fromJson(row.ats_keywords),
    recommendations: fromJson(row.recommendations),
    strengths: fromJson(row.strengths),
    weaknesses: fromJson(row.weaknesses),
    missingSections: fromJson(row.missing_sections),
    createdAt: row.created_at
  };
}

router.post('/analyse', authenticate, upload.single('cvFile'), async (req, res, next) => {
  try {
    const textFromTxtFile = req.file?.mimetype?.includes('text')
      ? req.file.buffer.toString('utf8')
      : '';
    const cvText = (req.body.cvText || textFromTxtFile || '').trim();
    const fileName = req.file?.originalname || req.body.fileName || 'manual-cv-text';

    if (!cvText) {
      return res.status(400).json({
        message: 'Please paste CV text. PDF/DOCX files are recorded, but this prototype analyses pasted text or TXT content.'
      });
    }

    const analysis = analyseCv(cvText, fileName);
    const result = await run(
      `INSERT INTO cvs (
        user_id, file_name, original_text, score, detected_skills, missing_skills,
        formatting_suggestions, ats_keywords, recommendations, strengths, weaknesses, missing_sections
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        fileName,
        cvText,
        analysis.score,
        toJson(analysis.detectedSkills),
        toJson(analysis.missingSkills),
        toJson(analysis.formattingSuggestions),
        toJson(analysis.atsKeywords),
        toJson(analysis.recommendations),
        toJson(analysis.strengths),
        toJson(analysis.weaknesses),
        toJson(analysis.missingSections)
      ]
    );

    const row = await get('SELECT * FROM cvs WHERE id = ?', [result.id]);
    res.status(201).json({ cv: mapCv(row), analysis });
  } catch (error) {
    next(error);
  }
});

router.get('/history', authenticate, async (req, res, next) => {
  try {
    const rows = await all('SELECT * FROM cvs WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json({ cvs: rows.map(mapCv) });
  } catch (error) {
    next(error);
  }
});

router.get('/latest', authenticate, async (req, res, next) => {
  try {
    const row = await get('SELECT * FROM cvs WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [req.user.id]);
    res.json({ cv: mapCv(row) });
  } catch (error) {
    next(error);
  }
});

export default router;
