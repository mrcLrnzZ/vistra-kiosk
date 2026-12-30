import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { useGestureActions } from '../gestures/gestureStore';
import { speak, stopSpeaking } from '../services/voiceService';
import left from '../assets/tutorials/swipeleft.mp4';
import right from '../assets/tutorials/swiperight.mp4';
import pointUp from '../assets/tutorials/pointup.mp4';
import thumbsDown from '../assets/tutorials/thumbsdown.mp4';
import thumbsUp from '../assets/tutorials/thumbsup.mp4';

const STEPS = [
  { gesture: 'Previous', title: 'Move left', video: left, text: 'Move your open hand to the left to go to the previous option.' },
  { gesture: 'Next', title: 'Move right', video: right, text: 'Move your open hand to the right to go to the next option.' },
  { gesture: 'Continue', title: 'Continue', video: pointUp, text: 'Point your index finger up and hold it to continue.' },
  { gesture: 'Back', title: 'Go back', video: thumbsDown, text: 'Hold a thumbs down to go back or cancel.' },
  { gesture: 'Select', title: 'Choose', video: thumbsUp, text: 'Hold a thumbs up to choose the highlighted option.' },
];
const LAST = STEPS.length - 1;
const SUCCESS_MS = 1000;
const TIMEOUT_MS = 25000;

export default function GestureTutorial({ onComplete, onTimeout }) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false); // current step performed
  const step = STEPS[index];

  const callbacks = useRef({ onComplete, onTimeout });
  useEffect(() => { callbacks.current = { onComplete, onTimeout }; });

  useEffect(() => {
    const { text } = STEPS[index];
    speak(index === 0 ? `Welcome. Let's practise five gestures. You can skip with a thumbs up. ${text}` : text);
  }, [index]);
  useEffect(() => stopSpeaking, []);

  useEffect(() => {
    if (done) {
      const timer = setTimeout(() => {
        if (index === LAST) return callbacks.current.onComplete();
        setIndex(index + 1);
        setDone(false);
      }, SUCCESS_MS);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => callbacks.current.onTimeout(), TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [index, done]);

  const actions = done ? [] : [{ gesture: step.gesture, label: step.title, run: () => setDone(true), primary: true }];
  if (!done && index < LAST) actions.push({ gesture: 'Select', label: 'Skip practice', run: onComplete });
  useGestureActions(actions);

  return (
    <section className="grid h-full grid-cols-[1fr_58rem] items-center gap-20 px-24">
      <div>
        <p className="text-3xl font-semibold text-brand">Practice {index + 1} of {STEPS.length}</p>
        <div key={index} className="animate-rise">
          <h1 className="mt-6 text-8xl font-bold tracking-tight">{step.title}</h1>
          <p className="mt-8 text-4xl leading-snug text-soft">{step.text}</p>
        </div>
        <div className="mt-12 flex gap-3">
          {STEPS.map(({ gesture }, i) => (
            <span
              key={gesture}
              className={clsx(
                'h-3 flex-1 rounded-full transition-colors',
                i < index || (i === index && done) ? 'bg-brand' : i === index ? 'bg-brand-mint' : 'bg-line',
              )}
            />
          ))}
        </div>
      </div>

      <div className="relative aspect-video overflow-hidden rounded-[2.5rem] border-8 border-white bg-white shadow-2xl shadow-teal-900/15">
        <video key={step.video} src={step.video} autoPlay loop muted playsInline className="h-full w-full object-cover" />
        {done && (
          <div className="absolute inset-0 grid animate-fade place-items-center bg-brand/90 text-white">
            <div className="flex animate-rise items-center gap-6 text-7xl font-bold">
              <Check className="h-24 w-24" strokeWidth={3} /> Got it
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
