import clsx from 'clsx';

// The logo's broken ring and pulse line, used as the measuring animation.
const RING = 2 * Math.PI * 92;

export default function PulseMark({ active = false, children, className }) {
  return (
    <div className={clsx('relative grid place-items-center', className)}>
      <svg viewBox="0 0 200 200" fill="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle
          cx="100" cy="100" r="92" stroke="#2DD4BF" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={`${RING / 4 - 18} 18`}
          className={clsx(active && 'animate-turn')}
        />
        {active && (
          <path
            d="M22 100h32l9-13 13 26 21-62 18 98 16-60 9 11h38"
            pathLength="1" stroke="#0F766E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
            className="animate-trace"
          />
        )}
      </svg>
      {children}
    </div>
  );
}
