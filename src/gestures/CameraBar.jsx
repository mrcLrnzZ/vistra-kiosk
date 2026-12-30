import clsx from 'clsx';
import { CameraOff, Volume2, VolumeX } from 'lucide-react';
import logoVistra from '../assets/logoVistra.png';
import GestureCamera from './GestureCamera';
import GestureIcon from './GestureIcon';
import { useGestureStatus } from './gestureStore';
import { replay, toggleMuted, useMuted } from '../services/voiceService';

function cameraMessage({ camera, hand, release }) {
  if (camera === 'loading') return 'Starting camera';
  if (camera === 'error') return 'Camera off. Ask staff.';
  if (!hand) return 'Raise your hand';
  return release ? 'Relax your hand' : 'Hand found';
}

/** Top of every screen, with the live camera in the middle. */
export default function CameraBar() {
  const status = useGestureStatus();
  const muted = useMuted();

  return (
    <header className="relative z-50 grid h-[16rem] shrink-0 grid-cols-[1fr_auto_1fr] items-start px-10 pt-5">
      <div className="flex items-center gap-4">
        <img src={logoVistra} alt="" className="h-16 w-16 object-contain" draggable="false" />
        <span className="text-3xl font-bold tracking-tight">VISTRA</span>
      </div>

      <div className="flex w-[17.5rem] flex-col items-center rounded-[2rem] border border-white bg-white/80 p-2.5 shadow-xl shadow-teal-900/10">
        <div className={clsx(
          'relative h-[10rem] w-full overflow-hidden rounded-[1.5rem] bg-slate-800 ring-4 transition-shadow duration-500',
          status.hand ? 'ring-teal-400' : 'ring-transparent',
        )}>
          <GestureCamera />
          {status.camera === 'error' && (
            <div className="absolute inset-0 grid place-items-center bg-slate-800">
              <CameraOff className="h-12 w-12 text-white/60" />
            </div>
          )}
        </div>
        <p className="py-1.5 whitespace-nowrap text-center text-xl font-semibold leading-tight" role="status">{cameraMessage(status)}</p>
      </div>

      <div className="flex flex-col items-start gap-3 justify-self-end rounded-3xl bg-white/60 px-6 py-4 text-xl">
        <button type="button" onClick={replay} className="flex items-center gap-3">
          <GestureIcon gesture="Replay" className="h-8 w-8 text-brand" /> Hear it again
        </button>
        <button type="button" onClick={toggleMuted} className="flex items-center gap-3">
          <GestureIcon gesture="Mute" className="h-8 w-8 text-brand" />
          {muted ? 'Turn sound on' : 'Turn sound off'}
          {muted ? <VolumeX className="h-6 w-6 text-soft" /> : <Volume2 className="h-6 w-6 text-soft" />}
        </button>
      </div>
    </header>
  );
}
