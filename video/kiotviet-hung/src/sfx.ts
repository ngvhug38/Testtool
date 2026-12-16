// Light SFX on top of VO + music bed. Cues = PICTURE action frames (global), shifted by each file's
// measured peak lag (video/kiotviet-promo analysis/sync.md) so the audible peak lands on the action.
import { SEG, phraseF } from './timeline';
import { IRIS, STEP_A } from './Transitions';

export type Sfx = { from: number; src: string; volume: number; dur: number; note: string };
const PEAK_LAG: Record<string, number> = {
  'chime-crystal.mp3': 6.6, 'click-camera.mp3': 5.9, 'pop.mp3': 1.2, 'riser-cine.mp3': 35.2,
  'sparkle.mp3': 44.1, 'swoosh-quick.mp3': 8.5, 'hit-weak.mp3': 4.7, 'impact-deep-whoosh.mp3': 16.7,
  'whoosh-fast.mp3': 21.2, 'whoosh-big.mp3': 21.6, 'transition-snap.mp3': 3.8, 'transition-soft.mp3': 12.5,
};
const at = (action: number, src: string, volume: number, tail: number, note: string): Sfx => {
  const from = Math.max(0, Math.round(action - (PEAK_LAG[src] ?? 0) - 1));
  return { from, src, volume, dur: Math.round(action - from + tail), note };
};
const g = (k: string, i: number) => SEG[k].from + phraseF(k, i);

export const SFX: Sfx[] = [
  at(g('hook', 1), 'hit-weak.mp3', 0.5, 14, 'order nhầm món'),
  at(g('hook', 2), 'hit-weak.mp3', 0.5, 14, 'tính tiền sai'),
  at(g('hook', 3), 'swoosh-quick.mp3', 0.35, 12, 'xem ngay'),
  ...['intro', 'devices', 'menu', 'pay', 'invoice'].map((k) => at(SEG[k].from + 12, 'swoosh-quick.mp3', 0.22, 12, `card ${k}`)),
  ...[1, 2, 3, 4].map((i) => at(g('devices', i) + 6, 'pop.mp3', 0.4, 12, `device chip ${i}`)),
  // seam transitions (one sound per step / swing)
  ...STEP_A.steps.slice(0, 3).map((st, i) => at(SEG.intro.from - STEP_A.lead + st, 'pop.mp3', 0.35 + 0.05 * i, 10, `step-wipe ${i}`)),
  at(SEG.intro.from, 'transition-snap.mp3', 0.45, 14, 'step-wipe full'),
  at(SEG.intro.from - STEP_A.lead + STEP_A.badge[1], 'pop.mp3', 0.45, 10, 'step-wipe badge'),
  at(SEG.devices.from + 4, 'whoosh-fast.mp3', 0.4, 18, 'whip intro→devices'),
  at(SEG.pay.from + 4, 'whoosh-fast.mp3', 0.4, 18, 'whip menu→pay'),
  at(SEG.invoice.from, 'click-camera.mp3', 0.45, 8, 'flash pay→invoice'),
  at(SEG.cta.from - IRIS.pulse + 3, 'pop.mp3', 0.45, 10, 'iris anchor'),
  at(SEG.cta.from + 14, 'transition-soft.mp3', 0.45, 24, 'iris open'),
  at(g('pay', 3) + 6, 'chime-crystal.mp3', 0.4, 40, 'payment success'),
  at(SEG.cta.from + 6 + 40 + 12, 'impact-deep-whoosh.mp3', 0.3, 40, 'phone pill lands'),
  at(SEG.cta.from + 6 + 40 + 30, 'sparkle.mp3', 0.25, 40, 'phone shine'),
];
