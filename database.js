import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const databaseDir = path.join(__dirname, '../../database');
const databasePath = process.env.DATABASE_PATH || path.join(databaseDir, 'career_assistant.sqlite');

sqlite3.verbose();

let db;

export function getDb() {
  if (!db) {
    fs.mkdirSync(databaseDir, { recursive: true });
    db = new sqlite3.Database(databasePath);
    db.run('PRAGMA foreign_keys = ON');
  }
  return db;
}

export function closeDb() {
  return new Promise((resolve, reject) => {
    if (!db) return resolve();
    db.close((error) => {
      if (error) return reject(error);
      db = null;
      resolve();
    });
  });
}

export function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().run(sql, params, function handleRun(error) {
      if (error) return reject(error);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

export function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().get(sql, params, (error, row) => {
      if (error) return reject(error);
      resolve(row);
    });
  });
}

export function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().all(sql, params, (error, rows) => {
      if (error) return reject(error);
      resolve(rows);
    });
  });
}

export async function initDatabase() {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'graduate' CHECK (role IN ('graduate', 'admin')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS cvs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      file_name TEXT,
      original_text TEXT NOT NULL,
      score INTEGER NOT NULL,
      detected_skills TEXT NOT NULL,
      missing_skills TEXT NOT NULL,
      formatting_suggestions TEXT NOT NULL,
      ats_keywords TEXT NOT NULL,
      recommendations TEXT NOT NULL,
      strengths TEXT NOT NULL,
      weaknesses TEXT NOT NULL,
      missing_sections TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      required_skills TEXT NOT NULL,
      description TEXT NOT NULL,
      salary_range TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Technology',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      job_title TEXT NOT NULL,
      company TEXT NOT NULL,
      date_applied TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Saved', 'Applied', 'Interview', 'Rejected', 'Offer')),
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS recommendations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      cv_id INTEGER,
      job_id INTEGER NOT NULL,
      match_percentage INTEGER NOT NULL,
      matched_skills TEXT NOT NULL,
      missing_skills TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (cv_id) REFERENCES cvs(id) ON DELETE SET NULL,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      cv_usefulness INTEGER NOT NULL CHECK (cv_usefulness BETWEEN 1 AND 5),
      recommendation_accuracy INTEGER NOT NULL CHECK (recommendation_accuracy BETWEEN 1 AND 5),
      cover_letter_usefulness INTEGER NOT NULL CHECK (cover_letter_usefulness BETWEEN 1 AND 5),
      overall_experience INTEGER NOT NULL CHECK (overall_experience BETWEEN 1 AND 5),
      comments TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
}

export function toJson(value) {
  return JSON.stringify(value ?? []);
}

export function fromJson(value, fallback = []) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}
