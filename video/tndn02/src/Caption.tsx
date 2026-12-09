import React from 'react';
import { interpolate } from 'remotion';
import { C, FONT, FPS } from './theme';
import { clamp } from './parts';
import { LEAD } from './timeline';
import CAPS from './captions.json';

type Phrase = { t: string; s: number; e: number; w: number[] };
/** kinetic caption: one spoken phrase at a time, words light up as they are said */
export const KCaption: React.FC<{ id: string; f: number }> = ({ id, f }) => {
  const ps = (CAPS as Record<string, Phrase[]>)[id] ?? [];
  const tt = (f - LEAD) / FPS;
  let i = 0;
  ps.forEach((p, j) => { if (tt >= p.s - 0.05) i = j; });
  const p = ps[i];
  if (!p) return null;
  const since = tt - p.s;
  const pin = interpolate(since, [-0.05, 0.12], [0, 1], clamp);
  const words = p.t.split(' ');
  return (
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.22, color: C.ink, opacity: pin,
      transform: `translateY(${(1 - pin) * 18}px)` }}>
      {words.map((w, k) => {
        const on = tt >= p.w[k];
        const cur = on && (k === words.length - 1 || tt < p.w[k + 1]);
        const pop = cur ? interpolate(tt - p.w[k], [0, 0.08, 0.2], [1, 1.12, 1], clamp) : 1;
        return (
          <span key={k} style={{ display: 'inline-block', marginRight: 14, color: on ? C.red : 'rgba(43,27,23,0.6)',
            transform: `scale(${pop})`, background: cur ? 'rgba(245,183,0,0.35)' : 'transparent', borderRadius: 10, padding: '0 4px' }}>{w}</span>
        );
      })}
    </div>
  );
};

