// SFX pinned to PICTURE action frames (global), shifted by each file's measured peak lag (frames from file start to
// the loudest 1-frame RMS window) and one extra frame for the AAC encoder delay (~1.28f measured on the kit renders).
import { SHOTS, beatF, local } from './timeline';
import { IRIS, STEP_A, WHIP } from './Transitions';
import { LEAK } from './Fx';

export type Sfx = { from: number; src: string; volume: number; dur: number; note: string };
const PEAK_LAG: Record<string, number> = {
  'chime-crystal.mp3': 6.6, 'click-camera.mp3': 5.9, 'pop.mp3': 1.2, 'riser-cine.mp3': 35.2,
  'sparkle.mp3': 44.1, 'swoosh-quick.mp3': 8.5, 'hit-weak.mp3': 4.7, 'impact-deep-whoosh.mp3': 16.7,
  'whoosh-fast.mp3': 21.2, 'whoosh-big.mp3': 21.6, 'transition-snap.mp3': 3.8, 'transition-soft.mp3': 12.5,
  // measured here (scratch peak scan, 1-frame RMS)
  'clock-tick-single.mp3': 20, 'lock-quick.mp3': 0, 'marker-pen-line.mp3': 1, 'camera-shutter-hard.mp3': 4,
  'shimmer-sparkle-sweep.mp3': 27, 'air-woosh-deep.mp3': 17, 'whoosh-swirl.mp3': 59,
};
const at = (action: number, src: string, volume: number, tail: number, note: string): Sfx => {
  const from = Math.max(0, Math.round(action - (PEAK_LAG[src] ?? 0) - 1));
  return { from, src, volume, dur: Math.round(action - from + tail), note };
};
const g = beatF;
const L = (key: string, beat: number) => SHOTS[key].from + local(key, beat);

export const SFX: Sfx[] = [
  // hook
  at(g(2), 'hit-weak.mp3', 0.5, 14, 'chip "Đừng mở quán mới"'),
  at(g(4), 'swoosh-quick.mp3', 0.3, 12, 'hook line 3'),
  // hook → 01: colour-block step wipe
  ...STEP_A.steps.slice(0, 3).map((st, i) => at(g(8) - STEP_A.lead + st, 'pop.mp3', 0.35 + 0.05 * i, 10, `step-wipe ${i}`)),
  at(g(8), 'transition-snap.mp3', 0.45, 14, 'step-wipe full'),
  at(g(8) - STEP_A.lead + STEP_A.badge[1], 'pop.mp3', 0.45, 10, 'step-wipe badge'),
  // 01 program: spotlight pass (one sweep sound across the head's travel)
  at(g(8) + 40, 'shimmer-sparkle-sweep.mp3', 0.28, 60, 'spotlight sweep'),
  // 01 sponsor: reticle fly-in + lock
  at(L('sponsor', 20) - 30, 'swoosh-quick.mp3', 0.3, 12, 'reticle fly-in'),
  at(L('sponsor', 20), 'lock-quick.mp3', 0.55, 30, 'reticle lock on logo'),
  // 01 → 02 whip
  at(g(24) + WHIP / 2, 'whoosh-fast.mp3', 0.42, 18, 'whip sponsor→setup'),
  // 02 chips + photo cuts
  ...[27, 28, 29, 30].map((b, i) => at(g(b) + 4, 'pop.mp3', 0.4, 12, `device chip ${i + 1}`)),
  ...[26, 28, 30].map((b) => at(g(b), 'click-camera.mp3', 0.3, 8, `setup photo cut b${b}`)),
  // 02 → 03 light-leak on the drop
  at(g(32) - LEAK.rise, 'air-woosh-deep.mp3', 0.35, 30, 'leak rise'),
  at(g(32), 'impact-deep-whoosh.mp3', 0.4, 40, 'leak peak = drop'),
  // 03 visit seams
  at(g(40) + 4, 'transition-soft.mp3', 0.35, 20, 'focus → 1803'),
  at(g(52), 'clock-tick-single.mp3', 0.45, 5, 'cut → 1764 touch'),
  at(g(56), 'click-camera.mp3', 0.35, 8, 'cut → 1774 printer'),
  at(g(60) + 4, 'transition-soft.mp3', 0.35, 20, 'focus → 1581'),
  // rush: one tick on every accelerando cut, the last one lands harder
  ...[64, 67, 69, 70, 70.5].map((b) => at(g(b), 'clock-tick-single.mp3', 0.5, 5, `rush cut b${b}`)),
  at(g(71), 'camera-shutter-hard.mp3', 0.5, 12, 'freeze on thanks'),
  // thanks: marker strokes
  at(g(71) + 24, 'marker-pen-line.mp3', 0.5, 14, 'marker ellipse'),
  at(g(71) + 34, 'sparkle.mp3', 0.22, 40, 'thanks text'),
  // thanks → CTA: iris
  at(g(80) - IRIS.pulse + 3, 'pop.mp3', 0.45, 10, 'iris anchor'),
  at(g(80) + 14, 'transition-soft.mp3', 0.45, 24, 'iris open'),
  at(g(80) + 6 + 40 + 12, 'impact-deep-whoosh.mp3', 0.3, 40, 'phone pill lands'),
  at(g(80) + 6 + 40 + 30, 'sparkle.mp3', 0.25, 40, 'phone shine'),
];
