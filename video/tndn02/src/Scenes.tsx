import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { C, FONT, FPS, W, H, CHANNEL } from './theme';
import { clamp, ease, rand, useEnvelope } from './parts';
import { Shot } from './timeline';

// ───────────────── CONFETTI (counter-confetti burst physics, used on step 15 success)
const PAL = ['#ff6b8b', '#ffb347', '#ffe86b', '#7bff9e', '#5fd8ff', '#6c8cff', '#c86cff', '#F5B700'];
const BITS = Array.from({ length: 96 }, (_, i) => {
  const isRect = rand(i * 3) > 0.4; const w = 14 + rand(i + 2) * 16;
  const a = (i / 96) * Math.PI * 2 + rand(i + 7) * 0.4; const sp = 700 + rand(i * 5 + 1) * 1100;
  return { w, h: isRect ? 22 + rand(i + 5) * 18 : w, color: PAL[i % 8], x0: Math.cos(a) * 40, y0: Math.sin(a) * 40,
    vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 650, g: 1500 + rand(i + 60) * 700,
    spin: (rand(i + 90) - 0.5) * 1500, d: rand(i + 120) * 0.08 };
});
export const Confetti: React.FC<{ f: number; at: number; cx: number; cy: number }> = ({ f, at, cx, cy }) => {
  const t0 = (f - at) / FPS;
  if (t0 < 0 || t0 > 3.2) return null;
  return (
    <>
      {BITS.map((b, i) => {
        const t = t0 - b.d; if (t < 0) return null;
        const x = cx + b.x0 + b.vx * t; const y = cy + b.y0 + b.vy * t + 0.5 * b.g * t * t;
        const op = t > 2.2 ? Math.max(0, 1 - (t - 2.2) / 0.8) : 1;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: b.w, height: b.h, background: b.color, borderRadius: b.h === b.w ? b.w : 3, opacity: op, transform: `rotate(${b.spin * t}deg)` }} />;
      })}
      {/* impact ring */}
      <div style={{ position: 'absolute', left: cx - 120, top: cy - 120, width: 240, height: 240, borderRadius: 120, border: `5px solid ${C.gold}`,
        opacity: Math.max(0, 1 - t0 / 0.6) * 0.9, transform: `scale(${0.35 + Math.min(1, t0 / 0.6) * 2.6})` }} />
    </>
  );
};

// ───────────────── OUTRO · logo-shrink-wordmark-lockup (vertical adaptation: icon yields upward)
export const OUTRO_LOCK = 36; // frame where the ring lands (impact)
export const OutroScene: React.FC<{ s: Shot; tags?: [string, string] }> = ({ s, tags = ['#SepHungTrumKiotviet #Mau02TNDN #ThueTNDN', '#BangKeThuMua #KhongCoHoaDon #KeToan'] }) => {
  const { f } = useEnvelope(s.dur);
  const D = 132; // card's lockup length @30fps
  const u = (a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a * D, b * D], [0, 1], { ...clamp, easing: e });
  const shrink = u(0.02, 0.28);
  const brake = f > 0.26 * D && f < 0.37 * D ? Math.sin(Math.PI * (f - 0.26 * D) / (0.11 * D)) * 0.06 : 0;
  const sc = 5.4 + (1 - 5.4) * shrink + brake;
  const heal = u(0.1, 0.28);
  const yield_ = u(0.34, 0.47);
  const iconY = 760 - yield_ * 300;
  const letters = CHANNEL.split('');
  const n = letters.length;
  const tag = u(0.72, 0.84, Easing.out(Easing.cubic));
  const cta = interpolate(f, [66, 84], [0, 1], { ...clamp, easing: ease });
  const fadeOut = interpolate(f, [s.dur - 10, s.dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      {/* icon: show-state (glowing gold ring with gap) → clean state (solid disc + check) */}
      <div style={{ position: 'absolute', left: W / 2 - 90, top: iconY - 90, width: 180, height: 180, transform: `scale(${sc})` }}>
        <svg width={180} height={180} viewBox="0 0 180 180" style={{ position: 'absolute', opacity: 1 - heal, filter: 'drop-shadow(0 0 12px rgba(245,183,0,0.9))' }}>
          <path d="M 90 12 A 78 78 0 1 1 22 51" fill="none" stroke={C.gold} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', inset: 6, borderRadius: 90, background: C.gold, opacity: heal, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width={96} height={96} viewBox="0 0 96 96"><path d="M 20 50 L 40 70 L 78 28" fill="none" stroke={C.red} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      {/* wordmark letters */}
      <div style={{ position: 'absolute', left: 0, width: W, top: 640, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 72, letterSpacing: -1, color: C.white, whiteSpace: 'pre' }}>
        {letters.map((ch, i) => {
          const st = 0.46 + (i * (0.7 - 0.46 - 0.1)) / n;
          const v = u(st, st + 0.1, Easing.out(Easing.cubic));
          return <span key={i} style={{ display: 'inline-block', opacity: v, transform: `translateY(${(1 - v) * 24}px)` }}>{ch}</span>;
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 790, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, letterSpacing: 6, color: C.gold, opacity: tag }}>
        HƯỚNG DẪN THUẾ & KẾ TOÁN
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: cta, transform: `translateY(${(1 - cta) * 40}px)` }}>
        <div style={{ background: C.white, color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: '22px 60px', borderRadius: 70 }}>LƯU LẠI & CHIA SẺ</div>
        <div style={{ border: `4px solid ${C.gold}`, color: C.gold, fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: '18px 60px', borderRadius: 70 }}>+ FOLLOW KÊNH</div>
        <div style={{ marginTop: 40, fontFamily: FONT, fontWeight: 500, fontSize: 30, color: '#FFD0C8', textAlign: 'center', lineHeight: 1.6 }}>
          {tags[0]}<br />{tags[1]}
        </div>
        <div style={{ marginTop: 30, fontFamily: FONT, fontWeight: 600, fontSize: 30, color: '#FFC2B8', textAlign: 'center' }}>Căn cứ: Thông tư 20/2026/TT-BTC · Nghị định 320/2025/NĐ-CP</div>
      </div>
    </AbsoluteFill>
  );
};
export { H };
