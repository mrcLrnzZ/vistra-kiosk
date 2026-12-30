// Saves the MediaPipe gesture model into public/models so the kiosk works offline.
import { mkdir, writeFile } from 'node:fs/promises';

const URL_ =
  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';
const target = new URL('../public/models/gesture_recognizer.task', import.meta.url);

const response = await fetch(URL_);
if (!response.ok) throw new Error(`Download failed: ${response.status}`);
const bytes = Buffer.from(await response.arrayBuffer());
await mkdir(new URL('.', target), { recursive: true });
await writeFile(target, bytes);
console.log(`Saved the gesture model (${(bytes.length / 1e6).toFixed(1)} MB) to public/models.`);
