function MetricLine({ label, value, unit, overThreshold }) {
  const num = typeof value === 'number' ? value : null;
  const display = num != null && Number.isFinite(num) ? `${num}${unit}` : '—';
  const colorClass = overThreshold && num != null ? 'text-red-500 font-semibold' : 'text-gray-200';

  return (
    <div className="flex justify-between items-baseline gap-2 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={colorClass}>{display}</span>
    </div>
  );
}

export default function DeviceCard({ device, metrics }) {
  const online = String(device.status || '').toLowerCase() === 'online';
  const cpu = metrics?.cpu;
  const memory = metrics?.memory;
  const temperature = metrics?.temperature;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${
                online ? 'bg-green-500' : 'bg-gray-600'
              }`}
              title={device.status}
              aria-hidden
            />
            <p className="font-semibold text-white truncate">{device.device_id}</p>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 truncate">{device.name}</p>
        </div>
        <span className="text-xs text-gray-500 uppercase shrink-0">{device.status}</span>
      </div>

      <div className="pt-2 border-t border-gray-800 space-y-1.5">
        <MetricLine
          label="CPU"
          value={cpu}
          unit="%"
          overThreshold={typeof cpu === 'number' && cpu > 85}
        />
        <MetricLine
          label="메모리"
          value={memory}
          unit="%"
          overThreshold={typeof memory === 'number' && memory > 90}
        />
        <MetricLine
          label="온도"
          value={temperature}
          unit="°C"
          overThreshold={typeof temperature === 'number' && temperature > 75}
        />
        {metrics?.ts != null && (
          <p className="text-[10px] text-gray-600 pt-1">
            {metrics.ts instanceof Date
              ? metrics.ts.toLocaleString()
              : String(metrics.ts)}
          </p>
        )}
      </div>
    </div>
  );
}
