import { useEffect, useState } from 'react';
import { encryptVitals } from '../services/vitalsCrypto';

// Encrypt a JSON string for the QR code. Shared by SummaryScreen and FinalScreen.
// Returns { payload, failed }: payload is '' until encryption finishes for this JSON.
export function useEncryptedVitals(json) {
  const [state, setState] = useState({ source: '', payload: '', failed: false });

  useEffect(() => {
    let cancelled = false;
    encryptVitals(json)
      .then((payload) => {
        if (!cancelled) setState({ source: json, payload, failed: false });
      })
      .catch((err) => {
        console.error('QR encryption failed:', err);
        if (!cancelled) setState({ source: json, payload: '', failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [json]);

  const ready = state.source === json;
  return { payload: ready ? state.payload : '', failed: ready && state.failed };
}
