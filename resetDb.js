import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { closeDb } from './database.js';
import { seedDatabase } from './seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const databasePath = process.env.DATABASE_PATH || path.join(__dirname, '../../database/career_assistant.sqlite');

await closeDb();

if (fs.existsSync(databasePath)) {
  fs.unlinkSync(databasePath);
}

await seedDatabase();
await closeDb();
