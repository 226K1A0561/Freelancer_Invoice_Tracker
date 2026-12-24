import { supabase } from '../../lib/supabase';
import type { Client } from '../../types/models';

export async function fetchClients(): Promise<Client[]> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('name', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Client[];
}

// Creates a client when there is no id, updates it when there is one.
export async function saveClient(input: {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}): Promise<void> {
  const { id, ...fields } = input;

  const result = id
    ? await supabase.from('clients').update(fields).eq('id', id)
    : await supabase.from('clients').insert(fields);

  if (result.error) throw result.error;
}

export async function removeClient(id: string): Promise<void> {
  const { error } = await supabase.from('clients').delete().eq('id', id);

  // 23503 is Postgres' "foreign key violation": the client still has invoices.
  if (error?.code === '23503') {
    throw new Error('This client has invoices and cannot be deleted.');
  }
  if (error) throw error;
}