export default function MetricBadge({ label, value, unit, warn, critical }) {
  let color = 'text-green-400';
  if (value >= critical) color = 'text-red-500';
  else if (value >= warn) color = 'text-yellow-400';

  return (
    <div className="flex flex-col items-center">
      <span className="text-xs text-gray-400">{label}</span>
      <span className={`text-lg font-bold ${color}`}>
        {value != null ? `${value}${unit}` : '—'}
      </span>
    </div>
  );
}
