import { Link } from 'react-router-dom';
import type { InvoiceStatus } from '../../lib/config';
import { formatCents } from '../../lib/money';
import type { InvoiceSummary } from '../../types/models';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

interface Props {
  invoices: InvoiceSummary[];
  statusFilter: InvoiceStatus | 'all';
}

export default function InvoiceList({ invoices, statusFilter }: Props) {
  const visible = statusFilter === 'all'
    ? invoices
    : invoices.filter((invoice) => invoice.status === statusFilter);

  if (visible.length === 0) {
    return <EmptyState>No invoices here yet.</EmptyState>;
  }

  return (
    <div className="card table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Number</th>
            <th>Client</th>
            <th>Due</th>
            <th>Status</th>
            <th className="num">Total</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((invoice) => (
            <tr key={invoice.id}>
              <td>
                <Link to={`/invoices/${invoice.id}`}>#{invoice.invoice_number}</Link>
              </td>
             <td><span className="avatar">{invoice.clients?.name?.[0]}</span>{invoice.clients?.name ?? 'Unknown client'}</td>
              <td className="muted">{invoice.due_date ?? '-'}</td>
              <td><StatusBadge status={invoice.status} /></td>
              <td className="num">{formatCents(invoice.total_cents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}