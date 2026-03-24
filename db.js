const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, 'sms.db');

const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      roll_number TEXT,
      course TEXT,
      semester TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      credits INTEGER NOT NULL,
      timing TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      token TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id)
    )
  `);

  db.get('SELECT COUNT(*) as count FROM subjects', (err, row) => {
    if (err) return;
    if (row.count === 0) {
      const stmt = db.prepare(
        'INSERT INTO subjects (name, credits, timing) VALUES (?, ?, ?)'
      );
      const seed = [
        ['Data Structures', 6, '9.00-10.00'],
        ['Java Programming', 6, '10.00-11.00'],
        ['Customer Experience Design and Programming', 4, '11.10-12.10'],
        ['Aptitude and Reasoning', 2, '1.20-2.20'],
        ['Cloud Practitioners', 2, '2.20-3.30']
      ];
      seed.forEach(([n, c, t]) => stmt.run(n, c, t));
      stmt.finalize();
    }
  });
});

module.exports = db;

