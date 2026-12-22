import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatCents } from '../lib/money';
import { fetchInvoice } from '../features/invoices/api';
import StatusSelect from '../features/invoices/StatusSelect';
import StatusBadge from '../components/StatusBadge';
import type { InvoiceDetail } from '../types/models';

export default function InvoiceDetailPage() {
  const { id = '' } = useParams();
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setInvoice(await fetchInvoice(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this invoice.');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <p className="error">{error}</p>;
  if (!invoice) return <p className="muted">Loading invoice...</p>;

  const totalCents = invoice.invoice_items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price_cents,
    0
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Invoice #{invoice.invoice_number}</h1>
          <p className="muted" style={{ margin: 0 }}>
            {invoice.clients?.name ?? 'Unknown client'} {invoice.due_date && `- due ${invoice.due_date}`}
          </p>
        </div>
        <div className="row">
          <StatusBadge status={invoice.status} />
          <StatusSelect invoiceId={invoice.id} current={invoice.status} onChanged={load} />
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Description</th>
              <th className="num">Qty</th>
              <th className="num">Unit price</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.invoice_items.map((item) => (
              <tr key={item.id}>
                <td>{item.description}</td>
                <td className="num">{item.quantity}</td>
                <td className="num">{formatCents(item.unit_price_cents)}</td>
                <td className="num">{formatCents(item.quantity * item.unit_price_cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="totals" style={{ marginTop: '1rem' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="muted">Total</span>
            <span className="grand">{formatCents(totalCents)}</span>
          </div>
        </div>
      </div>

      <Link to="/invoices" className="btn btn-ghost">Back to invoices</Link>
    </>
  );
}