import bcrypt from 'bcryptjs';
import { all, closeDb, fromJson, get, initDatabase, run, toJson } from './database.js';
import { seedJobs, seedUsers } from './seedData.js';
import { analyseCv, matchJobToSkills } from '../services/aiService.js';

const sampleCvText = `Profile
Computer Science graduate interested in software development and data-driven web applications.

Skills
JavaScript, React, Node.js, Express, SQL, HTML, CSS, Git, teamwork, communication, problem solving

Education
BSc Computer Science with a final year project focused on an AI-powered career assistant for graduates.

Projects
Developed a responsive React and Express web application with SQLite storage, REST API routes, authentication, and a rule-based recommendation engine.
Implemented CV analysis logic to detect skills, score graduate employability, and generate job match explanations.
Tested user flows including login, CV analysis, job recommendations, feedback, and admin dashboard reporting.

Experience
Collaborated in an agile university team, documented technical decisions, presented progress to supervisors, and improved the interface using feedback.`;

export async function seedDatabase() {
  await initDatabase();

  for (const user of seedUsers) {
    const existing = await get('SELECT id FROM users WHERE email = ?', [user.email]);
    if (!existing) {
      const passwordHash = await bcrypt.hash(user.password, 10);
      await run(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [user.name, user.email, passwordHash, user.role]
      );
    }
  }

  for (const job of seedJobs) {
    const existing = await get('SELECT id FROM jobs WHERE title = ? AND company = ?', [job.title, job.company]);
    if (!existing) {
      await run(
        `INSERT INTO jobs (title, company, location, required_skills, description, salary_range, category)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [job.title, job.company, job.location, toJson(job.requiredSkills), job.description, job.salaryRange, job.category]
      );
    }
  }

  const graduate = await get('SELECT id FROM users WHERE email = ?', ['student@example.com']);

  if (graduate) {
    const existingCv = await get('SELECT id FROM cvs WHERE user_id = ? LIMIT 1', [graduate.id]);
    if (!existingCv) {
      const analysis = analyseCv(sampleCvText, 'demo-graduate-cv.txt');
      await run(
        `INSERT INTO cvs (
          user_id, file_name, original_text, score, detected_skills, missing_skills,
          formatting_suggestions, ats_keywords, recommendations, strengths, weaknesses, missing_sections
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          graduate.id,
          'demo-graduate-cv.txt',
          sampleCvText,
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
    }

    const latestCv = await get('SELECT * FROM cvs WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [graduate.id]);
    const existingRecommendations = await get('SELECT id FROM recommendations WHERE user_id = ? LIMIT 1', [graduate.id]);
    if (latestCv && !existingRecommendations) {
      const jobs = await all('SELECT * FROM jobs');
      const detectedSkills = fromJson(latestCv.detected_skills);
      for (const job of jobs) {
        const match = matchJobToSkills({ ...job, requiredSkills: fromJson(job.required_skills) }, detectedSkills);
        await run(
          `INSERT INTO recommendations (user_id, cv_id, job_id, match_percentage, matched_skills, missing_skills, reason)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            graduate.id,
            latestCv.id,
            job.id,
            match.matchPercentage,
            toJson(match.matchedSkills),
            toJson(match.missingSkills),
            match.reason
          ]
        );
      }
    }

    const existingApplication = await get('SELECT id FROM applications WHERE user_id = ? LIMIT 1', [graduate.id]);
    if (!existingApplication) {
      await run(
        `INSERT INTO applications (user_id, job_title, company, date_applied, status, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          graduate.id,
          'Junior Software Developer',
          'BrightPath Digital',
          '2026-05-01',
          'Interview',
          'Prepare React, SQL, and teamwork examples using the STAR method.'
        ]
      );
    }

    const existingFeedback = await get('SELECT id FROM feedback WHERE user_id = ? LIMIT 1', [graduate.id]);
    if (!existingFeedback) {
      await run(
        `INSERT INTO feedback (
          user_id, cv_usefulness, recommendation_accuracy, cover_letter_usefulness, overall_experience, comments
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [graduate.id, 5, 4, 5, 5, 'Useful for understanding CV gaps and preparing graduate applications.']
      );
    }
  }

  console.log('Database ready with demo users, sample jobs, and starter evaluation records.');
}

if (process.argv[1]?.endsWith('seed.js')) {
  seedDatabase()
    .then(closeDb)
    .catch(async (error) => {
      console.error('Seed failed:', error);
      await closeDb();
      process.exit(1);
    });
}
