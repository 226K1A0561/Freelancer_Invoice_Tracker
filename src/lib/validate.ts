export const COUNTRIES = [
  { code: '+91', name: 'India', digits: 10 },
  { code: '+1', name: 'US/Canada', digits: 10 },
  { code: '+44', name: 'UK', digits: 10 },
  { code: '+971', name: 'UAE', digits: 9 },
  { code: '+966', name: 'Saudi Arabia', digits: 9 },
  { code: '+65', name: 'Singapore', digits: 8 },
  { code: '+61', name: 'Australia', digits: 9 },
];

// Splits "+91 9876543210" into its code and number.
export function splitPhone(value: string): [string, string] {
  const [code, number] = value.includes(' ') ? value.split(' ') : ['+91', value.replace(/\D/g, '')];
  return [code, number];
}

// Returns an error message, or '' if the number is fine.
export function phoneError(value: string): string {
  const [code, number] = splitPhone(value);
  const country = COUNTRIES.find((c) => c.code === code);
  if (!country || number.length !== country.digits) return `Enter exactly ${country?.digits ?? 10} digits.`;
  if (code === '+91' && !/^[6-9]/.test(number)) return 'Indian mobile numbers start with 6, 7, 8 or 9.';
  return '';
}

const TYPOS = ['gmial.com', 'gmai.com', 'gamil.com', 'gmail.co', 'yaho.com', 'hotmial.com', 'outlok.com'];

// Checks the format, common typos, and that the domain can receive email.
export async function emailError(email: string): Promise<string> {
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return 'Enter a valid email address.';
  const domain = email.split('@')[1].toLowerCase();
  if (TYPOS.includes(domain)) return `"${domain}" looks like a typo.`;
  try {
    const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`);
    const data = await res.json();
    const ok = data.Answer?.some((a: { type: number; data: string }) => a.type === 15 && a.data !== '0 .');
    return ok ? '' : `"${domain}" cannot receive email.`;
  } catch {
    return 'Could not check the email domain. Try again.';
  }
}