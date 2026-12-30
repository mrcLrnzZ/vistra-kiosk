// Hybrid encryption for the VISTRA_VITALS QR payload.
// AES-256-GCM encrypts the JSON. RSA-OAEP-2048 (SHA-256) encrypts the AES key.
// The kiosk holds only the public key (VITE_VITALS_PUBLIC_KEY) and its key id (VITE_VITALS_KEY_ID).
// Envelope: {"v":1,"alg":"RSA-OAEP-256+A256GCM","kid":"<key id>","ek":"<b64>","iv":"<b64>","ct":"<b64>"}

const ALG = 'RSA-OAEP-256+A256GCM';
const KEY_ENV = 'VITE_VITALS_PUBLIC_KEY';
const KEY_ID_ENV = 'VITE_VITALS_KEY_ID';
const RSA_ALGO = { name: 'RSA-OAEP', hash: 'SHA-256' };

const subtle = globalThis.crypto?.subtle;
const env = import.meta.env ?? {};

const requireSubtle = () => {
  if (!subtle) {
    throw new Error('Web Crypto is not available. Open the kiosk on HTTPS or localhost.');
  }
  return subtle;
};

// QR payloads are small (under 1 KB), so a plain base64 conversion is enough.
const toBase64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));

const fromBase64 = (text) => {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

const parseKeyText = (value) => {
  const text = value.trim().replace(/\\n/g, '\n').replace(/\\r/g, '');
  if (text.startsWith('{')) return { type: 'jwk', data: JSON.parse(text) };
  return { type: 'spki', data: fromBase64(text.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')) };
};

let cachedKey = null;
let cachedSource = null;

const loadPublicKey = async (override) => {
  const value = override !== undefined ? override : env[KEY_ENV];
  if (!value) {
    throw new Error(`${KEY_ENV} is not set. Add the RSA public key to your .env file.`);
  }
  if (typeof value !== 'string') {
    if (value.type === 'public') return value;
    throw new Error('The public key must be a CryptoKey, SPKI PEM, or JWK.');
  }
  if (cachedKey && cachedSource === value) return cachedKey;

  const { type, data } = parseKeyText(value);
  cachedKey = await requireSubtle().importKey(type, data, RSA_ALGO, false, ['encrypt']);
  cachedSource = value;
  return cachedKey;
};

// Encrypt a payload (object or JSON string). Returns the envelope as a JSON string.
// Options are optional and default to VITE_VITALS_PUBLIC_KEY and VITE_VITALS_KEY_ID.
export async function encryptVitals(vitals, { publicKey: publicKeyOverride, keyId: keyIdOverride } = {}) {
  const webCrypto = requireSubtle();
  const keyId = String(keyIdOverride ?? env[KEY_ID_ENV] ?? '').trim();
  if (!keyId) {
    throw new Error(`${KEY_ID_ENV} is not set. Add a key id to your .env file.`);
  }

  const publicKey = await loadPublicKey(publicKeyOverride);
  const plaintext = typeof vitals === 'string' ? vitals : JSON.stringify(vitals);

  const aesKey = await webCrypto.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const ct = await webCrypto.encrypt(
    { name: 'AES-GCM', iv, tagLength: 128 },
    aesKey,
    new TextEncoder().encode(plaintext)
  );

  const rawAesKey = await webCrypto.exportKey('raw', aesKey);
  const ek = await webCrypto.encrypt({ name: 'RSA-OAEP' }, publicKey, rawAesKey);

  return JSON.stringify({
    v: 1,
    alg: ALG,
    kid: keyId,
    ek: toBase64(ek),
    iv: toBase64(iv),
    ct: toBase64(ct),
  });
}
