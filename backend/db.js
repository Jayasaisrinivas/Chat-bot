// backend/db.js
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// DB file will be created if it doesn't exist
const dbPath = path.join(__dirname, "chat.db");
const db = new sqlite3.Database(dbPath);

// Initialize schema
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,              -- 'user' or 'assistant'
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db;
