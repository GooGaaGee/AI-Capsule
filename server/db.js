
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create data directory if it doesn't exist
const dataDirectory = path.join(__dirname, "data");

if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
}

// Connect to SQLite database
const dbPath = path.join(dataDirectory, "capsule.db");
const db = new Database(dbPath);

// Enable foreign key constraints
db.pragma("foreign_keys = ON");

// Create capsules table
db.exec(`
    CREATE TABLE IF NOT EXISTS capsules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        project_name TEXT NOT NULL,
        prompt_title TEXT NOT NULL,
        prompt_version TEXT,
        prompt_text TEXT NOT NULL,
        response_summary TEXT,
        category TEXT,
        usefulness TEXT,
        reviewed INTEGER DEFAULT 0,
        improved INTEGER DEFAULT 0,
        screenshot_url TEXT,
        notes TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Create categories table
db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, name)
    );
`);

// Create users table
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        github_id INTEGER NOT NULL UNIQUE,
        username TEXT NOT NULL,
        avatar_url TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

export default db;
