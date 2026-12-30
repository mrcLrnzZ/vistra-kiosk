import { HeartOxygenIcon, HeightIcon, TemperatureIcon, WeightIcon } from '../components/SensorIcons';
import { VITAL_LABELS } from './vitals';

const COLORS = {
  height: { text: 'text-blue-600', wash: 'bg-blue-50', glow: 'ring-blue-500 shadow-[0_1.2rem_3.5rem_-0.6rem_rgba(59,130,246,0.55)]' },
  weight: { text: 'text-indigo-600', wash: 'bg-indigo-50', glow: 'ring-indigo-500 shadow-[0_1.2rem_3.5rem_-0.6rem_rgba(99,102,241,0.55)]' },
  temperature: { text: 'text-orange-600', wash: 'bg-orange-50', glow: 'ring-orange-500 shadow-[0_1.2rem_3.5rem_-0.6rem_rgba(249,115,22,0.55)]' },
  heartAndOxygen: { text: 'text-rose-600', wash: 'bg-rose-50', glow: 'ring-rose-500 shadow-[0_1.2rem_3.5rem_-0.6rem_rgba(244,63,94,0.55)]' },
};

const define = (id, icon, summary, steps, saved) => ({
  id, icon, summary, steps, saved, color: COLORS[id], label: VITAL_LABELS[id],
});

export const SENSORS = [
  define('height', HeightIcon, 'Stand under the sensor. Takes a few seconds.',
    [
      { title: 'Take off your cap', text: 'Remove any cap, hat or hood.' },
      { title: 'Stand under the sensor', text: 'Stand straight with your feet flat.' },
      { title: 'Look ahead', text: 'Face forward and keep still during the reading.' },
    ],
    'Your height is measured.'),
  define('weight', WeightIcon, 'Stand on the platform with both feet flat.',
    [
      { title: 'Put down your bag', text: 'Set down anything you are carrying.' },
      { title: 'Step onto the platform', text: 'Place both feet flat in the middle.' },
      { title: 'Stand still', text: 'Keep still while the scale settles.' },
    ],
    'Your weight is measured.'),
  define('temperature', TemperatureIcon, 'Hold your hand near the sensor. No contact needed.',
    [
      { title: 'Find the sensor', text: 'It is underneath the monitor.' },
      { title: 'Bring your hand close', text: 'Hold it near the sensor without touching.' },
      { title: 'Hold it there', text: 'During the reading, keep your hand still.' },
    ],
    'Your hand temperature is measured.'),
  define('heartAndOxygen', HeartOxygenIcon, 'Rest one finger on the sensor and relax.',
    [
      { title: 'Find the pulse sensor', text: 'It is underneath the monitor.' },
      { title: 'Rest your finger on it', text: 'Use your index finger and press gently.' },
      { title: 'Relax and breathe', text: 'During the reading, keep your finger still.' },
    ],
    'Your heart rate and oxygen are measured.'),
];

/** Readings as { id, number, unit } parts, ready to typeset. */
export function readingParts(id, result) {
  if (id === 'heartAndOxygen') {
    return [{ id: 'heartRate', number: result.heartRate, unit: 'bpm' }, { id: 'bloodOxygen', number: result.bloodOxygen, unit: '% SpO₂' }];
  }
  return [{ id, number: result.value, unit: result.unit }];
}
