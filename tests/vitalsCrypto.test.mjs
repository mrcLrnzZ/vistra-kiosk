// Round-trip test for the QR payload encryption.
// Run with: npm run test:vitals

import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { encryptVitals } from '../src/services/vitalsCrypto.js';
import { decryptVitals } from '../src/services/vitalsDecrypt.js';

const makeKeyPair = () =>
  generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });

const sampleVitals = {
  type: 'VISTRA_VITALS',
  version: '1.0',
  generatedAt: '2026-12-30T10:00:00.000Z',
  measurements: {
    height: { value: 5.58, unit: 'ft', heightCm: 170 },
    weight: { value: 70, unit: 'kg' },
    temperature: { value: 36.6, unit: '°C' },
    heartRate: { value: 72, unit: 'bpm' },
    spo2: { value: 98, unit: '%' },
  },
};

test('encrypt with vitalsCrypto and decrypt with vitalsDecrypt returns the same JSON', async () => {
  const { publicKey, privateKey } = makeKeyPair();
  const inputJson = JSON.stringify(sampleVitals);

  const envelope = await encryptVitals(inputJson, { publicKey, keyId: 'test-key-1' });
  const parsedEnvelope = JSON.parse(envelope);

  console.log('\n--- input JSON ---');
  console.log(inputJson);
  console.log('--- encrypted envelope ---');
  console.log(envelope);

  assert.equal(parsedEnvelope.v, 1);
  assert.equal(parsedEnvelope.alg, 'RSA-OAEP-256+A256GCM');
  assert.equal(parsedEnvelope.kid, 'test-key-1');
  assert.ok(parsedEnvelope.ek && parsedEnvelope.iv && parsedEnvelope.ct);
  assert.ok(!envelope.includes('VISTRA_VITALS'), 'envelope must not contain plain text');

  const decrypted = await decryptVitals(envelope, privateKey);

  console.log('--- decrypted JSON ---');
  console.log(JSON.stringify(decrypted));

  assert.equal(JSON.stringify(decrypted), inputJson);
  assert.deepEqual(decrypted, sampleVitals);
});

test('decryptVitals picks the private key by kid', async () => {
  const oldPair = makeKeyPair();
  const newPair = makeKeyPair();
  const keys = { 'key-1': oldPair.privateKey, 'key-2': newPair.privateKey };

  const envelope = await encryptVitals(sampleVitals, { publicKey: newPair.publicKey, keyId: 'key-2' });
  const decrypted = await decryptVitals(envelope, keys);

  assert.deepEqual(decrypted, sampleVitals);
});

test('decrypt fails for an unknown key id', async () => {
  const { publicKey } = makeKeyPair();
  const { privateKey } = makeKeyPair();
  const envelope = await encryptVitals(sampleVitals, { publicKey, keyId: 'key-2' });

  await assert.rejects(
    () => decryptVitals(envelope, { 'key-1': privateKey }),
    /No private key for key id "key-2"/
  );
});

test('decrypt with a wrong private key fails', async () => {
  const pairA = makeKeyPair();
  const pairB = makeKeyPair();

  const envelope = await encryptVitals(sampleVitals, { publicKey: pairA.publicKey, keyId: 'key-1' });

  await assert.rejects(() => decryptVitals(envelope, pairB.privateKey));
});
