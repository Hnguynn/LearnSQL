import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { seedDatabase } from '../../../seed/run-seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '../../..');
export const DB_PATH = path.join(ROOT_DIR, 'database', 'app.sqlite');
export const SCHEMA_PATH = path.join(ROOT_DIR, 'database', 'schema.sql');
export const SANDBOX_SCHEMA_PATH = path.join(ROOT_DIR, 'database', 'sandbox-schema.sql');
export const SANDBOX_DATA_PATH = path.join(ROOT_DIR, 'seed', 'sandbox-data.sql');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    if (!fs.existsSync(DB_PATH)) {
      seedDatabase(DB_PATH, true);
    }
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');

    // Ensure tables exist even if file was newly created/empty
    const tableCheck = dbInstance
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='topics'")
      .get();
    if (!tableCheck) {
      dbInstance.close();
      dbInstance = null;
      seedDatabase(DB_PATH, true);
      return getDb();
    }
  }
  return dbInstance;
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export function reopenDb(): DatabaseSync {
  closeDb();
  return getDb();
}
