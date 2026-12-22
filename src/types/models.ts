import type { InvoiceStatus } from '../lib/config';

export interface Client {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price_cents: number;
}

// One row in the invoice list. The client name comes from a join, and the total from the totals view.
export interface InvoiceSummary {
  id: string;
  invoice_number: number;
  status: InvoiceStatus;
  due_date: string | null;
  created_at: string;
  clients: { name: string } | null;
  total_cents: number;
}

// Full invoice for the detail page.
export interface InvoiceDetail {
  id: string;
  invoice_number: number;
  status: InvoiceStatus;
  due_date: string | null;
  created_at: string;
  client_id: string;
    clients: { name: string; email: string | null; phone: string | null; address: string | null } | null;
  invoice_items: InvoiceItem[];
}

// The shape the editor sends to create_invoice.
export interface NewLineItem {
  description: string;
  quantity: number;
  unit_price_cents: number;
}