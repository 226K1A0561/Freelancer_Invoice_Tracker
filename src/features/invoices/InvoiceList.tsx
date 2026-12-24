import { Link, useNavigate } from 'react-router-dom';
import type { InvoiceStatus } from '../../lib/config';
import { formatMoney } from '../../lib/format';
import type { InvoiceSummary } from '../../types/models';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function InvoiceList({ invoices, statusFilter }: { invoices: InvoiceSummary[]; statusFilter: InvoiceStatus | 'all' }) {
  const navigate = useNavigate();
  const visible = invoices
    .filter((i) => statusFilter === 'all' || i.status === statusFilter)
    .sort((a, b) => a.invoice_number - b.invoice_number);
  if (visible.length === 0) return <EmptyState>No invoices here yet.</EmptyState>;

  return (
    <div className="card table-wrap">
      <table className="table">
        <thead><tr><th>Number</th><th>Client</th><th>Due</th><th>Status</th><th className="num">Total</th></tr></thead>
        <tbody>
          {visible.map((i) => (
            <tr key={i.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/invoices/${i.id}`)}>
              <td>#{i.invoice_number}</td>
              <td>
                <span className="avatar">{i.clients?.name?.[0]}</span>
                <Link to={`/invoices/${i.id}`}>{i.clients?.name}</Link>
              </td>
              <td className="muted">{i.due_date ?? '-'}</td>
              <td><StatusBadge status={i.status} /></td>
              <td className="num">{formatMoney(i.total_cents, i.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}