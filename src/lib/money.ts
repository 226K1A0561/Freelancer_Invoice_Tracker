import { DEFAULT_CURRENCY } from './config';

// Shows 12550 as "$125.50" (or the currency set in VITE_CURRENCY).
export function formatCents(cents: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: DEFAULT_CURRENCY,
  }).format(cents / 100);
}

// Converts a typed amount such as "125.5" or "1,250" into cents (12550 or 125000).
// Throws if the value is not a valid positive amount.
export function dollarsToCents(input: string): number {
  const cleaned = input.replace(/,/g, '').trim();
  const value = Number(cleaned);
  if (cleaned === '' || !Number.isFinite(value) || value < 0) {
    throw new Error(`"${input}" is not a valid amount.`);
  }
  return Math.round(value * 100);
}

// Same as dollarsToCents, but returns 0 for invalid input. Used for the live total preview.
export function safeDollarsToCents(input: string): number {
  try {
    return dollarsToCents(input);
  } catch {
    return 0;
  }
}

// Turns a stored cents value back into a number for form inputs (12550 -> "125.50").
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}
