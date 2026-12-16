// Single source of truth for timing.
// Audio = the clip's own soundtrack (kept as the user asked), played continuously from 0.
// Beat grid fitted with librosa on that soundtrack: T = 0.5826 s (≈103 BPM), phase 0.136 s.
// The track's percussion is soft (strong-onset coverage ≈ 20%), so the grid is used as a pacing
// guide: every picture cut lands on a grid beat, but no camera-level hits are pinned to it.
export const FPS = 30;
export const BEAT = 0.5826;
export const PHASE = 0.136;
export const beatT = (n: number) => PHASE + n * BEAT;
export const beatF = (n: number) => Math.round(beatT(n) * FPS);

// Picture edit: segments of the source clip (srcIn in seconds) laid end to end on beat boundaries.
type SegDef = { key: string; srcIn: number; beats: number };
const DEFS: SegDef[] = [
  { key: 'hook', srcIn: 0.0, beats: 7 }, // wide: the whole Premium set
  { key: 'dual', srcIn: 4.0, beats: 6 }, // close sweep across the two screens
  { key: 'order', srcIn: 8.6, beats: 18 }, // tapping dishes on the touch screen
  { key: 'print', srcIn: 23.0, beats: 11 }, // ticket printing and tear-off
  { key: 'qr', srcIn: 30.4, beats: 16 }, // QR on the customer screen, phone scans
  { key: 'paid', srcIn: 39.7, beats: 11 }, // success ticks on both screens + phone
  { key: 'receipt', srcIn: 46.1, beats: 10 }, // printed receipt
  { key: 'outro', srcIn: 51.9, beats: 14 }, // wide again → end card
];

export type Seg = { key: string; srcIn: number; from: number; dur: number; beatFrom: number };
let b = 0;
export const SEGS: Seg[] = DEFS.map((d) => {
  const from = b === 0 ? 0 : beatF(b);
  const to = beatF(b + d.beats);
  const s = { key: d.key, srcIn: d.srcIn, from, dur: to - from, beatFrom: b };
  b += d.beats;
  return s;
});
// source clip is 59.97 s: clamp the last segment so it never runs past the footage
const last = SEGS[SEGS.length - 1];
last.dur = Math.min(last.dur, Math.floor((59.9 - last.srcIn) * FPS));
export const TOTAL = last.from + last.dur;
export const SEG = Object.fromEntries(SEGS.map((s) => [s.key, s])) as Record<string, Seg>;
