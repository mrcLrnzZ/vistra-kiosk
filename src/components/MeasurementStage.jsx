import clsx from 'clsx';
import { TriangleAlert } from 'lucide-react';
import PulseMark from './PulseMark';
import { readingParts } from '../lib/sensors';

function Choices({ choices, selected }) {
  return (
    <div className="mt-10 flex gap-6">
      {choices.map(({ label, run }, index) => (
        <button
          key={label}
          type="button"
          onClick={run}
          aria-pressed={index === selected}
          className={clsx(
            'rounded-full px-12 py-6 text-4xl font-bold transition-all duration-300',
            index === selected ? 'scale-105 bg-brand text-white shadow-xl shadow-teal-700/30' : 'bg-slate-100 text-soft',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** The live reading, its result, or what went wrong. */
export default function MeasurementStage({ sensor, flow, choices }) {
  const { phase } = flow;
  const Icon = sensor.icon;

  return (
    <section className="h-full px-20 pb-4 pt-1">
      <div className="grid h-full animate-rise grid-cols-[1fr_30rem] items-center gap-16 rounded-[3rem] border border-white bg-white/80 px-20 shadow-2xl shadow-teal-900/10">
      <div key={phase} className="animate-fade">
        <p className={clsx('text-4xl font-bold', sensor.color.text)}>{sensor.label}</p>

        {phase === 'measuring' && (
          <div role="status">
            <h1 className="mt-4 text-7xl font-extrabold leading-[1.05] tracking-tight">{flow.live.title}</h1>
            <p className="mt-7 text-4xl leading-snug text-soft">{flow.live.detail}</p>
          </div>
        )}

        {phase === 'result' && (
          <>
            <div className={clsx('mt-4 flex flex-wrap gap-x-14 font-extrabold tabular-nums tracking-tight', sensor.color.text)}>
              {readingParts(sensor.id, flow.result).map(({ number, unit }) => (
                <p key={unit} className="whitespace-nowrap">
                  <span className="text-[10rem] leading-none">{number}</span>
                  <span className="ml-4 text-5xl font-semibold tracking-normal">{unit}</span>
                </p>
              ))}
            </div>
            <Choices choices={choices} selected={flow.choice} />
          </>
        )}

        {phase === 'error' && (
          <div role="alert">
            <h1 className="mt-4 text-7xl font-extrabold leading-[1.05] tracking-tight">{flow.error.title}</h1>
            <p className="mt-7 text-4xl leading-snug text-soft">{flow.error.detail}</p>
            <Choices choices={choices} selected={flow.choice} />
          </div>
        )}
      </div>

      <PulseMark active={phase === 'measuring'} className="h-[30rem] w-[30rem]">
        {phase === 'error' && <TriangleAlert className="h-44 w-44 text-care" strokeWidth={1.25} />}
        {phase === 'result' && <Icon className="h-56 w-56 animate-fade" />}
      </PulseMark>
      </div>
    </section>
  );
}
