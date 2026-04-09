const axios = require('axios');

const SERVER_URL = 'http://localhost:4000/api/metrics';
const DEVICES = ['DEV-001', 'DEV-002', 'DEV-003'];
const INTERVAL_MS = 5000;

function randomBetween(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(1));
}

function generateMetric(deviceId) {
  // 20% 확률로 임계값 초과 값 생성 (이상 시나리오 테스트용)
  const isAnomaly = Math.random() < 0.2;
  return {
    device_id:   deviceId,
    cpu:         isAnomaly ? randomBetween(86, 100) : randomBetween(10, 84),
    memory:      isAnomaly ? randomBetween(91, 100) : randomBetween(20, 89),
    temperature: isAnomaly ? randomBetween(76, 90)  : randomBetween(50, 74),
  };
}

async function sendMetric(deviceId) {
  const payload = generateMetric(deviceId);
  try {
    await axios.post(SERVER_URL, payload);
    console.log(`[${deviceId}] cpu:${payload.cpu}% mem:${payload.memory}% temp:${payload.temperature}°C`);
  } catch (err) {
    const detail = err.response
      ? `HTTP ${err.response.status} ${err.response.statusText || ''}`
      : err.code || err.message;
    console.error(`[${deviceId}] 전송 실패:`, detail);
    // 프로세스는 종료하지 않음 — 다음 setInterval 주기에 자동 재시도
  }
}

DEVICES.forEach((deviceId) => {
  // 장비마다 시작 시점을 약간 분산 (동시 요청 완화)
  const offset = DEVICES.indexOf(deviceId) * 500;
  setTimeout(() => {
    sendMetric(deviceId); // 첫 전송 즉시
    setInterval(() => sendMetric(deviceId), INTERVAL_MS);
  }, offset);
});

console.log('[Simulator] 시작됨. 서버:', SERVER_URL);
