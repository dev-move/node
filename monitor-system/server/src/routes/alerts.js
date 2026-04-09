const router = require('express').Router();
const db = require('../db');

// GET /api/alerts?status=OPEN&device_id=DEV-001
router.get('/', async (req, res, next) => {
  try {
    const conditions = [];
    const params = [];

    if (req.query.status) {
      conditions.push('status = ?');
      params.push(req.query.status);
    }
    if (req.query.device_id) {
      conditions.push('device_id = ?');
      params.push(req.query.device_id);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await db.query(
      `SELECT * FROM alerts ${where} ORDER BY opened_at DESC LIMIT 100`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/alerts/:id/status — ACKNOWLEDGED 수동 처리
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['ACKNOWLEDGED', 'RESOLVED'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: `status는 ${allowed.join(', ')} 중 하나여야 합니다` });
    }

    const resolved_at = status === 'RESOLVED' ? new Date() : null;
    await db.query(
      `UPDATE alerts SET status = ?, resolved_at = ? WHERE id = ?`,
      [status, resolved_at, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
