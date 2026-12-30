import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import GuideStage, { DEMO_MS } from '../components/GuideStage';
import MeasurementStage from '../components/MeasurementStage';
import Overlay from '../components/Overlay';
import { useGestureActions } from '../gestures/gestureStore';
import { advance, goBack, isWatched, markWatched, startGuide } from '../lib/guide';
import { readingParts, SENSORS } from '../lib/sensors';
import { getStatusMessage, isNotInstalled, measure } from '../services/sensorService';
import { speak, stopSpeaking } from '../services/voiceService';

const nextToMeasure = (measurements) => {
  const index = SENSORS.findIndex(({ id }) => !measurements[id] && !isNotInstalled(id));
  return index === -1 ? 0 : index;
};

export default function HealthCheckScreen({ measurements, onSave, onMeasuringChange, onComplete, onExit }) {
  const [selected, setSelected] = useState(() => nextToMeasure(measurements));
  // null, or { phase: guide | measuring | result | error, guide, live, result, error, choice }
  const [flow, setFlow] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const controller = useRef(null);

  const sensor = SENSORS[selected];
  const count = SENSORS.filter(({ id }) => measurements[id]).length;

  useEffect(() => {
    onMeasuringChange(flow?.phase === 'measuring');
  }, [flow?.phase, onMeasuringChange]);

  useEffect(() => () => {
    controller.current?.abort();
    onMeasuringChange(false);
    stopSpeaking();
  }, [onMeasuringChange]);

  // Each guide step unlocks "continue" once its animation has played through.
  const guide = flow?.phase === 'guide' ? flow.guide : null;
  const guideStep = guide?.step;
  const watching = guide !== null && !isWatched(guide);
  useEffect(() => {
    if (!watching) return undefined;
    const timer = setTimeout(() => {
      setFlow((current) => (current?.guide ? { ...current, guide: markWatched(current.guide) } : current));
    }, DEMO_MS);
    return () => clearTimeout(timer);
  }, [watching, guideStep]);

  const showStep = (next) => {
    setFlow({ phase: 'guide', guide: next });
    const { title, text } = sensor.steps[next.step];
    const last = next.step === sensor.steps.length - 1;
    speak(`${title}. ${text} ${last ? 'Point up to start the reading.' : 'Then point up.'}`);
  };

  const prepare = () => showStep(startGuide());


  const close = () => {
    controller.current?.abort();
    stopSpeaking();
    setFlow(null);
  };

  const start = async () => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    stopSpeaking();
    setFlow({ phase: 'measuring', live: getStatusMessage(sensor.id, 'waiting') });
    try {
      const result = await measure(
        sensor.id,
        (phase) => setFlow({ phase: 'measuring', live: getStatusMessage(sensor.id, phase) }),
        current.signal,
      );
      setFlow({ phase: 'result', result, choice: 0 });
      speak(`${sensor.saved} Thumbs up to save it.`);
    } catch (error) {
      if (current.signal.aborted) return;
      setFlow({ phase: 'error', error, choice: error.code === 'not_installed' ? 1 : 0 });
      speak(`${error.title}. ${error.detail}`);
    }
  };

  // The only way from the guide to the sensor: every step finished.
  const continueGuide = () => {
    const next = advance(guide, sensor.steps.length);
    if (next === null) start();
    else if (next !== guide) showStep(next);
  };

  const save = () => {
    const next = { ...measurements, [sensor.id]: flow.result };
    onSave(sensor.id, flow.result);
    close();
    if (SENSORS.every(({ id }) => next[id])) onComplete();
    else setSelected(nextToMeasure(next));
  };

  const skip = () => {
    close();
    const order = SENSORS.map((_, i) => (selected + 1 + i) % SENSORS.length);
    setSelected(order.find((i) => !measurements[SENSORS[i].id] && !isNotInstalled(SENSORS[i].id)) ?? selected);
  };

  const move = (step) => setSelected((selected + step + SENSORS.length) % SENSORS.length);
  const toggleChoice = () => setFlow({ ...flow, choice: 1 - flow.choice });

  // Swipe moves, thumbs up chooses, point up goes forward, thumbs down goes back. Everywhere.
  let choices = [];
  let actions;
  if (leaving) {
    actions = [
      { gesture: 'Back', label: 'Stay here', run: () => setLeaving(false) },
      { gesture: 'Select', label: 'Erase and exit', run: onExit, primary: true },
    ];
  } else if (!flow) {
    actions = [
      { gesture: 'Back', label: 'Exit', run: count > 0 ? () => setLeaving(true) : onExit },
      { gesture: 'Previous', label: 'Move', run: () => move(-1) },
      { gesture: 'Select', label: measurements[sensor.id] ? 'Measure again' : 'Measure', run: prepare, primary: true },
      { gesture: 'Next', label: 'Move', run: () => move(1) },
      count > 0 && { gesture: 'Continue', label: 'See results', run: onComplete },
    ].filter(Boolean);
  } else if (guide) {
    const last = guide.step === sensor.steps.length - 1;
    const previous = { gesture: 'Previous', label: 'Previous step', run: () => showStep(goBack(guide)) };
    const forward = { gesture: 'Continue', label: last ? 'Start reading' : 'Done, next', run: continueGuide, primary: true };
    actions = [
      { gesture: 'Back', label: 'Cancel', run: close },
      ...(guide.step > 0 ? [previous] : []),
      ...(watching ? [] : [forward]),
    ];
  } else if (flow.phase === 'measuring') {
    actions = [{ gesture: 'Back', label: 'Stop', run: close }];
  } else {
    const failed = flow.phase === 'error';
    choices = failed
      ? [{ label: 'Try again', run: start }, { label: 'Skip it', run: skip }]
      : [{ label: 'Save reading', run: save }, { label: 'Measure again', run: start }];
    actions = [
      { gesture: 'Back', label: failed ? 'Back to list' : 'Discard', run: close },
      { gesture: 'Previous', label: 'Other option', run: toggleChoice },
      { gesture: 'Select', label: choices[flow.choice].label, run: choices[flow.choice].run, primary: true },
      { gesture: 'Next', label: 'Other option', run: toggleChoice },
      { gesture: 'Continue', label: choices[0].label, run: choices[0].run, hidden: true },
    ];
  }
  useGestureActions(actions);

  if (guide) return <GuideStage sensor={sensor} guide={guide} />;
  if (flow) return <MeasurementStage sensor={sensor} flow={flow} choices={choices} />;

  return (
    <section className="flex h-full flex-col px-20 pb-6 pt-2">
      <header className="flex items-end justify-between">
        <h1 className="text-6xl font-extrabold tracking-tight">What would you like to measure?</h1>
        <div className="w-[26rem]">
          <p className="text-right text-3xl font-bold text-brand">{count} of {SENSORS.length} done</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-brand transition-[width] duration-700 ease-out" style={{ width: `${(count / SENSORS.length) * 100}%` }} />
          </div>
        </div>
      </header>

      <div className="mt-10 grid min-h-0 flex-1 grid-cols-4 gap-10">
        {SENSORS.map((item, index) => {
          const active = index === selected;
          const result = measurements[item.id];
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => (active ? prepare() : setSelected(index))}
              className={clsx(
                'relative flex min-w-0 flex-col items-center justify-center rounded-[2.5rem] px-7 py-6 text-center transition-all duration-500 ease-out',
                active ? `z-10 scale-105 bg-white ring-4 ${item.color.glow}` : 'border border-white bg-white/65 shadow-lg shadow-slate-900/5',
              )}
            >
              {result && (
                <span className="absolute right-6 top-6 grid h-12 w-12 animate-fade place-items-center rounded-full bg-brand text-white">
                  <Check className="h-8 w-8" strokeWidth={3} aria-label="Done" />
                </span>
              )}
              <span className={clsx('grid h-36 w-36 shrink-0 place-items-center rounded-full', item.color.wash)}>
                <Icon className="h-24 w-24" />
              </span>
              <span className="mt-6 block text-[2.5rem] font-bold leading-tight">{item.label}</span>
              {result ? (
                <span className={clsx('mt-4 block font-extrabold tabular-nums leading-tight', item.color.text)}>
                  {readingParts(item.id, result).map(({ id, number, unit }) => (
                    <span key={id} className="block whitespace-nowrap">
                      <span className="text-5xl">{number}</span> <span className="text-2xl">{unit}</span>
                    </span>
                  ))}
                </span>
              ) : (
                <span className="mt-4 block text-[1.65rem] leading-snug text-soft">
                  {isNotInstalled(item.id) ? 'Not available yet' : item.summary}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {leaving && <Overlay title="Exit and erase your readings?" detail="They have not been saved to your phone." />}
    </section>
  );
}
