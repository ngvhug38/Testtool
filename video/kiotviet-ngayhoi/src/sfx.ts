// SFX pinned to PICTURE action frames (global), shifted by each file's measured peak lag (frames from file start to
// the loudest 1-frame RMS window) and one extra frame for the AAC encoder delay (~1.28f measured on the kit renders).
import { beatF, boothIn, SWALLOW } from './timeline';
import { IRIS, STEP_A, WHIP } from './Transitions';
import { LEAK } from './Fx';

export type Sfx = { from: number; src: string; volume: number; dur: number; note: string };
const PEAK_LAG: Record<string, number> = {
  'chime-crystal.mp3': 6.6, 'click-camera.mp3': 5.9, 'pop.mp3': 1.2, 'riser-cine.mp3': 35.2,
  'sparkle.mp3': 44.1, 'swoosh-quick.mp3': 8.5, 'hit-weak.mp3': 4.7, 'impact-deep-whoosh.mp3': 16.7,
  'whoosh-fast.mp3': 21.2, 'whoosh-big.mp3': 21.6, 'transition-snap.mp3': 3.8, 'transition-soft.mp3': 12.5,
  // measured here (scratch peak scan, 1-frame RMS)
  'clock-tick-single.mp3': 20, 'lock-quick.mp3': 0, 'marker-pen-line.mp3': 1, 'camera-shutter-hard.mp3': 4,
  'shimmer-sparkle-sweep.mp3': 27, 'air-woosh-deep.mp3': 17, 'whoosh-swirl.mp3': 59, 'ting-ting.mp3': 1,
};
const at = (action: number, src: string, volume: number, tail: number, note: string): Sfx => {
  const from = Math.max(0, Math.round(action - (PEAK_LAG[src] ?? 0) - 1));
  return { from, src, volume, dur: Math.round(action - from + tail), note };
};
const g = beatF;

export const SFX: Sfx[] = [
  // hook (text lands inside the first second)
  at(6, 'hit-weak.mp3', 0.5, 14, 'chip "Đừng mở quán mới"'),
  at(22, 'swoosh-quick.mp3', 0.3, 12, 'hook subline'),
  // hook → 01: colour-block step wipe
  ...STEP_A.steps.slice(0, 3).map((st, i) => at(g(8) - STEP_A.lead + st, 'pop.mp3', 0.35 + 0.05 * i, 10, `step-wipe ${i}`)),
  at(g(8), 'transition-snap.mp3', 0.45, 14, 'step-wipe full'),
  at(g(8) - STEP_A.lead + STEP_A.badge[1], 'pop.mp3', 0.45, 10, 'step-wipe badge'),
  // 01 booth wall: one dry pop per cell (the hard-in is silent without it), lock + chime on the KiotViet centre, whoosh on the swallow
  ...[0, 1, 2, 3, 5, 6, 7, 8].map((c) => at(g(12) + boothIn(c), 'pop.mp3', 0.3, 10, `booth cell ${c}`)),
  at(g(12) + boothIn(4), 'lock-quick.mp3', 0.55, 30, 'KiotViet centre cell'),
  at(g(12) + boothIn(4) + 6, 'chime-crystal.mp3', 0.3, 30, 'KiotViet twist caption'),
  at(g(20) - SWALLOW / 2, 'whoosh-fast.mp3', 0.42, 18, 'centre swallows the screen'),
  // 02: card, chips, photo cuts, standee ring
  at(g(23) + 4, 'swoosh-quick.mp3', 0.22, 12, 'setup card'),
  ...[10, 20, 30, 40].map((x, i) => at(g(23) + x + 4, 'pop.mp3', 0.4, 12, `device chip ${i + 1}`)),
  ...[25, 27, 30].map((b) => at(g(b), 'click-camera.mp3', 0.3, 8, `setup photo cut b${b}`)),
  at(g(27) + 8, 'chime-crystal.mp3', 0.3, 30, 'standee ring'),
  // 02 → 03 light-leak on the drop
  at(g(32) - LEAK.rise, 'air-woosh-deep.mp3', 0.35, 30, 'leak rise'),
  at(g(32), 'impact-deep-whoosh.mp3', 0.4, 40, 'leak peak = drop'),
  // 03 visit seams
  at(g(36), 'click-camera.mp3', 0.25, 8, 'cut 1787 b'),
  at(g(40) + 4, 'transition-soft.mp3', 0.35, 20, 'focus → 1803'),
  at(g(50), 'clock-tick-single.mp3', 0.45, 5, 'cut → 1764 touch'),
  at(g(51) + 4, 'ting-ting.mp3', 0.28, 24, 'payment ting-ting (the Ting Ting prop at the booth)'),
  at(g(53), 'click-camera.mp3', 0.35, 8, 'cut → 1774 printer'),
  at(g(56) + 4, 'transition-soft.mp3', 0.35, 20, 'focus → 1581'),
  at(g(60) + 3, 'sparkle.mp3', 0.3, 40, 'payoff: what the chefs tried'),
  // rush: ticks on every cut and the half-beats between, the last one lands harder
  ...[64, 65, 66, 67, 68, 69, 69.5, 70, 70.5].map((b) => at(g(b), 'clock-tick-single.mp3', 0.45, 5, `rush tick b${b}`)),
  at(g(71), 'camera-shutter-hard.mp3', 0.5, 12, 'land on thanks'),
  // thanks → bridge line
  at(g(71) + 8, 'marker-pen-line.mp3', 0.5, 14, 'marker ellipse'),
  at(g(80), 'riser-cine.mp3', 0.3, 6, 'riser into the iris'),
  // CTA: iris, pill, beat bumps
  at(g(80) - IRIS.pulse + 3, 'pop.mp3', 0.45, 10, 'iris anchor'),
  at(g(80) + 14, 'transition-soft.mp3', 0.45, 24, 'iris open'),
  at(g(80) + 6 + 40 + 12, 'impact-deep-whoosh.mp3', 0.3, 40, 'phone pill lands'),
  at(g(80) + 6 + 40 + 30, 'sparkle.mp3', 0.25, 40, 'phone shine'),
  ...[84, 88].map((b) => at(g(b), 'pop.mp3', 0.3, 10, `end card bump b${b}`)),
];

// story cut: same timeline from beat 8 on; the cold open gets its own cues (Main.tsx FREEZE = 20, REWIND = 78 + 2f per image)
const FREEZE = 20, REWIND = 104;
export const STORY_SFX: Sfx[] = [
  at(12, 'hit-weak.mp3', 0.5, 14, 'chip "quầy duy nhất không bán món"'),
  at(FREEZE, 'camera-shutter-hard.mp3', 0.5, 12, 'freeze frame'),
  at(26, 'swoosh-quick.mp3', 0.3, 12, 'line 3'),
  at(42, 'lock-quick.mp3', 0.5, 20, '"Vì sao?"'),
  at(REWIND + 10, 'whoosh-swirl.mp3', 0.4, 14, 'rewind'),
  ...[0, 4, 8, 12, 16].map((x) => at(REWIND + x, 'clock-tick-single.mp3', 0.3, 5, `rewind tick ${x}`)),
  ...SFX.filter((x) => x.note !== 'chip "Đừng mở quán mới"' && x.note !== 'hook subline'),
];
