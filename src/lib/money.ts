import { DEFAULT_CURRENCY } from './config';

export const CURRENCIES = Array.from(new Set([DEFAULT_CURRENCY,
  'USD','INR','EUR','GBP','AED','SAR','QAR','KWD','AUD','NZD','CAD','SGD','HKD','JPY','CNY',
  'KRW','CHF','SEK','NOK','DKK','PLN','THB','MYR','IDR','PHP','VND','LKR','NPR','BDT','PKR',
  'ZAR','NGN','KES','EGP','TRY','BRL','MXN','ARS','ILS','RUB']));

const names = new Intl.DisplayNames(['en'], { type: 'currency' });
export const currencyLabel = (code: string) => `${code} · ${names.of(code)}`;
const KEY = 'invoice-tracker-currency';

// The chosen currency and its rate, remembered in this browser.
function readSaved(): { code: string; rate: number } {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '');
    if (s.base === DEFAULT_CURRENCY) return s;
  } catch { /* nothing saved yet */ }
  return { code: DEFAULT_CURRENCY, rate: 1 };
}
export const display = readSaved();

const format = (amount: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);

// Exact amount in your base currency.
export const formatBase = (cents: number) => format(cents / 100, DEFAULT_CURRENCY);

// Amount in the chosen currency. ≈ marks a conversion.
export function formatCents(cents: number): string {
  if (display.code === DEFAULT_CURRENCY) return formatBase(cents);
  return `≈ ${format((cents / 100) * display.rate, display.code)}`;
}

// Gets today's rate, saves it, and reloads the page.
export async function changeCurrency(code: string): Promise<void> {
  const res = await fetch(`https://open.er-api.com/v6/latest/${DEFAULT_CURRENCY}`);
  const data = await res.json();
  const rate = data.rates?.[code];
  if (!rate) throw new Error('Could not get the exchange rate.');
  localStorage.setItem(KEY, JSON.stringify({ base: DEFAULT_CURRENCY, code, rate }));
  window.location.reload();
}

// Converts a typed amount such as "125.5" or "1,250" into cents.
export function dollarsToCents(input: string): number {
  const cleaned = input.replace(/,/g, '').trim();
  const value = Number(cleaned);
  if (cleaned === '' || !Number.isFinite(value) || value < 0) {
    throw new Error(`"${input}" is not a valid amount.`);
  }
  return Math.round(value * 100);
}

// Same, but returns 0 for invalid input. Used for the live total.
export function safeDollarsToCents(input: string): number {
  try {
    return dollarsToCents(input);
  } catch {
    return 0;
  }
}

// Turns cents back into text for form inputs (12550 -> "125.50").
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}
// How many units of "code" equal 1 unit of your base currency.
export async function getRate(code: string): Promise<number> {
  const res = await fetch(`https://open.er-api.com/v6/latest/${DEFAULT_CURRENCY}`);
  const rate = (await res.json()).rates?.[code];
  if (!rate) throw new Error('Could not get the exchange rate.');
  return rate;
}