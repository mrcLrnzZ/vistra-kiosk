// Sensor symbols, drawn in the same outlined style as the tutorial character.

const INK = '#1E293B';
const SKIN = '#FFC79A';

function Icon({ className, children }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** A person measured against a ruler. */
export function HeightIcon({ className }) {
  return (
    <Icon className={className}>
      <rect x="42" y="4" width="15" height="56" rx="4" fill="#3B82F6" />
      <path d="M42 14h6M42 23h9M42 32h6M42 41h9M42 50h6" stroke="#fff" />
      <rect x="42" y="4" width="15" height="56" rx="4" />
      <path d="M8 6h28" stroke="#3B82F6" strokeWidth="3.5" strokeDasharray="5 5" />
      <path d="M12 60V41c-3-1-4-3-4-6 0-6 5-10 13-10s13 4 13 10c0 3-1 5-4 6v19h-7V47h-4v13z" fill="#BFDBFE" />
      <circle cx="21" cy="19" r="8" fill={SKIN} />
      <path d="M13 18c0-10 16-10 16 0-4-3-10-4-16 0z" fill={INK} />
    </Icon>
  );
}

/** A platform scale with its dial. */
export function WeightIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M12 57v3M52 57v3" strokeWidth="5" />
      <rect x="5" y="7" width="54" height="50" rx="12" fill="#6366F1" />
      <path d="M15 31a17 17 0 0 1 34 0z" fill="#fff" />
      <path d="M20 26l2.500 1.500M26 19.500l1.500 2.500M44 26l-2.500 1.500" strokeWidth="2" />
      <path d="M32 31l6-10" stroke="#F43F5E" strokeWidth="3.500" />
      <circle cx="32" cy="31" r="2.500" fill={INK} />
      <ellipse cx="24" cy="45" rx="4.500" ry="6.500" fill="#C7D2FE" />
      <ellipse cx="40" cy="45" rx="4.500" ry="6.500" fill="#C7D2FE" />
    </Icon>
  );
}

const HAND = ['M12 34V21', 'M19 32V14', 'M26 32V13', 'M33 34V19', 'M8 47L4.500 39'];

/** An open hand beside a thermometer. */
export function TemperatureIcon({ className }) {
  return (
    <Icon className={className}>
      {HAND.map((d) => <path key={`o${d}`} d={d} strokeWidth="10" />)}
      <path d="M8 32h29v14c0 8-6 14-14 14S8 54 8 46z" fill={SKIN} />
      {HAND.map((d) => <path key={d} d={d} stroke={SKIN} strokeWidth="5" />)}
      <path d="M12 34h21v11c0 6-4 10-10 10s-11-4-11-10z" fill={SKIN} stroke="none" />
      <path d="M44 38V11a6 6 0 0 1 12 0v27a11 11 0 1 1-12 0z" fill="#fff" />
      <path d="M50 21v26" stroke="#F97316" strokeWidth="5" />
      <circle cx="50" cy="47" r="6" fill="#F97316" stroke="none" />
    </Icon>
  );
}

/** A heart with its pulse, and an oxygen bubble. */
export function HeartOxygenIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M29 57C8 43 3 33 3 23 3 13 10 7 17 7c5 0 9 2 12 7 3-5 7-7 12-7 7 0 14 6 14 16 0 10-5 20-26 34z" fill="#F43F5E" />
      <path d="M4 30h12l4-8 7 17 5-13 3 4h8" stroke="#fff" strokeWidth="3.500" />
      <circle cx="49" cy="47" r="13" fill="#E0F2FE" />
      <circle cx="46" cy="46" r="4.500" stroke="#0369A1" strokeWidth="3" />
      <path d="M53 48.500c1-2 4-1.500 4 .5 0 1.500-2 2.500-4 4.500h4.500" stroke="#0369A1" strokeWidth="2" />
    </Icon>
  );
}
