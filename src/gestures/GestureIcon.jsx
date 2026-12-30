import { Pointer, ThumbsUp, ThumbsDown, MoveHorizontal, MoveLeft, MoveRight, HandFist } from 'lucide-react';

function VictoryHand(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8.5 12 6.2 4.6a1.7 1.7 0 0 1 3.2-1L12 11l2.6-7.4a1.7 1.7 0 0 1 3.2 1L15.5 12" />
      <path d="M15.5 12a2 2 0 0 1 2.5 2v1.5A6.5 6.5 0 0 1 11.5 22 6.5 6.5 0 0 1 5 15.500V14a2 2 0 0 1 3.500-1.300L11 15" />
    </svg>
  );
}

const ICONS = {
  Select: ThumbsUp,
  Continue: Pointer,
  Back: ThumbsDown,
  Previous: MoveLeft,
  Next: MoveRight,
  Sideways: MoveHorizontal,
  Replay: VictoryHand,
  Mute: HandFist,
};

export default function GestureIcon({ gesture, className }) {
  const Icon = ICONS[gesture];
  return <Icon className={className} aria-hidden="true" />;
}
