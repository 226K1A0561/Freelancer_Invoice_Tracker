import { supabase } from '../../lib/supabase';
import type { InvoiceStatus } from '../../lib/config';
import type { InvoiceDetail, InvoiceSummary, NewLineItem } from '../../types/models';

// List page: invoices with the client name and a calculated total.
export async function fetchInvoices(): Promise<InvoiceSummary[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('id, invoice_number, status, due_date, created_at, clients(name)')
    .order('invoice_number', { ascending: false });

  if (error) throw error;

  const invoices = (data ?? []) as unknown as Omit<InvoiceSummary, 'total_cents'>[];
  if (invoices.length === 0) return [];

  // Totals come from the invoice_totals view, which sums the items in the database.
  const { data: totals, error: totalsError } = await supabase
    .from('invoice_totals')
    .select('invoice_id, total_cents')
    .in('invoice_id', invoices.map((i) => i.id));

  if (totalsError) throw totalsError;

  const totalById = new Map((totals ?? []).map((t) => [t.invoice_id, t.total_cents]));

  return invoices.map((invoice) => ({
    ...invoice,
    total_cents: totalById.get(invoice.id) ?? 0,
  }));
}

// Detail page: one invoice with its client and line items.
export async function fetchInvoice(id: string): Promise<InvoiceDetail> {
  const { data, error } = await supabase
    .from('invoices')
    .select(
      'id, invoice_number, status, due_date, created_at, client_id, clients(name, email), invoice_items(id, invoice_id, description, quantity, unit_price_cents)'
    )
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as unknown as InvoiceDetail;
}

// Creates an invoice through the create_invoice database function.
// Returns the new invoice's id.
export async function createInvoice(input: {
  clientId: string;
  dueDate: string | null;
  items: NewLineItem[];
}): Promise<string> {
  const { data, error } = await supabase.rpc('create_invoice', {
    p_client_id: input.clientId,
    p_due_date: input.dueDate,
    p_items: input.items,
  });

  if (error) throw error;
  return data as string;
}

// Changes status. The database trigger rejects invalid moves, and its message is shown as-is.
export async function updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<void> {
  const { error } = await supabase.from('invoices').update({ status }).eq('id', id);
  if (error) throw error;
}