const router = require('express').Router();
const db = require('../db');
const { processMetric } = require('../services/alertService');
const { getIo } = require('../socket');

// POST /api/metrics — 시뮬레이터에서 호출
router.post('/', async (req, res, next) => {
  try {
    const { device_id, cpu, memory, temperature } = req.body;

    if (!device_id || cpu == null || memory == null || temperature == null) {
      return res.status(400).json({ error: 'device_id, cpu, memory, temperature 필수' });
    }

    await db.query(
      `INSERT INTO metrics (device_id, cpu, memory, temperature) VALUES (?, ?, ?, ?)`,
      [device_id, cpu, memory, temperature]
    );

    await processMetric(device_id, cpu, memory, temperature);

    // 프론트엔드 실시간 업데이트용
    getIo().emit('device-status', { device_id, cpu, memory, temperature, ts: new Date() });

    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
