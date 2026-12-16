// Light SFX on top of VO + music bed. Cues = PICTURE action frames (global), shifted by each file's
// measured peak lag (video/kiotviet-promo analysis/sync.md) so the audible peak lands on the action.
import { SEG, phraseF } from './timeline';

export type Sfx = { from: number; src: string; volume: number; dur: number; note: string };
const PEAK_LAG: Record<string, number> = {
  'chime-crystal.mp3': 6.6, 'click-camera.mp3': 5.9, 'pop.mp3': 1.2, 'riser-cine.mp3': 35.2,
  'sparkle.mp3': 44.1, 'swoosh-quick.mp3': 8.5, 'hit-weak.mp3': 4.7, 'impact-deep-whoosh.mp3': 16.7,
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
  at(g('pay', 3) + 6, 'chime-crystal.mp3', 0.4, 40, 'payment success'),
  at(SEG.cta.from + 6 + 40 + 12, 'impact-deep-whoosh.mp3', 0.3, 40, 'phone pill lands'),
  at(SEG.cta.from + 6 + 40 + 30, 'sparkle.mp3', 0.25, 40, 'phone shine'),
];
