const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db');

// Signup
router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Please provide all fields' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  db.run(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
    [username, email, hashedPassword],
    function (err) {
      if (err) {
        console.error('Signup error:', err);
        if (err.message.includes('UNIQUE constraint failed: users.email')) {
          return res.status(400).json({ message: 'Email already registered' });
        }
        if (err.message.includes('UNIQUE constraint failed: users.username')) {
          return res.status(400).json({ message: 'Username already taken' });
        }
        return res.status(500).json({ message: 'Internal server error during signup' });
      }
      res.status(201).json({ message: 'User created successfully', userId: this.lastID });
    }
  );
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err || !user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({
      token,
      user: { id: user.id, username: user.username, email: user.email, daily_limit: user.daily_limit }
    });
  });
});

module.exports = router;
