const db = require('../db');
const { getIo } = require('../socket');

async function checkAndCreateAlert(deviceId, metricType, value) {
  // 적용 규칙 조회 (장비 전용 규칙 우선, 없으면 공통 규칙)
  const [rules] = await db.query(
    `SELECT * FROM alert_rules
     WHERE metric_type = ? AND (device_id = ? OR device_id IS NULL)
     ORDER BY device_id DESC LIMIT 1`,
    [metricType, deviceId]
  );

  if (rules.length === 0) return;
  const rule = rules[0];

  const isAnomaly = value > rule.threshold;

  if (isAnomaly) {
    // 중복 OPEN 알림 확인
    const [existing] = await db.query(
      `SELECT id FROM alerts
       WHERE device_id = ? AND metric_type = ? AND status = 'OPEN' LIMIT 1`,
      [deviceId, metricType]
    );

    if (existing.length === 0) {
      const [result] = await db.query(
        `INSERT INTO alerts (device_id, metric_type, value, status) VALUES (?, ?, ?, 'OPEN')`,
        [deviceId, metricType, value]
      );
      const newAlert = {
        id: result.insertId,
        device_id: deviceId,
        metric_type: metricType,
        value,
        status: 'OPEN',
        opened_at: new Date(),
      };
      console.log(`[Alert] OPEN | ${deviceId} | ${metricType} | ${value}`);
      getIo().emit('new-alert', newAlert);
    }
  } else {
    // 정상 복구: OPEN 알림 자동 RESOLVED
    const [openAlerts] = await db.query(
      `SELECT id FROM alerts
       WHERE device_id = ? AND metric_type = ? AND status = 'OPEN'`,
      [deviceId, metricType]
    );

    for (const alert of openAlerts) {
      await db.query(
        `UPDATE alerts SET status = 'RESOLVED', resolved_at = NOW() WHERE id = ?`,
        [alert.id]
      );
      console.log(`[Alert] RESOLVED | ${deviceId} | ${metricType} | id:${alert.id}`);
      getIo().emit('alert-resolved', { id: alert.id, device_id: deviceId, metric_type: metricType });
    }
  }
}

async function processMetric(deviceId, cpu, memory, temperature) {
  await db.query(
    `UPDATE devices SET status = 'online', last_seen = NOW() WHERE device_id = ?`,
    [deviceId]
  );
  await Promise.all([
    checkAndCreateAlert(deviceId, 'cpu', cpu),
    checkAndCreateAlert(deviceId, 'memory', memory),
    checkAndCreateAlert(deviceId, 'temperature', temperature),
  ]);
}

module.exports = { processMetric };
