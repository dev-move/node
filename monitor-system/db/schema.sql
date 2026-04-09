-- 1. 장비 테이블
CREATE TABLE IF NOT EXISTS devices (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  device_id   VARCHAR(50) NOT NULL UNIQUE,   -- 예: DEV-001
  name        VARCHAR(100) NOT NULL,
  status      ENUM('online', 'offline') NOT NULL DEFAULT 'offline',
  last_seen   DATETIME,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. 메트릭 테이블
CREATE TABLE IF NOT EXISTS metrics (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  device_id   VARCHAR(50) NOT NULL,
  cpu         FLOAT NOT NULL,        -- %
  memory      FLOAT NOT NULL,        -- %
  temperature FLOAT NOT NULL,        -- °C
  recorded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_device_recorded (device_id, recorded_at)
);

-- 3. 알림 규칙 테이블
CREATE TABLE IF NOT EXISTS alert_rules (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  device_id   VARCHAR(50),           -- NULL이면 전체 장비 공통 규칙
  metric_type ENUM('cpu', 'memory', 'temperature') NOT NULL,
  threshold   FLOAT NOT NULL,        -- 초과 시 알림
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. 알림 테이블
CREATE TABLE IF NOT EXISTS alerts (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  device_id   VARCHAR(50) NOT NULL,
  metric_type ENUM('cpu', 'memory', 'temperature') NOT NULL,
  value       FLOAT NOT NULL,        -- 이상이 감지된 측정값
  status      ENUM('OPEN', 'ACKNOWLEDGED', 'RESOLVED') NOT NULL DEFAULT 'OPEN',
  opened_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME,
  INDEX idx_device_status (device_id, status)
);

-- 5. 초기 장비 데이터
INSERT IGNORE INTO devices (device_id, name, status) VALUES
  ('DEV-001', '서버실 A 장비', 'offline'),
  ('DEV-002', '서버실 B 장비', 'offline'),
  ('DEV-003', '현장 제어 장비', 'offline');

-- 6. 초기 알림 규칙 (공통 적용)
INSERT IGNORE INTO alert_rules (device_id, metric_type, threshold) VALUES
  (NULL, 'cpu',         85.0),
  (NULL, 'memory',      90.0),
  (NULL, 'temperature', 75.0);
