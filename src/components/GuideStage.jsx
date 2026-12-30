import clsx from 'clsx';
import SensorDemo from './SensorDemo';
import { isWatched } from '../lib/guide';

export const DEMO_MS = 4000; // one loop of the animations in SensorDemo.css

/** Animated preparation for one sensor. The sensor itself is still off. */
export default function GuideStage({ sensor, guide }) {
  const { step } = guide;
  const { title, text } = sensor.steps[step];
  const watched = isWatched(guide);
  const last = step === sensor.steps.length - 1;

  return (
    <section className="h-full px-20 pb-4 pt-1">
      <div className="grid h-full animate-rise grid-cols-[1fr_56rem] items-center gap-14 rounded-[3rem] border border-white bg-white/80 py-6 pl-16 pr-6 shadow-2xl shadow-teal-900/10">
        <div>
          <p className={clsx('text-4xl font-bold', sensor.color.text)}>{sensor.label}</p>
          <div className="mt-6 flex gap-3" role="img" aria-label={`Step ${step + 1} of ${sensor.steps.length}`}>
            {sensor.steps.map((item, index) => (
              <span key={item.title} className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
                {index <= Math.max(step, guide.watched) && (
                  <span
                    className={clsx('block h-full rounded-full bg-brand', index === step && !watched && 'demo-watch')}
                    style={{ animationDuration: `${DEMO_MS}ms` }}
                  />
                )}
              </span>
            ))}
          </div>
          <div key={step} className="animate-fade">
            <h1 className="mt-10 text-7xl font-extrabold leading-[1.05] tracking-tight">{title}</h1>
            <p className="mt-6 text-4xl leading-snug text-soft">{text}</p>
          </div>
          <p className="mt-10 min-h-[5.5rem] text-3xl font-bold leading-snug text-brand" role="status">
            {!watched ? 'Watch how it works' : last ? 'Ready? Point up to start the reading.' : 'Your turn. Point up when you have done it.'}
          </p>
        </div>
        <div key={step} className={clsx('h-full min-h-0 animate-fade rounded-[2.5rem] p-6', sensor.color.wash)}>
          <SensorDemo sensorId={sensor.id} step={step} label={text} />
        </div>
      </div>
    </section>
  );
}
