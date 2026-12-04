import scenes from './scenes.json';
import { FPS } from './theme';

export type Scene = {
  id: string; vo: number; k?: number; title?: string; desc?: string;
  hl?: number[]; tag?: string | null;
};
export const LEAD = 10; // frames before VO starts in each scene
const TAIL: Record<string, number> = { hook: 30, intro: 14, warn: 30, s15: 36, outro: 75 };

export type Shot = Scene & { from: number; dur: number };
let acc = 0;
export const SHOTS: Shot[] = (scenes as Scene[]).map((s) => {
  const dur = Math.ceil(s.vo * FPS) + LEAD + (TAIL[s.id] ?? 22);
  const shot = { ...s, from: acc, dur };
  acc += dur;
  return shot;
});
export const TOTAL = acc;
export const shot = (id: string) => SHOTS.find((s) => s.id === id)!;
