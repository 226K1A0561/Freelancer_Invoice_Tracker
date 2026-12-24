import { COUNTRIES, splitPhone } from '../lib/validate';

interface Props { value: string; onChange: (value: string) => void; required?: boolean; }

export default function PhoneInput({ value, onChange, required }: Props) {
  const [code, number] = splitPhone(value);
  const digits = COUNTRIES.find((c) => c.code === code)?.digits ?? 10;

  return (
    <div className="field">Contact number
      <div style={{ display: 'flex', gap: '.5rem' }}>
        <select className="select" style={{ width: 130 }} aria-label="Country code" value={code}
          onChange={(e) => onChange(`${e.target.value} ${number}`)}>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.code} {c.name}</option>)}
        </select>
        <input className="input" type="tel" inputMode="numeric" aria-label="Phone number" required={required}
          maxLength={digits} placeholder={`${digits} digits`} value={number}
          onChange={(e) => onChange(`${code} ${e.target.value.replace(/\D/g, '')}`)} />
      </div>
    </div>
  );
}