// Decryption helper for the Vistra app.
// Reads the QR envelope from the kiosk and returns the VISTRA_VITALS JSON.
// The kiosk encrypts with AES-256-GCM, then RSA-OAEP-2048 (SHA-256) on the AES key.
// The envelope carries a key id (kid). Pass a map of { kid: privateKey } to rotate keys.
// This file only needs Web Crypto (browser or Node.js 20+). Copy it to the Vistra app.

const ALG = 'RSA-OAEP-256+A256GCM';
const RSA_ALGO = { name: 'RSA-OAEP', hash: 'SHA-256' };

const fromBase64 = (text) => {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

// Accepts a PKCS#8 PEM string, a PKCS#8 PEM with \n escapes, a JWK JSON string, or a CryptoKey.
const importPrivateKey = async (privateKey) => {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto is not available. Use HTTPS or localhost.');
  }

  if (typeof privateKey !== 'string') {
    if (privateKey && privateKey.type === 'private') return privateKey;
    throw new Error('The private key must be a CryptoKey or a PKCS#8 PEM / JWK string.');
  }

  const raw = privateKey.trim();
  if (!raw) throw new Error('The private key is empty.');

  if (raw.startsWith('{')) {
    return subtle.importKey('jwk', JSON.parse(raw), RSA_ALGO, false, ['decrypt']);
  }

  const text = raw.replace(/\\n/g, '\n').replace(/\\r/g, '');
  const body = text.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  return subtle.importKey('pkcs8', fromBase64(body), RSA_ALGO, false, ['decrypt']);
};

// privateKeys is one private key (used for any kid) or a map of { kid: privateKey }.
const pickPrivateKey = (privateKeys, kid) => {
  if (typeof privateKeys === 'string' || (privateKeys && privateKeys.type === 'private')) {
    return privateKeys;
  }
  if (privateKeys && typeof privateKeys === 'object' && Object.hasOwn(privateKeys, kid)) {
    return privateKeys[kid];
  }
  throw new Error(`No private key for key id "${kid}".`);
};

// envelope: QR text or parsed object { v, alg, kid, ek, iv, ct }
// returns: the VISTRA_VITALS JSON as an object
export async function decryptVitals(envelope, privateKeys) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto is not available. Use HTTPS or localhost.');
  }

  let env;
  try {
    env = typeof envelope === 'string' ? JSON.parse(envelope) : envelope;
  } catch {
    throw new Error('The QR code does not contain valid JSON.');
  }

  if (!env || env.v !== 1 || env.alg !== ALG) {
    throw new Error('Unsupported QR payload format.');
  }
  if (!env.kid) {
    throw new Error('The QR payload is missing a key id.');
  }
  if (!env.ek || !env.iv || !env.ct) {
    throw new Error('The QR payload is missing data.');
  }

  const rsaKey = await importPrivateKey(pickPrivateKey(privateKeys, env.kid));
  const rawAesKey = await subtle.decrypt({ name: 'RSA-OAEP' }, rsaKey, fromBase64(env.ek));
  const aesKey = await subtle.importKey('raw', rawAesKey, { name: 'AES-GCM' }, false, ['decrypt']);

  const plain = await subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(env.iv), tagLength: 128 },
    aesKey,
    fromBase64(env.ct)
  );

  return JSON.parse(new TextDecoder().decode(plain));
}
