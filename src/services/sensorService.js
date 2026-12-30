// Sensor service: UI → measure() → SSE → Node bridge → serial → Arduino.
// Every reading comes from hardware. Nothing here invents a value.

import { formatFeetInches } from '../lib/vitals.js';

const API_BASE = '/api';

export const SENSOR_COMMANDS = {
  height: 'HEIGHT',
  weight: 'WEIGHT',
  temperature: 'TEMP',
  heartAndOxygen: 'HEART',
};

const STATUS_MESSAGES = {
  height: {
    waiting: ['Step under the sensor', 'Stand straight and face the screen.'],
    stabilizing: ['Hold still', 'Getting ready to measure.'],
    measuring: ['Measuring your height', 'Stand straight and keep still.'],
  },
  weight: {
    waiting: ['Step onto the platform', 'Place both feet flat.'],
    stabilizing: ['Hold still', 'Letting the scale settle.'],
    measuring: ['Measuring your weight', 'Keep both feet flat and stand still.'],
  },
  temperature: {
    waiting: ['Bring your hand closer', 'The sensor is underneath the monitor.'],
    stabilizing: ['Hold your hand still', 'Getting ready to measure.'],
    measuring: ['Reading your hand temperature', 'Keep your hand where it is.'],
  },
  heartAndOxygen: {
    waiting: ['Place your finger on the sensor', 'It is underneath the monitor.'],
    stabilizing: ['Keep your finger still', 'Finding your pulse.'],
    measuring: ['Reading your heart rate and oxygen', 'Breathe normally and keep your finger still.'],
  },
};
const RETRYING_MESSAGE = ['Please keep still', 'Trying again for a steadier reading.'];

const ERROR_MESSAGES = {
  finger_removed: ['Your finger moved away', 'Keep it on the sensor until the reading is done.'],
  hand_removed: ['Your hand moved away', 'Keep it near the sensor until the reading is done.'],
  no_person: ['We could not see you', 'Stand directly under the height sensor.'],
  no_hand: ['We could not find your hand', 'Hold it near the sensor underneath the monitor.'],
  no_finger: ['We could not find your finger', 'Rest it on the sensor underneath the monitor.'],
  unstable: ['There was too much movement', 'Keep still and try again.'],
  invalid_position: ['Your position was off', 'Adjust how you are standing and try again.'],
  insufficient_signal: ['The signal was too weak', 'Press your finger a little more firmly.'],
  timeout: ['That took too long', 'Try again, or skip this measurement.'],
  not_installed: ['This sensor is not available yet', 'You can carry on with the other measurements.'],
  disconnected: ['The sensors are not connected', 'Please ask clinic staff for help.'],
};
const GENERIC_ERROR = ['That reading did not work', 'Try again, or skip this measurement.'];

export class SensorError extends Error {
  constructor(code) {
    const [title, detail] = ERROR_MESSAGES[code] ?? GENERIC_ERROR;
    super(title);
    this.name = 'SensorError';
    this.code = code;
    this.title = title;
    this.detail = detail;
  }
}

const ERROR_STATUSES = new Set([
  ...Object.keys(ERROR_MESSAGES), 'sensor_error', 'read_error', 'error',
]);

function toPhase(status) {
  if (status.startsWith('waiting')) return 'waiting';
  if (status === 'stabilizing' || status === 'retrying') return status;
  return 'measuring';
}

export function getStatusMessage(sensorId, phase) {
  const [title, detail] =
    phase === 'retrying' ? RETRYING_MESSAGE : STATUS_MESSAGES[sensorId][phase] ?? STATUS_MESSAGES[sensorId].measuring;
  return { title, detail };
}

const isReading = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0;

/** Arduino success message → app format. Throws rather than pass on a missing value. */
export function normalizeResult(sensorId, data) {
  switch (sensorId) {
    case 'height':
      if (!isReading(data.height_cm)) break;
      return { value: formatFeetInches(data.height_cm), unit: '', heightCm: data.height_cm };
    case 'weight':
      if (!isReading(data.weight_kg)) break;
      return { value: Number(data.weight_kg.toFixed(1)), unit: 'kg' };
    case 'temperature':
      if (!isReading(data.temperature)) break;
      return { value: data.temperature, unit: '°C' };
    case 'heartAndOxygen':
      if (!isReading(data.bpm) || !isReading(data.spo2)) break;
      return { heartRate: data.bpm, bloodOxygen: data.spo2 };
  }
  throw new SensorError('read_error');
}

// Sensors that never answered. Kept across visitors; cleared as soon as one responds.
const notInstalled = new Set();
export const isNotInstalled = (sensorId) => notInstalled.has(sensorId);

/**
 * Take one fresh reading.
 * @param {(phase: string) => void} onPhase waiting | stabilizing | measuring | retrying
 * @param {AbortSignal} signal
 */
export function measure(sensorId, onPhase, signal) {
  return new Promise((resolve, reject) => {
    const source = new EventSource(`${API_BASE}/sensor/${SENSOR_COMMANDS[sensorId]}`);

    const finish = (settle, value) => {
      source.close();
      signal.removeEventListener('abort', onAbort);
      settle(value);
    };
    const onAbort = () => finish(reject, new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });

    source.addEventListener('status', (event) => {
      const { status = '' } = JSON.parse(event.data);
      if (status === 'success' || ERROR_STATUSES.has(status)) return; // 'done' follows
      notInstalled.delete(sensorId);
      onPhase(toPhase(status));
    });

    source.addEventListener('done', (event) => {
      const data = JSON.parse(event.data);
      if (data.status !== 'success') {
        if (data.status === 'not_installed') notInstalled.add(sensorId);
        finish(reject, new SensorError(data.status));
        return;
      }
      try {
        const result = normalizeResult(sensorId, data);
        notInstalled.delete(sensorId);
        finish(resolve, result);
      } catch (error) {
        finish(reject, error);
      }
    });

    source.onerror = () => finish(reject, new SensorError('disconnected'));
  });
}
