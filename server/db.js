const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const initDb = () => {
  db.serialize(() => {
    // Users table - expanded for preferences
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      email TEXT UNIQUE,
      password TEXT,
      daily_limit REAL DEFAULT 150,
      tariff_rate REAL DEFAULT 5,
      currency TEXT DEFAULT '₹'
    )`);

    // Household Members table
    db.run(`CREATE TABLE IF NOT EXISTS household_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Water Usage Entries table - expanded for household assignment
    db.run(`CREATE TABLE IF NOT EXISTS usage_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      member_id INTEGER DEFAULT NULL,
      amount REAL,
      category TEXT,
      date TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (member_id) REFERENCES household_members(id)
    )`);

    // Badges table
    db.run(`CREATE TABLE IF NOT EXISTS badges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT,
      awarded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);
  });
};

module.exports = { db, initDb };
