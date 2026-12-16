// Light SFX layer on top of the clip's own music. Cues are written as the PICTURE action frame
// (global) and shifted by each file's measured peak lag (from video/kiotviet-promo analysis/sync.md)
// so the audible peak lands on the action. Kept quiet: the original track stays the lead.
import { SEG } from './timeline';

export type Sfx = { from: number; src: string; volume: number; dur: number; note: string };
const PEAK_LAG: Record<string, number> = {
  'chime-crystal.mp3': 6.6,
  'click-camera.mp3': 5.9,
  'pop.mp3': 1.2,
  'riser-cine.mp3': 35.2,
  'sparkle.mp3': 44.1,
  'swoosh-quick.mp3': 8.5,
  'transition-soft.mp3': 13.2,
  'impact-deep-whoosh.mp3': 16.7,
};
const at = (action: number, src: string, volume: number, tail: number, note: string): Sfx => {
  const from = Math.max(0, Math.round(action - (PEAK_LAG[src] ?? 0) - 1));
  return { from, src, volume, dur: Math.round(action - from + tail), note };
};

const CARD_SEGS = ['dual', 'order', 'print', 'qr', 'paid', 'receipt'];
export const SFX: Sfx[] = [
  at(10, 'sparkle.mp3', 0.35, 40, 'logo pops'),
  ...[0, 1, 2].map((i) => at(46 + i * 9, 'pop.mp3', 0.45, 12, `chip ${i + 1}`)),
  // each feature card slides in at segment start + 4f, settles ≈ +14f
  ...CARD_SEGS.map((k) => at(SEG[k].from + 12, 'swoosh-quick.mp3', 0.3, 12, `card ${k}`)),
  at(SEG.paid.from + 8, 'chime-crystal.mp3', 0.5, 40, 'payment success'),
  // end card: soft riser into the phone pill landing
  at(SEG.outro.from + 40 + 12, 'riser-cine.mp3', 0.22, 6, 'riser to contact'),
  at(SEG.outro.from + 40 + 12, 'impact-deep-whoosh.mp3', 0.35, 40, 'phone pill lands'),
  at(SEG.outro.from + 40 + 30, 'sparkle.mp3', 0.28, 40, 'phone shine'),
];
