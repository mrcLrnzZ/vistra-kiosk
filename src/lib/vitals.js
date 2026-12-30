// Every rule about readings lives here: formatting, advice and the QR payload.

export const LIMITS = {
  temperatureHigh: 37.5, // °C, read from hand skin
  spo2Low: 95, // %
  heartRateLow: 60, // bpm, resting
  heartRateHigh: 100,
  bmi: { under: 18.5, over: 25, obese: 30 },
};

export const VITAL_LABELS = {
  height: 'Height',
  weight: 'Weight',
  temperature: 'Hand temperature',
  heartAndOxygen: 'Heart rate and oxygen',
};

/** 182.6 cm → 6'0". Rounds total inches first so it can never show 5'12". */
export function formatFeetInches(cm) {
  const totalInches = Math.round(cm / 2.54);
  return `${Math.floor(totalInches / 12)}'${totalInches % 12}"`;
}

export function getBmi(measurements) {
  const cm = measurements.height?.heightCm;
  const kg = measurements.weight?.value;
  if (!cm || !kg) return null;

  const value = kg / (cm / 100) ** 2;
  const { under, over, obese } = LIMITS.bmi;
  const category =
    value < under ? 'Underweight' : value < over ? 'Normal' : value < obese ? 'Overweight' : 'Obese';
  return { value, category };
}

/**
 * Advice for the summary. It only speaks about readings that were taken.
 * tone: 'attention' | 'ok' | 'none' (nothing we have a range for)
 */
export function assess(measurements) {
  const flags = [];
  let checked = 0;

  const temperature = measurements.temperature?.value;
  if (temperature != null) {
    checked += 1;
    if (temperature > LIMITS.temperatureHigh) {
      flags.push({ id: 'temperature', text: 'Your temperature reading is high.' });
    }
  }

  const vitals = measurements.heartAndOxygen;
  if (vitals) {
    checked += 1;
    if (vitals.bloodOxygen < LIMITS.spo2Low) {
      flags.push({ id: 'bloodOxygen', text: 'Your blood oxygen is below the usual range.' });
    }
    if (vitals.heartRate < LIMITS.heartRateLow) {
      flags.push({ id: 'heartRate', text: 'Your heart rate is below the usual resting range.' });
    } else if (vitals.heartRate > LIMITS.heartRateHigh) {
      flags.push({ id: 'heartRate', text: 'Your heart rate is above the usual resting range.' });
    }
  }

  const bmi = getBmi(measurements);
  if (bmi) {
    checked += 1;
    if (bmi.category !== 'Normal') {
      flags.push({ id: 'bmi', text: `Your BMI is outside the normal range (${bmi.category.toLowerCase()}).` });
    }
  }

  const missing = Object.keys(VITAL_LABELS).filter((id) => !measurements[id]);
  const tone = flags.length > 0 ? 'attention' : checked > 0 ? 'ok' : 'none';
  return { tone, flags, missing, bmi };
}

/** VISTRA_VITALS 1.0. heightCm is an addition; every other field is unchanged. */
export function buildQrPayload(measurements, generatedAt = new Date()) {
  const { height, weight, temperature, heartAndOxygen } = measurements;
  return {
    type: 'VISTRA_VITALS',
    version: '1.0',
    generatedAt: generatedAt.toISOString(),
    measurements: {
      height: height ? { value: height.value, unit: height.unit, heightCm: height.heightCm } : null,
      weight: weight ? { value: weight.value, unit: weight.unit } : null,
      temperature: temperature ? { value: temperature.value, unit: temperature.unit } : null,
      heartRate: heartAndOxygen ? { value: heartAndOxygen.heartRate, unit: 'bpm' } : null,
      spo2: heartAndOxygen ? { value: heartAndOxygen.bloodOxygen, unit: '%' } : null,
    },
  };
}
