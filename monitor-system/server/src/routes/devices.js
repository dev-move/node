const router = require('express').Router();
const db = require('../db');

// GET /api/devices
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT * FROM devices ORDER BY device_id`);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/devices/:id/metrics?limit=20
router.get('/:id/metrics', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const [rows] = await db.query(
      `SELECT * FROM metrics WHERE device_id = ? ORDER BY recorded_at DESC LIMIT ?`,
      [req.params.id, limit]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
