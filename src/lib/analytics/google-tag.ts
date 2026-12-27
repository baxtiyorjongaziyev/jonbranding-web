// GA4 Measurement Protocol uses the destination ID. The browser loads the
// associated Google tag instead (gtag/js returns 404 for this destination).
export const DEFAULT_GA_MEASUREMENT_ID = 'G-BTSGJQLMMV';
export const DEFAULT_GOOGLE_TAG_ID = 'GT-PZZS3M84';

export function googleTagFor(measurementId: string) {
  return measurementId === DEFAULT_GA_MEASUREMENT_ID ? DEFAULT_GOOGLE_TAG_ID : measurementId;
}
