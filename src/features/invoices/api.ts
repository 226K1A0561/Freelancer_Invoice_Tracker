import { supabase } from '../../lib/supabase';
import type { InvoiceStatus } from '../../lib/config';
import type { InvoiceDetail, InvoiceSummary, NewLineItem } from '../../types/models';

export async function fetchInvoices(): Promise<InvoiceSummary[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('id, invoice_number, status, currency, due_date, created_at, clients(name)')
    .order('invoice_number', { ascending: false });
  if (error) throw error;

  const { data: totals, error: totalsError } = await supabase
    .from('invoice_totals')
    .select('invoice_id, total_cents');
  if (totalsError) throw totalsError;

  const byId = new Map((totals ?? []).map((t) => [t.invoice_id, t.total_cents]));
  return (data as unknown as InvoiceSummary[]).map((i) => ({ ...i, total_cents: byId.get(i.id) ?? 0 }));
}

export async function fetchInvoice(id: string): Promise<InvoiceDetail> {
  const { data, error } = await supabase
    .from('invoices')
    .select('id, invoice_number, status, currency, due_date, bill_to_name, bill_to_email, bill_to_address, bill_to_phone, invoice_items(id, invoice_id, description, quantity, unit_price_cents)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as unknown as InvoiceDetail;
}

export async function createInvoice(input: {
  clientId: string;
  dueDate: string | null;
  currency: string;
  items: NewLineItem[];
}): Promise<string> {
  const { data, error } = await supabase.rpc('create_invoice', {
    p_client_id: input.clientId,
    p_due_date: input.dueDate,
    p_items: input.items,
    p_currency: input.currency,
  });
  if (error) throw error;
  return data as string;
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<void> {
  const { error } = await supabase.from('invoices').update({ status }).eq('id', id);
  if (error) throw error;
}