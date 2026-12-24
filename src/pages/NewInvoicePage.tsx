import { useEffect, useState } from 'react';
import { fetchClients } from '../features/clients/api';
import InvoiceEditor from '../features/invoices/InvoiceEditor';
import EmptyState from '../components/EmptyState';
import { Link } from 'react-router-dom';
import type { Client } from '../types/models';

export default function NewInvoicePage() {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchClients()
      .then(setClients)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Could not load clients.'));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!clients) return <p className="muted">Loading...</p>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>New invoice</h1>
          <p className="muted" style={{ margin: 0 }}>Pick a client and add what you worked on.</p>
        </div>
      </div>

      {clients.length === 0 ? (
        <EmptyState>
          You need a client first. <Link to="/clients">Add a client</Link>
        </EmptyState>
      ) : (
        <InvoiceEditor clients={clients} />
      )}
    </>
  );
}