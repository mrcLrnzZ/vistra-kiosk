import { useEffect, useRef } from 'react';
import { useGestureActions, useHandPresent } from '../gestures/gestureStore';

export default function LandingScreen({ onStart, onTutorial }) {
  const hand = useHandPresent();
  const previousHand = useRef(hand); // a hand left over from the last visitor does not count

  useEffect(() => {
    const appeared = hand && !previousHand.current;
    previousHand.current = hand;
    if (appeared) onTutorial();
  }, [hand, onTutorial]);

  useGestureActions([{ gesture: 'Continue', label: 'Start', run: onStart, primary: true }]);

  return (
    <section className="flex h-full flex-col items-center justify-center px-20 text-center">
      <h1 className="animate-rise text-[7.5rem] font-extrabold leading-none tracking-tight">
        VISTRA Health <span className="text-brand">Kiosk</span>
      </h1>
      <p className="mt-9 animate-rise text-5xl text-soft [animation-delay:150ms]">
        Monitor your vital signs quickly and safely.
      </p>
      <p className="mt-16 animate-rise text-6xl font-bold text-brand [animation-delay:300ms]">Raise your hand to begin</p>
      <p className="mt-6 animate-rise text-3xl text-soft [animation-delay:400ms]">
        You control everything with your hand. There is nothing to touch.
      </p>
    </section>
  );
}
