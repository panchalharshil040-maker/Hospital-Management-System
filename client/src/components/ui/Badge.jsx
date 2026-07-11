import { STATUS_CONFIG } from '../../utils/helpers';

export default function Badge({ status, label, className = '' }) {
  const config = STATUS_CONFIG[status] || { label: label || status, color: 'badge-gray' };
  return (
    <span className={`badge ${config.color} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot || 'bg-slate-400'}`} />
      {config.label}
    </span>
  );
}
