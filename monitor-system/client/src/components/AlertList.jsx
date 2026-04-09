import AlertItem from './AlertItem';

export default function AlertList({ alerts, onAcknowledge }) {
  if (!alerts.length) {
    return (
      <p className="text-gray-500 text-sm text-center py-6">이상 없음</p>
    );
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <AlertItem key={alert.id} alert={alert} onAcknowledge={onAcknowledge} />
      ))}
    </div>
  );
}
