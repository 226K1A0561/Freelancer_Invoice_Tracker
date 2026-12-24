import { STATUS_LABELS, type InvoiceStatus } from '../lib/config';

export default function StatusBadge({ status }: { status: InvoiceStatus }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>;
}