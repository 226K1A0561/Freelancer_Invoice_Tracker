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

export interface InvoiceSummary {
  id: string;
  invoice_number: number;
  status: InvoiceStatus;
  currency: string;
  due_date: string | null;
  created_at: string;
  clients: { name: string } | null;
  total_cents: number;
}

export interface InvoiceDetail {
  id: string;
  invoice_number: number;
  status: InvoiceStatus;
  currency: string;
  due_date: string | null;
  bill_to_name: string | null;
  bill_to_email: string | null;
  bill_to_address: string | null;
  bill_to_phone: string | null;
  invoice_items: InvoiceItem[];
}

export interface NewLineItem {
  description: string;
  quantity: number;
  unit_price_cents: number;
}