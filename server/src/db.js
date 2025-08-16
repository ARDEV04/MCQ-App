
const path = require("path");
const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();

// You can switch to another DB by reading process.env.DATABASE_URL here
// and using a different client library. For now we default to SQLite.
const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, "app.db");

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','student')),
    createdAt TEXT NOT NULL
  )`);

  // Exams table
  db.run(`CREATE TABLE IF NOT EXISTS exams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    isPublished INTEGER NOT NULL DEFAULT 0,
    createdBy INTEGER NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY(createdBy) REFERENCES users(id)
  )`);

  // Questions table
  db.run(`CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    examId INTEGER NOT NULL,
    text TEXT NOT NULL,
    FOREIGN KEY(examId) REFERENCES exams(id) ON DELETE CASCADE
  )`);

  // Options table
  db.run(`CREATE TABLE IF NOT EXISTS options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    questionId INTEGER NOT NULL,
    text TEXT NOT NULL,
    isCorrect INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY(questionId) REFERENCES questions(id) ON DELETE CASCADE
  )`);

  // Attempts table
  db.run(`CREATE TABLE IF NOT EXISTS attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    examId INTEGER NOT NULL,
    startedAt TEXT NOT NULL,
    finishedAt TEXT,
    score INTEGER,
    total INTEGER,
    UNIQUE(userId, examId),
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(examId) REFERENCES exams(id)
  )`);

  // Answers table
  db.run(`CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    attemptId INTEGER NOT NULL,
    questionId INTEGER NOT NULL,
    optionId INTEGER NOT NULL,
    UNIQUE(attemptId, questionId),
    FOREIGN KEY(attemptId) REFERENCES attempts(id) ON DELETE CASCADE,
    FOREIGN KEY(questionId) REFERENCES questions(id) ON DELETE CASCADE,
    FOREIGN KEY(optionId) REFERENCES options(id) ON DELETE CASCADE
  )`);
});

module.exports = db;
