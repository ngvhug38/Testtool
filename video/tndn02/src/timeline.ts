import scenes from './scenes.json';
import { FPS } from './theme';

export type Scene = {
  id: string; vo: number; k?: number; title?: string; desc?: string;
  hl?: number[]; tag?: string | null; st?: number; ar?: number; fo?: number; rings?: [number, number[]][]; xb?: [number, number[]];
};
export const LEAD = 5; // frames before VO starts in each scene
const TAIL: Record<string, number> = { hook: 8, ctx: 6, c5: 10, warn: 12, foot: 14, outro: 60 };

export type Shot = Scene & { from: number; dur: number };
let acc = 0;
export const SHOTS: Shot[] = (scenes as Scene[]).map((s) => {
  const dur = Math.max(Math.ceil(s.vo * FPS) + LEAD + (TAIL[s.id] ?? 5), 0);
  const shot = { ...s, from: acc, dur };
  acc += dur;
  return shot;
});
export const TOTAL = acc;
export const shot = (id: string) => SHOTS.find((s) => s.id === id)!;
