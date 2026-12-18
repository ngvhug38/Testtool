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

// b3: the source's own magnifier shows the "Hóa đơn điện tử" box being ticked at src ≈12.55 s
const tick = SEG.b3.from + Math.round(((12.55 - 10.6) / 1.1) * 30);

export const SFX: Sfx[] = [
  at(g('hook', 1), 'hit-weak.mp3', 0.45, 14, 'xuất ngay'),
  at(g('hook', 2), 'swoosh-quick.mp3', 0.35, 12, 'chỉ vài chạm'),
  at(SEG.intro.from + 12, 'swoosh-quick.mp3', 0.22, 12, 'card intro'),
  ...['b1', 'b2', 'b3', 'b4', 'b5'].map((k) => at(SEG[k].from + 8, 'pop.mp3', 0.35, 10, `step card ${k}`)),
  // seam transitions (one sound per step / swing)
  ...STEP_A.steps.slice(0, 3).map((st, i) => at(SEG.intro.from - STEP_A.lead + st, 'pop.mp3', 0.35 + 0.05 * i, 10, `step-wipe ${i}`)),
  at(SEG.intro.from, 'transition-snap.mp3', 0.45, 14, 'step-wipe full'),
  at(SEG.intro.from - STEP_A.lead + STEP_A.badge[1], 'pop.mp3', 0.45, 10, 'step-wipe badge'),
  at(SEG.b1.from + 4, 'whoosh-fast.mp3', 0.4, 18, 'whip intro→b1'),
  at(SEG.b3.from + 4, 'whoosh-fast.mp3', 0.4, 18, 'whip b2→b3'),
  at(SEG.b5.from + 4, 'whoosh-fast.mp3', 0.4, 18, 'whip b4→b5'),
  at(SEG.b4.from, 'click-camera.mp3', 0.45, 8, 'flash b3→b4'),
  at(tick, 'pop.mp3', 0.5, 10, 'checkbox ticked'),
  at(SEG.result.from + phraseF('result', 1) - 4, 'chime-crystal.mp3', 0.4, 40, 'invoice received'),
  at(SEG.cta.from - IRIS.pulse + 3, 'pop.mp3', 0.45, 10, 'iris anchor'),
  at(SEG.cta.from + 14, 'transition-soft.mp3', 0.45, 24, 'iris open'),
  at(SEG.cta.from + 6 + 40 + 12, 'impact-deep-whoosh.mp3', 0.3, 40, 'phone pill lands'),
  at(SEG.cta.from + 6 + 40 + 30, 'sparkle.mp3', 0.25, 40, 'phone shine'),
];
