const express = require('express');
const router = express.Router();
const { db } = require('../db');
const auth = require('../middleware/auth');

// Add water usage entry (Strict Member Assignment)
router.post('/', auth, (req, res) => {
  const { amount, category, date, member_id } = req.body;
  const userId = req.user.id;

  if (!member_id) {
    return res.status(400).json({ message: 'A household member must be assigned to every entry.' });
  }

  db.run(
    'INSERT INTO usage_entries (user_id, member_id, amount, category, date) VALUES (?, ?, ?, ?, ?)',
    [userId, member_id, amount, category, date],
    function (err) {
      if (err) {
        console.error('Add usage error:', err);
        return res.status(500).json({ message: 'Error adding entry' });
      }
      res.status(201).json({ id: this.lastID, amount, category, date, member_id });
    }
  );
});

// Get all entries with unique alias to prevent naming collisions
router.get('/', auth, (req, res) => {
  const userId = req.user.id;
  const sql = `
    SELECT 
      usage_entries.id,
      usage_entries.amount,
      usage_entries.category,
      usage_entries.date,
      usage_entries.member_id,
      household_members.name AS display_name_verified
    FROM usage_entries
    LEFT JOIN household_members ON usage_entries.member_id = household_members.id
    WHERE usage_entries.user_id = ?
    ORDER BY usage_entries.date DESC
  `;
  db.all(sql, [userId], (err, rows) => {
    if (err) {
      console.error('Fetch usage error:', err);
      return res.status(500).json({ message: 'Error fetching entries' });
    }
    res.json(rows);
  });
});

// Update an entry
router.put('/:id', auth, (req, res) => {
  const { amount, category, date, member_id } = req.body;
  const userId = req.user.id;
  const entryId = req.params.id;

  if (!member_id) {
    return res.status(400).json({ message: 'A specific User Name is required.' });
  }

  db.run(
    'UPDATE usage_entries SET amount = ?, category = ?, date = ?, member_id = ? WHERE id = ? AND user_id = ?',
    [amount, category, date, member_id, entryId, userId],
    function (err) {
      if (err) return res.status(500).json({ message: 'Error updating entry' });
      res.json({ message: 'Updated successfully' });
    }
  );
});

// Delete an entry
router.delete('/:id', auth, (req, res) => {
  const userId = req.user.id;
  const entryId = req.params.id;

  db.run('DELETE FROM usage_entries WHERE id = ? AND user_id = ?', [entryId, userId], function (err) {
    if (err) return res.status(500).json({ message: 'Error deleting entry' });
    res.json({ message: 'Deleted successfully' });
  });
});

// Get Advanced Dashboard Stats
router.get('/stats', auth, (req, res) => {
  const userId = req.user.id;
  const { memberId } = req.query; 
  const today = new Date().toISOString().split('T')[0];

  // Logic: If memberId exists, filter strictly by it. If not, show total for user.
  const filterParams = [userId];
  let memberClause = '';
  
  if (memberId && memberId !== 'null' && memberId !== 'undefined') {
    memberClause = ' AND member_id = ?';
    filterParams.push(memberId);
  }

  const queries = {
    user: 'SELECT * FROM users WHERE id = ?',
    today: `SELECT SUM(amount) as total FROM usage_entries WHERE user_id = ? AND date = ? ${memberClause}`,
    week: `SELECT SUM(amount) as total FROM usage_entries WHERE user_id = ? AND date >= date('now', '-7 days') ${memberClause}`,
    month: `SELECT SUM(amount) as total FROM usage_entries WHERE user_id = ? AND date >= date('now', 'start of month') ${memberClause}`,
    category: `SELECT category, SUM(amount) as total FROM usage_entries WHERE user_id = ? ${memberClause} GROUP BY category`,
    daily: `SELECT date, SUM(amount) as total FROM usage_entries WHERE user_id = ? ${memberClause} GROUP BY date ORDER BY date DESC LIMIT 30`,
    members: 'SELECT m.id, m.name, SUM(e.amount) as total FROM household_members m LEFT JOIN usage_entries e ON m.id = e.member_id WHERE m.user_id = ? GROUP BY m.id',
    badges: 'SELECT type, awarded_at FROM badges WHERE user_id = ?'
  };

  db.get(queries.user, [userId], (err, user) => {
    const stats = { userSettings: user || { tariff_rate: 5, currency: '₹' } };
    
    // Adjusted parameter handling for today's usage
    const todayParams = [userId, today];
    if (memberId && memberId !== 'null') todayParams.push(memberId);

    db.get(queries.today, todayParams, (err, row) => {
      stats.today = row?.total || 0;
      
      db.get(queries.week, filterParams, (err, row) => {
        stats.week = row?.total || 0;
        
        db.get(queries.month, filterParams, (err, row) => {
          stats.month = row?.total || 0;
          
          const rate = user ? user.tariff_rate : 5;
          stats.estimatedBill = (stats.month * (rate / 1000)).toFixed(2);
          
          db.all(queries.category, filterParams, (err, catRows) => {
            stats.categories = catRows || [];
            
            db.all(queries.daily, filterParams, (err, dailyRows) => {
              stats.dailyUsage = dailyRows || [];
              
              // Streak Calculation
              let streak = 0;
              const uniqueDates = [...new Set(dailyRows.map(d => d.date))];
              let checkDate = new Date();
              
              for (let i = 0; i < uniqueDates.length; i++) {
                const dateStr = checkDate.toISOString().split('T')[0];
                if (uniqueDates.includes(dateStr)) {
                  streak++;
                  checkDate.setDate(checkDate.getDate() - 1);
                } else {
                  break;
                }
              }
              stats.streak = streak;

              db.all(queries.members, [userId], (err, memberRows) => {
                stats.memberUsage = memberRows || [];
                
                db.all(queries.badges, [userId], (err, badgeRows) => {
                  stats.badges = badgeRows || [];
                  
                  stats.benchmarks = {
                    un: 50,
                    national: 135,
                    current: (stats.week / 7) || 0
                  };

                  res.json(stats);
                });
              });
            });
          });
        });
      });
    });
  });
});

// Update User Settings
router.post('/settings', auth, (req, res) => {
  const { daily_limit, tariff_rate, currency } = req.body;
  const userId = req.user.id;

  db.run(
    'UPDATE users SET daily_limit = ?, tariff_rate = ?, currency = ? WHERE id = ?',
    [daily_limit, tariff_rate, currency, userId],
    function (err) {
      if (err) {
        console.error('Update settings error:', err);
        return res.status(500).json({ message: 'Error updating settings' });
      }
      res.json({ message: 'Settings updated successfully' });
    }
  );
});

module.exports = router;
