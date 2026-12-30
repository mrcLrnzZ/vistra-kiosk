import { useEffect } from 'react';
import clsx from 'clsx';
import { useGestureActions } from '../gestures/gestureStore';
import { readingParts, SENSORS } from '../lib/sensors';
import { assess, VITAL_LABELS } from '../lib/vitals';
import { speak, stopSpeaking } from '../services/voiceService';

const BMI_MIN = 15;
const BMI_MAX = 40;
const BMI_BANDS = [
  { label: 'Under', from: 15, to: 18.5, color: 'bg-blue-400' },
  { label: 'Normal', from: 18.5, to: 25, color: 'bg-green-400' },
  { label: 'Over', from: 25, to: 30, color: 'bg-yellow-400' },
  { label: 'Obese', from: 30, to: 40, color: 'bg-red-400' },
];

function BmiScale({ bmi }) {
  const position = Math.max(0, Math.min(1, (bmi.value - BMI_MIN) / (BMI_MAX - BMI_MIN))) * 100;
  return (
    <div>
      <p className="flex items-baseline justify-between text-3xl font-semibold">
        <span>Body mass index</span>
        <span className="text-5xl font-bold tabular-nums">{bmi.value.toFixed(1)}</span>
      </p>
      <div className="relative mt-6 flex h-5 gap-1">
        {BMI_BANDS.map(({ label, from, to, color }) => (
          <div key={label} className={clsx('rounded-full', color)} style={{ flex: to - from }} />
        ))}
        <span className="absolute -top-2 h-9 w-2.5 -translate-x-1/2 rounded-full bg-ink ring-4 ring-white" style={{ left: `${position}%` }} />
      </div>
      <div className="mt-3 flex gap-1 text-xl text-soft">
        {BMI_BANDS.map(({ label, from, to }) => <span key={label} style={{ flex: to - from }}>{label}</span>)}
      </div>
    </div>
  );
}

const HEADLINES = {
  attention: 'Please see the clinic nurse',
  ok: 'These readings are in the usual range',
  none: 'Your readings are ready',
};

export default function SummaryScreen({ measurements, onNext, onBack }) {
  const { tone, flags, missing, bmi } = assess(measurements);
  const flagged = new Set(flags.map(({ id }) => id));

  useEffect(() => {
    speak(`${HEADLINES[tone]}. Point up to get your QR code.`);
    return stopSpeaking;
  }, [tone]);

  useGestureActions([
    { gesture: 'Back', label: 'Measure more', run: onBack },
    { gesture: 'Continue', label: 'Get QR code', run: onNext, primary: true },
  ]);

  return (
    <section className="grid h-full grid-cols-[1.15fr_1fr] gap-10 px-20 pb-4 pt-1">
      <div className="flex min-h-0 flex-col rounded-[2.5rem] border border-white bg-white/80 px-12 py-7 shadow-xl shadow-teal-900/10">
        <h1 className="text-6xl font-extrabold tracking-tight">Your results</h1>
        <dl className="mt-3 flex min-h-0 flex-1 flex-col divide-y divide-line">
          {SENSORS.map(({ id, icon: Icon, label, color }) => {
            const result = measurements[id];
            const parts = result ? readingParts(id, result) : [];
            return (
              <div key={id} className="flex flex-1 items-center gap-8">
                <span className={clsx('grid h-20 w-20 shrink-0 place-items-center rounded-full', color.wash, !result && 'opacity-50')}>
                  <Icon className="h-14 w-14" />
                </span>
                <dt className="flex-1 text-4xl font-semibold leading-tight">
                  {label}
                  {parts.some((part) => flagged.has(part.id)) && <span className="mt-1 block text-2xl font-semibold text-care">Outside the usual range</span>}
                </dt>
                <dd className="text-right font-bold tabular-nums leading-tight">
                  {result
                    ? parts.map(({ id: part, number, unit }) => (
                        <span key={part} className={clsx('block whitespace-nowrap', flagged.has(part) && 'text-care')}>
                          <span className="text-5xl">{number}</span> <span className="text-3xl font-semibold">{unit}</span>
                        </span>
                      ))
                    : <span className="text-3xl font-normal text-soft">Not measured</span>}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      <div className="flex min-h-0 flex-col gap-6">
        <div className={clsx(
          'flex flex-1 flex-col justify-center rounded-[2.5rem] border border-white px-12 py-7 shadow-xl shadow-teal-900/10',
          tone === 'attention' ? 'bg-care-wash text-care' : 'bg-brand-wash text-brand-deep',
        )}>
          <h2 className="text-5xl font-extrabold leading-[1.08] tracking-tight">{HEADLINES[tone]}</h2>
          {flags.length > 0 && (
            <ul className="mt-5 space-y-2.5 text-3xl leading-snug">
              {flags.map(({ text }) => <li key={text}>{text}</li>)}
            </ul>
          )}
          {missing.length > 0 && (
            <p className="mt-5 text-2xl leading-snug opacity-90">
              Not measured, so not included: {missing.map((id) => VITAL_LABELS[id].toLowerCase()).join(', ')}.
            </p>
          )}
        </div>
        {bmi && <div className="rounded-[2.5rem] border border-white bg-white/80 px-10 py-7 shadow-xl shadow-teal-900/10"><BmiScale bmi={bmi} /></div>}
      </div>
    </section>
  );
}
