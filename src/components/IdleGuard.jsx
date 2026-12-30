import { useEffect, useRef, useState } from 'react';
import { getLastActivity, markActivity, useGestureActions } from '../gestures/gestureStore';
import { speak } from '../services/voiceService';
import Overlay from './Overlay';

const IDLE_MS = 45000;
const WARNING_MS = 15000;

function Warning({ secondsLeft }) {
  // Any of these counts as activity, which closes the warning.
  useGestureActions([{ gesture: 'Select', label: "I'm still here", run: markActivity, primary: true }], 20);
  useEffect(() => { speak('Are you still there? Raise your hand to continue.'); }, []);

  return (
    <Overlay title="Still there?" detail="Raise your hand to keep going.">
      Your readings will be erased in <strong className="tabular-nums text-brand">{secondsLeft}</strong> seconds.
    </Overlay>
  );
}

/** Ends an abandoned session so the next visitor never sees someone else's readings. */
export default function IdleGuard({ onExpire }) {
  const [secondsLeft, setSecondsLeft] = useState(null);
  const onExpireRef = useRef(onExpire);
  useEffect(() => { onExpireRef.current = onExpire; });

  useEffect(() => {
    markActivity();
    window.addEventListener('pointerdown', markActivity);
    const timer = setInterval(() => {
      const idle = Date.now() - getLastActivity();
      if (idle >= IDLE_MS + WARNING_MS) onExpireRef.current();
      else setSecondsLeft(idle >= IDLE_MS ? Math.ceil((IDLE_MS + WARNING_MS - idle) / 1000) : null);
    }, 250);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pointerdown', markActivity);
    };
  }, []);

  return secondsLeft === null ? null : <Warning secondsLeft={secondsLeft} />;
}
