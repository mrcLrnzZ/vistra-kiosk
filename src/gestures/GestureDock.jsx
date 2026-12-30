import clsx from 'clsx';
import GestureIcon from './GestureIcon';
import { emitGesture, useGestureStatus, useVisibleActions } from './gestureStore';

const HOW = {
  Select: 'Thumbs up',
  Continue: 'Point up',
  Back: 'Thumbs down',
  Previous: 'Hand left',
  Next: 'Hand right',
};

/** Left and right that share a label are one hint: "Hand left or right". */
function toHints(actions) {
  const previous = actions.find(({ gesture }) => gesture === 'Previous');
  const next = actions.find(({ gesture }) => gesture === 'Next');
  const paired = previous && next && previous.label === next.label;
  return actions
    .filter((action) => !(paired && action === next))
    .map((action) => (paired && action === previous
      ? { ...action, how: 'Hand left or right', icon: 'Sideways' }
      : { ...action, how: HOW[action.gesture], icon: action.gesture }));
}

/** Bottom of every screen: what each gesture does right now. */
export default function GestureDock() {
  const status = useGestureStatus();
  const hints = toHints(useVisibleActions());

  return (
    <footer className="relative z-50 h-[9.5rem] shrink-0 px-10 pb-8 pt-3">
      <ul className="flex h-full items-stretch justify-center gap-5">
        {hints.map(({ gesture, label, primary, how, icon }) => {
          const holding = status.gesture === gesture && !status.release;
          return (
            <li key={gesture} className="animate-fade">
              <button
                type="button"
                onClick={() => emitGesture(gesture)}
                className={clsx(
                  'relative flex h-full min-w-[19rem] items-center gap-5 overflow-hidden rounded-full border px-9 text-left shadow-lg',
                  primary
                    ? 'border-transparent bg-brand text-white shadow-teal-700/30'
                    : 'border-white bg-white/80 shadow-slate-900/5',
                )}
              >
                {/* Fills while the gesture is held */}
                <span
                  className="absolute inset-0 origin-left bg-brand-mint/50 transition-transform duration-100"
                  style={{ transform: `scaleX(${holding ? status.progress : 0})` }}
                />
                <GestureIcon gesture={icon} className={clsx('relative h-11 w-11 shrink-0', primary ? 'text-white' : 'text-brand')} />
                <span className="relative">
                  <span className="block text-[1.75rem] font-bold leading-tight">{label}</span>
                  <span className={clsx('block text-xl', primary ? 'text-white/90' : 'text-soft')}>{how}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
