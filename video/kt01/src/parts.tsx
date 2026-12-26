import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT, CHANNEL, W } from './theme';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ease = Easing.bezier(0.25, 0.46, 0.45, 0.94);
export const easeOut5 = Easing.out(Easing.poly(5));

// deterministic PRNG (mulberry32)
export const rand = (seed: number) => {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** **bold** markup → spans */
export const Rich: React.FC<{ text: string; color?: string; bold?: string; size: number; weight?: number; lh?: number; align?: 'left' | 'center' }> = ({
  text, color = C.ink, bold = C.red, size, weight = 500, lh = 1.42, align = 'left',
}) => (
  <div style={{ fontFamily: FONT, fontSize: size, fontWeight: weight, color, lineHeight: lh, textAlign: align, whiteSpace: 'pre-line' }}>
    {text.split('**').map((p, i) =>
      i % 2 ? <span key={i} style={{ color: bold, fontWeight: 800 }}>{p}</span> : <span key={i}>{p}</span>,
    )}
  </div>
);

export const Header: React.FC<{ progress: number; title?: string; sub?: string }> = ({ progress, title = 'THÔNG BÁO DOANH THU 01/TKN-CNKD', sub = 'HKD doanh thu ≤ 1 tỷ • eTax Mobile • Thông tư 89/2026' }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: 162 }}>
    <div style={{ height: 150, background: `linear-gradient(180deg, ${C.redMid}, ${C.red})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.white, letterSpacing: 0.5 }}>{title}</div>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 26, color: '#FFD9D2' }}>{sub}</div>
    </div>
    <div style={{ height: 12, background: C.redDeep }}>
      <div style={{ height: 12, width: W * progress, background: C.gold }} />
    </div>
  </div>
);

export const Footer: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, bottom: 0, width: W, height: 84, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
    <div style={{ width: 34, height: 34, borderRadius: 17, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 20, color: C.red }}>SH</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.white }}>{CHANNEL}</div>
    <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 24, color: '#FFD9D2' }}>• Hướng dẫn thuế cho hộ kinh doanh</div>
  </div>
);

export const RedBG: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 30%, ${C.redMid} 0%, ${C.red} 45%, ${C.redDeep} 100%)` }}>
      <AbsoluteFill style={{
        backgroundImage: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.045) 0 2px, transparent 2px 64px)',
        transform: `translateX(${(f * 0.6) % 64}px)`,
      }} />
    </AbsoluteFill>
  );
};

export const CreamBG: React.FC = () => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 90) * 30;
  return (
    <AbsoluteFill style={{ background: C.cream, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: 450, left: -380 + drift, top: 980, background: 'radial-gradient(circle, rgba(245,183,0,0.22), transparent 65%)' }} />
      <div style={{ position: 'absolute', width: 1000, height: 1000, borderRadius: 500, left: 560 - drift, top: 420, background: 'radial-gradient(circle, rgba(194,21,29,0.12), transparent 65%)' }} />
    </AbsoluteFill>
  );
};

/** scene envelope: enter 9f (rise + unblur), exit 7f */
export const useEnvelope = (dur: number) => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: ease });
  const exit = interpolate(f, [dur - 7, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  return { f, enter, exit, a: Math.min(enter, exit) };
};
