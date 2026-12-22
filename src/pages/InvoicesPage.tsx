import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { INVOICE_STATUSES, STATUS_LABELS, type InvoiceStatus } from '../lib/config';
import { fetchInvoices } from '../features/invoices/api';
import InvoiceList from '../features/invoices/InvoiceList';
import type { InvoiceSummary } from '../types/models';

type Filter = InvoiceStatus | 'all';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInvoices()
      .then(setInvoices)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Could not load invoices.'))
      .finally(() => setLoading(false));
  }, []);

  const filters: Filter[] = ['all', ...INVOICE_STATUSES];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Invoices</h1>
          <p className="muted" style={{ margin: 0 }}>Track what you have sent and what has been paid.</p>
        </div>
        <Link to="/invoices/new" className="btn btn-primary">New invoice</Link>
      </div>

      <div className="row" style={{ marginBottom: '1rem' }}>
        {filters.map((f) => (
          <button key={f}
            className={`btn btn-small ${filter === f ? 'btn-primary' : ''}`}
            onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {loading
        ? <p className="muted">Loading invoices...</p>
        : <InvoiceList invoices={invoices} statusFilter={filter} />}
    </>
  );
}