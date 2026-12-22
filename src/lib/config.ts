// Every app-wide constant lives here. Change it once, and the whole app follows.

export const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'Invoice Tracker';
export const DEFAULT_CURRENCY = import.meta.env.VITE_CURRENCY ?? 'USD';

// The four statuses an invoice can have. This list must match the database check constraint.
export const INVOICE_STATUSES = ['draft', 'sent', 'paid', 'overdue'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

// Human-readable labels shown in the UI.
export const STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  paid: 'Paid',
  overdue: 'Overdue',
};

// Which status a user may move to from each current status.
// This mirrors the trigger in 20260101000004_triggers.sql. The database is the real rule.
export const STATUS_TRANSITIONS: Record<InvoiceStatus, InvoiceStatus[]> = {
  draft: ['sent'],
  sent: ['paid', 'overdue'],
  overdue: ['paid'],
  paid: [],
};