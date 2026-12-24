// Must match the currencies the database allows.
export const INVOICE_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];

export const formatMoney = (cents: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(cents / 100);