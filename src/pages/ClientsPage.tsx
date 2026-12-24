import { useCallback, useEffect, useState } from 'react';
import { fetchClients, removeClient } from '../features/clients/api';
import ClientForm from '../features/clients/ClientForm';
import ClientList from '../features/clients/ClientList';
import type { Client } from '../types/models';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Client | 'new' | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setClients(await fetchClients());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load clients.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(client: Client) {
    if (!window.confirm(`Delete ${client.name}?`)) return;
    try {
      await removeClient(client.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the client.');
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p className="muted" style={{ margin: 0 }}>People and companies you invoice.</p>
        </div>
        {editing === null && (
          <button className="btn btn-primary" onClick={() => setEditing('new')}>New client</button>
        )}
      </div>

      {editing !== null && (
        <ClientForm
          client={editing === 'new' ? undefined : editing}
          onSaved={() => { setEditing(null); load(); }}
          onCancel={() => setEditing(null)}
        />
      )}

      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">Loading clients...</p> : (
        <ClientList clients={clients} onEdit={setEditing} onDelete={handleDelete} />
      )}
    </>
  );
}