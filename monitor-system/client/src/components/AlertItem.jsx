const STATUS_BADGE = {
  OPEN: 'bg-red-900/80 text-red-200 border border-red-700',
  ACKNOWLEDGED: 'bg-yellow-900/80 text-yellow-200 border border-yellow-700',
  RESOLVED: 'bg-green-900/80 text-green-200 border border-green-700',
};

function formatOpenedAt(openedAt) {
  if (!openedAt) return '';
  try {
    const d = new Date(openedAt);
    return Number.isNaN(d.getTime()) ? String(openedAt) : d.toLocaleString();
  } catch {
    return String(openedAt);
  }
}

function unitForType(metricType) {
  const t = String(metricType || '');
  return t === 'temperature' ? '°C' : '%';
}

export default function AlertItem({ alert, onAcknowledge }) {
  const badgeClass = STATUS_BADGE[alert.status] ?? 'bg-gray-800 text-gray-300';

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 flex items-center justify-between gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded ${badgeClass}`}>
            {alert.status}
          </span>
          <span className="text-sm font-medium text-white truncate">
            {alert.device_id} · {alert.metric_type}
          </span>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          값: {alert.value}
          {unitForType(alert.metric_type)}
          {alert.opened_at && (
            <span className="ml-2 text-gray-500">· {formatOpenedAt(alert.opened_at)}</span>
          )}
        </p>
      </div>

      {alert.status === 'OPEN' && (
        <button
          type="button"
          onClick={() => onAcknowledge(alert.id)}
          className="shrink-0 text-xs bg-gray-700 hover:bg-gray-600 text-gray-100 px-3 py-1.5 rounded"
        >
          확인
        </button>
      )}
    </div>
  );
}
