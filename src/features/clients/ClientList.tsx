import type { Client } from '../../types/models';
import EmptyState from '../../components/EmptyState';

interface Props {
  clients: Client[];
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}

export default function ClientList({ clients, onEdit, onDelete }: Props) {
  if (clients.length === 0) {
    return <EmptyState>No clients yet. Add your first client to start invoicing.</EmptyState>;
  }

  return (
    <div className="card table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id}>
              <td><span className="avatar">{client.name[0]}</span>{client.name}</td>
              <td className="muted">{client.email ?? '-'}</td>
              <td className="row row-end">
                <button className="btn btn-ghost btn-small" onClick={() => onEdit(client)}>Edit</button>
                <button className="btn btn-ghost btn-small btn-danger" onClick={() => onDelete(client)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}