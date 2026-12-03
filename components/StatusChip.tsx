import { statusLabels } from '@/lib/types';

export function StatusChip({ status }: { status: string }) {
  const [label, cls] = statusLabels[status] || [status, 'status-chip--pending'];
  return <span className={`status-chip ${cls}`}>{label}</span>;
}
