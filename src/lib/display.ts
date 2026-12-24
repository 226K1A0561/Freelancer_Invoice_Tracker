import { formatMoney } from './format';

export const DISPLAY_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SAR', 'AUD', 'CAD', 'SGD', 'JPY'];
export const displayCurrency = localStorage.getItem('display-currency') ?? 'INR';

// Today's rates, loaded once when the app opens.
const rates: Record<string, number> = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(5000) })
  .then((res) => res.json())
  .then((data) => data.rates ?? {})
  .catch(() => ({}));

// Converts cents into the chosen currency. null means no rate is available.
export function convert(cents: number, from: string): number | null {
  if (from === displayCurrency) return cents;
  if (!rates[from] || !rates[displayCurrency]) return null;
  return Math.round((cents / rates[from]) * rates[displayCurrency]);
}

export function showMoney(cents: number, from: string): string {
  const value = convert(cents, from);
  if (value === null) return formatMoney(cents, from);
  return (from === displayCurrency ? '' : '≈ ') + formatMoney(value, displayCurrency);
}

export function changeDisplayCurrency(code: string) {
  localStorage.setItem('display-currency', code);
  window.location.reload();
}
