import { useEffect, useRef } from 'react';
import { GestureRecognizer } from '@mediapipe/tasks-vision';
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import { emitGesture, setStatus } from './gestureStore';
import { createInterpreter } from './interpreter';

const LOCAL_MODEL = '/models/gesture_recognizer.task';
const REMOTE_MODEL =
  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

const MIN_SCORE = 0.65;
const INFERENCE_INTERVAL_MS = 66; // about 15 per second
const RETRY_MS = 15000;

const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11],
  [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

/** Use the model stored on the kiosk; fall back to Google's copy if it is missing. */
async function findModel() {
  try {
    const response = await fetch(LOCAL_MODEL, { method: 'HEAD' });
    const isPage = response.headers.get('content-type')?.includes('text/html'); // SPA fallback
    if (response.ok && !isPage) return LOCAL_MODEL;
  } catch { /* fall through */ }
  console.warn('[Gestures] Local model missing, using the online copy. Run "npm run setup:gestures".');
  return REMOTE_MODEL;
}

function drawHand(canvas, landmarks) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  ctx.strokeStyle = '#45CFA0';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const [from, to] of BONES) {
    ctx.moveTo(landmarks[from].x * width, landmarks[from].y * height);
    ctx.lineTo(landmarks[to].x * width, landmarks[to].y * height);
  }
  ctx.stroke();
}

export default function GestureCamera() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    let stopped = false;
    let recognizer = null;
    let stream = null;
    let frame = 0;
    let retry = 0;

    const release = () => {
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      recognizer?.close();
      stream = null;
      recognizer = null;
    };

    const fail = (error) => {
      if (stopped) return;
      console.error('[Gestures] Unavailable:', error);
      release();
      setStatus({ camera: 'error', hand: false, gesture: null, progress: 0 });
      clearTimeout(retry);
      retry = setTimeout(start, RETRY_MS);
    };

    const run = () => {
      const interpreter = createInterpreter({ onStatus: setStatus, onGesture: emitGesture });
      let lastInference = 0;
      let lastFrameTime = -1;

      const loop = () => {
        if (stopped || !recognizer) return;
        const now = performance.now();
        if (video.currentTime !== lastFrameTime && now - lastInference >= INFERENCE_INTERVAL_MS) {
          lastInference = now;
          lastFrameTime = video.currentTime;
          try {
            const { gestures, landmarks } = recognizer.recognizeForVideo(video, now);
            canvas.width = video.videoWidth; // also clears it
            canvas.height = video.videoHeight;
            if (landmarks.length > 0) {
              const top = gestures[0]?.[0];
              drawHand(canvas, landmarks[0]);
              interpreter.seen(top && top.score >= MIN_SCORE ? top.categoryName : 'None', landmarks[0], now);
            } else {
              interpreter.lost(now);
            }
          } catch (error) {
            fail(error);
            return;
          }
        }
        frame = requestAnimationFrame(loop);
      };
      loop();
    };

    const start = async () => {
      try {
        const modelAssetPath = await findModel();
        const created = await GestureRecognizer.createFromOptions(
          { wasmLoaderPath, wasmBinaryPath },
          {
            baseOptions: { modelAssetPath, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numHands: 1,
            minHandDetectionConfidence: 0.6,
            minHandPresenceConfidence: 0.6,
            minTrackingConfidence: 0.6,
            cannedGesturesClassifierOptions: { scoreThreshold: MIN_SCORE },
          },
        );
        if (stopped) return created.close();
        recognizer = created;

        const camera = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (stopped) return camera.getTracks().forEach((track) => track.stop());
        stream = camera;
        stream.getVideoTracks()[0].addEventListener('ended', () => fail(new Error('Camera disconnected')));

        video.srcObject = stream;
        await video.play();
        if (stopped) return;
        setStatus({ camera: 'ready' });
        run();
      } catch (error) {
        fail(error);
      }
    };

    start();
    return () => {
      stopped = true;
      clearTimeout(retry);
      release();
    };
  }, []);

  return (
    <>
      <video ref={videoRef} muted playsInline className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
    </>
  );
}
