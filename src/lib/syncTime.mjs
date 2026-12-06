// Merges keep the newest edit, judged by the time each device stamped it.
// A device whose clock runs ahead stamps its edits in the future, and would win every merge
// until real time caught up. Stamps further ahead than CLOCK_SKEW_MS are trusted least.
// The latest time a believable stamp can carry: this device's clock, or the server's when that is
// later (a device running slow). A device never distrusts its own stamps, or it would let older
// cloud records overwrite what was just practised on it.
export const CLOCK_SKEW_MS = 10 * 60 * 1000;
const NOISE_MS = 2 * 60 * 1000;
let clockOffset = 0;

export const syncNow = () => Date.now() + Math.max(0, clockOffset);

// ms the server is ahead of this device; differences within NOISE_MS are treated as none.
export function setClockOffset(ms) {
  clockOffset = Number.isFinite(ms) && Math.abs(ms) > NOISE_MS ? Math.round(ms) : 0;
  return clockOffset;
}

// The server time from a response's Date header; a cached response adds its Age.
export function serverTimeFrom(headers) {
  const date = Date.parse(headers?.get?.('date') || '');
  if (!Number.isFinite(date)) return null;
  const age = Number(headers.get('age')) || 0;
  return date + Math.max(0, age) * 1000;
}

export function stampMs(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

export function trustedStamp(value, now = syncNow()) {
  const ms = stampMs(value);
  return ms > now + CLOCK_SKEW_MS ? 0 : ms;
}
