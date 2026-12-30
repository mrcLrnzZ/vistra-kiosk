import test from 'node:test';
import assert from 'node:assert/strict';
import { assess, buildQrPayload, formatFeetInches, getBmi } from '../src/lib/vitals.js';
import { normalizeResult } from '../src/services/sensorService.js';

const height = { value: `5'7"`, unit: '', heightCm: 170 };
const goodVitals = { heartRate: 72, bloodOxygen: 98 };

test('inches carry over into feet', () => {
  assert.equal(formatFeetInches(182.6), `6'0"`);
  assert.equal(formatFeetInches(170), `5'7"`);
  for (let cm = 100; cm < 220; cm += 0.1) assert.doesNotMatch(formatFeetInches(cm), /'12"/);
});

test('height alone never gives a verdict', () => {
  const result = assess({ height });
  assert.equal(result.tone, 'none');
  assert.deepEqual(result.missing, ['weight', 'temperature', 'heartAndOxygen']);
});

test('a good reading still reports what was not measured', () => {
  const result = assess({ heartAndOxygen: goodVitals });
  assert.equal(result.tone, 'ok');
  assert.ok(result.missing.includes('temperature'));
});

test('every concern is listed, not only the first', () => {
  const result = assess({ temperature: { value: 38 }, heartAndOxygen: { heartRate: 120, bloodOxygen: 92 } });
  assert.equal(result.tone, 'attention');
  assert.deepEqual(result.flags.map(({ id }) => id), ['temperature', 'bloodOxygen', 'heartRate']);
});

test('limits are inclusive of the usual range', () => {
  const at = (heartRate, bloodOxygen, value) =>
    assess({ temperature: { value }, heartAndOxygen: { heartRate, bloodOxygen } }).tone;
  assert.equal(at(60, 95, 37.5), 'ok');
  assert.equal(at(100, 95, 37.5), 'ok');
  assert.equal(at(59, 95, 37.5), 'attention');
  assert.equal(at(101, 95, 37.5), 'attention');
});

test('BMI needs both height and weight', () => {
  assert.equal(getBmi({ height }), null);
  assert.equal(getBmi({ height, weight: { value: 60, unit: 'kg' } }).category, 'Normal');
});

test('QR payload keeps its shape and carries heightCm', () => {
  const { measurements, type, version } = buildQrPayload({ height, heartAndOxygen: goodVitals });
  assert.equal(`${type} ${version}`, 'VISTRA_VITALS 1.0');
  assert.deepEqual(measurements.height, { value: `5'7"`, unit: '', heightCm: 170 });
  assert.equal(measurements.weight, null);
  assert.deepEqual(measurements.spo2, { value: 98, unit: '%' });
});

test('a success message without a usable value is rejected', () => {
  assert.throws(() => normalizeResult('height', { status: 'success', temperature: 36 }));
  assert.throws(() => normalizeResult('heartAndOxygen', { bpm: 70 }));
  assert.throws(() => normalizeResult('weight', { weight_kg: 0 }));
  assert.deepEqual(normalizeResult('weight', { weight_kg: 58.44 }), { value: 58.4, unit: 'kg' });
});
