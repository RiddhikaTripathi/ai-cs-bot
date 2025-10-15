import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dbFile = path.resolve('db/ai_cs_bot.db');
const db = new Database(dbFile);

// Initialize schema if not exists
const schema = fs.readFileSync(path.resolve('db/schema.sql'), 'utf8');
db.exec(schema);

export default db;
