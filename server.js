const express = require('express');
const path = require('path');
const crypto = require('crypto');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required.' });
  }
  const hashed = hashPassword(password);
  const sql =
    'INSERT INTO students (name, email, password, course, semester, roll_number) VALUES (?, ?, ?, ?, ?, ?)';
  const params = [
    name,
    email,
    hashed,
    'B.Tech CSE (IoT & Cyber Security with Block Chain)',
    '4',
    '241801390007'
  ];
  db.run(sql, params, function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ message: 'Email already registered.' });
      }
      return res.status(500).json({ message: 'Error creating account.' });
    }
    res.json({ id: this.lastID, name, email });
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }
  const hashed = hashPassword(password);
  db.get(
    'SELECT id, name, email FROM students WHERE email = ? AND password = ?',
    [email, hashed],
    (err, row) => {
      if (err) return res.status(500).json({ message: 'Login failed.' });
      if (!row) return res.status(401).json({ message: 'Invalid credentials.' });

      const token = crypto.randomBytes(24).toString('hex');
      db.run(
        'INSERT INTO sessions (student_id, token) VALUES (?, ?)',
        [row.id, token],
        (sErr) => {
          if (sErr)
            return res.status(500).json({ message: 'Session creation failed.' });
          res.json({ token, student: row });
        }
      );
    }
  );
});

app.post('/api/auth/forgot', (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword) {
    return res
      .status(400)
      .json({ message: 'Email and new password are required.' });
  }
  const hashed = hashPassword(newPassword);
  db.run(
    'UPDATE students SET password = ? WHERE email = ?',
    [hashed, email],
    function (err) {
      if (err) return res.status(500).json({ message: 'Update failed.' });
      if (this.changes === 0) {
        return res
          .status(404)
          .json({ message: 'No account found with this email.' });
      }
      res.json({ message: 'Password updated successfully.' });
    }
  );
});

function authMiddleware(req, res, next) {
  const token = req.header('X-Session-Token');
  if (!token) return res.status(401).json({ message: 'Missing session token.' });
  db.get(
    'SELECT s.id, s.name, s.email, s.course, s.semester, s.roll_number FROM sessions AS se JOIN students AS s ON se.student_id = s.id WHERE se.token = ?',
    [token],
    (err, row) => {
      if (err) return res.status(500).json({ message: 'Auth error.' });
      if (!row) return res.status(401).json({ message: 'Invalid session.' });
      req.student = row;
      next();
    }
  );
}

app.get('/api/student/profile', authMiddleware, (req, res) => {
  res.json(req.student);
});

app.post('/api/student/profile', authMiddleware, (req, res) => {
  const { name, course, semester } = req.body;
  const updated = {
    name: name || req.student.name,
    course: course || req.student.course,
    semester: semester || req.student.semester
  };
  db.run(
    'UPDATE students SET name = ?, course = ?, semester = ? WHERE id = ?',
    [updated.name, updated.course, updated.semester, req.student.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Update failed.' });
      res.json({ ...req.student, ...updated });
    }
  );
});

app.get('/api/subjects', authMiddleware, (req, res) => {
  db.all('SELECT * FROM subjects', (err, rows) => {
    if (err) return res.status(500).json({ message: 'Could not load subjects.' });
    res.json(rows);
  });
});

app.get('/api/subjects/timing', authMiddleware, (req, res) => {
  db.all('SELECT name, timing FROM subjects', (err, rows) => {
    if (err) return res.status(500).json({ message: 'Could not load timings.' });
    res.json(rows);
  });
});

app.get('/api/subjects/credits', authMiddleware, (req, res) => {
  db.all('SELECT name, credits FROM subjects', (err, rows) => {
    if (err) return res.status(500).json({ message: 'Could not load credits.' });
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`SMS app listening on http://localhost:${PORT}`);
});

