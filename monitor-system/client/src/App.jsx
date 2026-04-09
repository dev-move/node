import { useEffect, useState } from 'react';
import socket from './socket';
import { getDevices, getAlerts, acknowledgeAlert } from './api';
import DeviceCard from './components/DeviceCard';
import AlertList from './components/AlertList';

export default function App() {
  const [devices, setDevices] = useState([]);
  const [metrics, setMetrics] = useState({}); // { 'DEV-001': { cpu, memory, temperature, ts } }
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    getDevices().then(setDevices).catch(() => {});
    getAlerts({ status: 'OPEN' }).then(setAlerts).catch(() => {});

    const onDeviceStatus = (data) => {
      setMetrics((prev) => ({ ...prev, [data.device_id]: data }));
    };

    const onNewAlert = (alert) => {
      setAlerts((prev) => [alert, ...prev]);
    };

    const onAlertResolved = ({ id }) => {
      const rid = Number(id);
      setAlerts((prev) =>
        prev.map((a) => (Number(a.id) === rid ? { ...a, status: 'RESOLVED' } : a))
      );
    };

    socket.on('device-status', onDeviceStatus);
    socket.on('new-alert', onNewAlert);
    socket.on('alert-resolved', onAlertResolved);

    return () => {
      socket.off('device-status', onDeviceStatus);
      socket.off('new-alert', onNewAlert);
      socket.off('alert-resolved', onAlertResolved);
    };
  }, []);

  const handleAcknowledge = async (id) => {
    try {
      await acknowledgeAlert(id);
      setAlerts((prev) =>
        prev.map((a) =>
          Number(a.id) === Number(id) ? { ...a, status: 'ACKNOWLEDGED' } : a
        )
      );
    } catch {
      // 실패 시 로그는 api.js에서만 출력 (MVP: UI 토스트 없음)
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">장비 모니터링 대시보드</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {devices.map((d) => (
          <DeviceCard key={d.device_id} device={d} metrics={metrics[d.device_id]} />
        ))}
      </div>
      <AlertList alerts={alerts} onAcknowledge={handleAcknowledge} />
    </div>
  );
}
