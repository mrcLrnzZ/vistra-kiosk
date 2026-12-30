import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { QRCodeSVG } from 'qrcode.react';
import { useGestureActions } from '../gestures/gestureStore';
import { useEncryptedVitals } from '../hooks/useEncryptedVitals';
import { buildQrPayload } from '../lib/vitals';
import { speak, stopSpeaking } from '../services/voiceService';

const SESSION_SECONDS = 300;
const WARNING_SECONDS = 60;

const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export default function FinalScreen({ measurements, onFinish, onBack }) {
  const qrJson = useMemo(() => JSON.stringify(buildQrPayload(measurements)), [measurements]);
  // Encrypt the JSON for the QR code
  const { payload, failed: qrFailed } = useEncryptedVitals(qrJson);
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { onFinishRef.current = onFinish; });

  useEffect(() => {
    speak('Scan this code with the VISTRA app to save your results. Point up when you are finished.');
    // Counting to a deadline stays accurate even if the browser slows timers down
    const deadline = Date.now() + SESSION_SECONDS * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) onFinishRef.current();
    }, 250);
    return () => {
      clearInterval(timer);
      stopSpeaking();
    };
  }, []);

  useGestureActions([
    { gesture: 'Back', label: 'Back to results', run: onBack },
    { gesture: 'Continue', label: "I'm finished", run: onFinish, primary: true },
  ]);

  const ending = secondsLeft <= WARNING_SECONDS;

  return (
    <section className="grid h-full grid-cols-[40rem_1fr] items-center gap-24 px-36">
      <div className="rounded-[2.5rem] bg-white p-10 shadow-2xl shadow-teal-900/15">
        {payload ? (
          <QRCodeSVG
            value={payload}
            level="M"
            fgColor="#0F172A"
            className="h-full w-full"
            role="img"
            aria-label="QR code containing your encrypted vital-sign results. Scan it with the Vistra app."
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 text-center">
            <p className={clsx('text-2xl font-medium', qrFailed ? 'text-care' : 'text-soft')}>
              {qrFailed
                ? 'Could not create the QR code. Please ask the clinic staff for help.'
                : 'Preparing QR code...'}
            </p>
          </div>
        )}
      </div>
      <div>
        <h1 className="text-7xl font-extrabold leading-[1.05] tracking-tight">Scan to save your results</h1>
        <p className="mt-8 text-4xl leading-snug text-soft">
          Open the VISTRA app on your phone and point it at the code. The kiosk erases your readings when you finish.
        </p>
        <div className="mt-12">
          <p className="flex items-baseline justify-between text-3xl" role="timer">
            <span className="text-soft">This code disappears in</span>
            <span className={clsx('text-6xl font-bold tabular-nums', ending ? 'text-care' : 'text-brand')}>{formatTime(secondsLeft)}</span>
          </p>
          <div className="mt-5 h-4 overflow-hidden rounded-full bg-line">
            <div
              className={clsx('h-full animate-drain rounded-full', ending ? 'bg-care' : 'bg-brand')}
              style={{ animationDuration: `${SESSION_SECONDS}s` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
