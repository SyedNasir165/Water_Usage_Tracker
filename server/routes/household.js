const express = require('express');
const router = express.Router();
const { db } = require('../db');
const auth = require('../middleware/auth');

// Get all household members
router.get('/', auth, (req, res) => {
  const userId = req.user.id;
  db.all('SELECT * FROM household_members WHERE user_id = ?', [userId], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Error fetching members' });
    res.json(rows);
  });
});

// Add a member
router.post('/', auth, (req, res) => {
  const { name } = req.body;
  const userId = req.user.id;

  db.run('INSERT INTO household_members (user_id, name) VALUES (?, ?)', [userId, name], function (err) {
    if (err) return res.status(500).json({ message: 'Error adding member' });
    res.status(201).json({ id: this.lastID, name });
  });
});

// Delete a member
router.delete('/:id', auth, (req, res) => {
  const userId = req.user.id;
  db.run('DELETE FROM household_members WHERE id = ? AND user_id = ?', [req.params.id, userId], function (err) {
    if (err) return res.status(500).json({ message: 'Error deleting member' });
    res.json({ message: 'Member deleted' });
  });
});

module.exports = router;
