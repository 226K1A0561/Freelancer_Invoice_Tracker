import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatMoney } from '../lib/format';
import { fetchInvoice, updateInvoiceStatus } from '../features/invoices/api';
import StatusSelect from '../features/invoices/StatusSelect';
import type { InvoiceDetail } from '../types/models';

export default function InvoiceDetailPage() {
  const { id = '' } = useParams();
  const [inv, setInv] = useState<InvoiceDetail | null>(null);
  const [error, setError] = useState('');
  const [emailed, setEmailed] = useState(false);

  const load = useCallback(() => {
    fetchInvoice(id).then(setInv).catch((err: Error) => setError(err.message));
  }, [id]);
  useEffect(load, [load]);

  if (error) return <p className="error">{error}</p>;
  if (!inv) return <p className="muted">Loading invoice...</p>;

  const money = (cents: number) => formatMoney(cents, inv.currency);
  const total = money(inv.invoice_items.reduce((s, i) => s + i.quantity * i.unit_price_cents, 0));
  const lines = inv.invoice_items
    .map((i, n) => `${n + 1}. ${i.description}: ${i.quantity} x ${money(i.unit_price_cents)} = ${money(i.quantity * i.unit_price_cents)}`)
    .join('\n');
  const body = `Hello ${inv.bill_to_name ?? ''},

Invoice #${inv.invoice_number}

${lines}

Total: ${total}
Due: ${inv.due_date ?? 'on receipt'}

Thank you.`;
  const mail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(inv.bill_to_email ?? '')}&su=${encodeURIComponent(`Invoice #${inv.invoice_number}`)}&body=${encodeURIComponent(body)}`;

  const markSent = () =>
    updateInvoiceStatus(inv.id, 'sent').then(load).catch((err: Error) => setError(err.message));

  return (
    <>
      <div className="page-header">
        <h1>Invoice #{inv.invoice_number}</h1>
        <StatusSelect invoiceId={inv.id} current={inv.status} onChanged={load} />
      </div>
      <div className="card">
        <h2>Bill to</h2>
        <p>{inv.bill_to_name}<br />{inv.bill_to_address}<br />{inv.bill_to_email} · {inv.bill_to_phone}</p>
        <div className="row">
          <a className="btn btn-primary" href={mail} target="_blank" rel="noreferrer"
            onClick={() => setEmailed(true)}>Email invoice</a>
          {inv.status === 'draft' && (
            <>
              {emailed && <span className="muted">Did you send it?</span>}
              <button className="btn" onClick={markSent}>{emailed ? 'Yes, mark as sent' : 'Mark as sent'}</button>
            </>
          )}
        </div>
      </div>
      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Description</th><th className="num">Qty</th><th className="num">Price</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {inv.invoice_items.map((i) => (
              <tr key={i.id}>
                <td>{i.description}</td>
                <td className="num">{i.quantity}</td>
                <td className="num">{money(i.unit_price_cents)}</td>
                <td className="num">{money(i.quantity * i.unit_price_cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="row row-end"><span className="muted">Total</span><strong>{total}</strong></div>
      </div>
      <Link to="/invoices" className="btn btn-ghost">Back to invoices</Link>
    </>
  );
}