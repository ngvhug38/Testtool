// v2 overlays: pain-point hook synced to the VO, device checklist chips, burned-in captions.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from './theme';

const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const BACK = Easing.bezier(0.34, 1.45, 0.5, 1);
const prog = (f: number, a: number, d: number, e = OUT) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: e });
const SHADOW = '0 18px 48px rgba(12,45,94,0.22), 0 4px 12px rgba(12,45,94,0.10)';

// ---------- hook: the pain point lands phrase by phrase, then the turn to the solution ----------
// cues = segment-local frames of VO phrases: [khách nước ngoài, order nhầm món, tính tiền sai, xem ngay]
export const HookV2: React.FC<{ cues: number[]; dur: number }> = ({ cues, dur }) => {
  const f = useCurrentFrame();
  const [c0, c1, c2, c3] = cues;
  const a = interpolate(f, [0, 4], [0.7, 1], cl);
  const b = prog(f, c1, 14, BACK);
  const c = prog(f, c2, 14, BACK);
  const strike = prog(f, c3 - 4, 10, Easing.inOut(Easing.cubic)); // problems get crossed out as the turn comes
  const d = prog(f, c3, 16, BACK);
  const bob = f > c3 + 16 ? Math.sin((f - c3 - 16) * 0.35) * 10 : 0;
  const outT = prog(f, dur - 7, 7, Easing.in(Easing.cubic));
  const shake = (cue: number) => (f >= cue && f < cue + 8 ? Math.sin((f - cue) * 2.6) * (8 - (f - cue)) * 1.6 : 0);
  const problem = (t: number, cue: number): React.CSSProperties => ({
    display: 'inline-block', position: 'relative', whiteSpace: 'nowrap', fontSize: 92, lineHeight: 1.08, fontWeight: 900, color: '#fff', letterSpacing: -1.5,
    background: C.orange, borderRadius: 22, padding: '4px 26px 10px', marginTop: 18, boxShadow: '0 14px 36px rgba(255,138,0,0.45)',
    opacity: Math.min(1, t * 1.6), transform: `translateX(${shake(cue)}px) scale(${0.7 + 0.3 * t}) rotate(${(1 - t) * -4}deg)`,
  });
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - outT }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,26,51,0.88) 0%, rgba(10,26,51,0.70) 38%, rgba(10,26,51,0.15) 62%, rgba(10,26,51,0.45) 100%)' }} />
      <div style={{ position: 'absolute', left: 64, right: 124, top: 260, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 60, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', opacity: a, transform: `translateY(${(1 - a) * 24}px)`, textShadow: '0 4px 18px rgba(0,0,0,0.4)' }}>
          Quán có khách nước ngoài…
        </div>
        {[
          { t: b, cue: c1, text: 'Order nhầm món?' },
          { t: c, cue: c2, text: 'Tính tiền sai?' },
        ].map((p) => (
          <div key={p.text} style={problem(p.t, p.cue)}>
            {p.text}
            <div style={{ position: 'absolute', left: 14, right: 14, top: '52%', height: 10, borderRadius: 5, background: '#fff', transformOrigin: 'left center', transform: `scaleX(${strike})`, opacity: 0.95 }} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 64, right: 124, top: 1120, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 22, padding: '26px 44px', borderRadius: 999, background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`,
            color: '#fff', fontSize: 52, fontWeight: 900, boxShadow: '0 22px 50px rgba(0,111,255,0.45)',
            opacity: Math.min(1, d * 1.5), transform: `translateY(${(1 - d) * 60 + bob}px) scale(${0.75 + 0.25 * d})`,
          }}
        >
          Xem ngay bộ máy này
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4v15M5 13l7 7 7-7" />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- device checklist: each chip lands on the word that names it ----------
export const DeviceChips: React.FC<{ items: { label: string; at: number }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    // the card grows with each chip (row height opens as the chip lands), so it never shows an empty block
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {items.map((it, i) => {
        const t = prog(f, it.at, 14, BACK);
        const open = prog(f, it.at - 2, 10);
        return (
          <div key={it.label} style={{ height: 80 * open, marginTop: (i === 0 ? 20 : 14) * open }}>
            {chip(it, t, interpolate(f, [it.at, it.at + 6, it.at + 22], [0, 1, 0], cl))}
          </div>
        );
      })}
    </div>
  );
};
const chip = (it: { label: string }, t: number, lit: number) => (
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 16, padding: '12px 22px 12px 14px', borderRadius: 999, background: '#EEF5FF',
              border: `2px solid rgba(0,111,255,${0.15 + lit * 0.6})`, fontSize: 44, fontWeight: 800, color: C.navy,
              opacity: Math.min(1, t * 1.6), transform: `translateX(${(1 - t) * 60}px) scale(${0.9 + 0.1 * t})`, fontFamily: FONT,
            }}
          >
            <span style={{ width: 44, height: 44, flex: '0 0 auto', borderRadius: 999, background: C.green, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</span>
            {it.label}
          </div>
);

// ---------- burned-in captions (phrase level, above the platform UI zone) ----------
// bottom-anchored at y 1420 so 3-line captions stay inside the safe zone
export const Captions: React.FC<{ items: { text: string; from: number; to: number }[]; bottom?: number }> = ({ items, bottom = 1420 }) => {
  const f = useCurrentFrame();
  const cur = items.find((c) => f >= c.from && f < c.to);
  if (!cur) return null;
  const t = prog(f, cur.from, 6);
  return (
    <div style={{ position: 'absolute', left: 64, right: 124, bottom: 1920 - bottom, display: 'flex', justifyContent: 'center', fontFamily: FONT }}>
      <div
        style={{
          maxWidth: '100%', textAlign: 'center', textWrap: 'balance', padding: '14px 28px 18px', borderRadius: 24, background: 'rgba(10,26,51,0.78)',
          color: '#fff', fontSize: 60, lineHeight: 1.24, fontWeight: 800, whiteSpace: 'pre-line', boxShadow: SHADOW, opacity: t, transform: `translateY(${(1 - t) * 10}px)`,
        }}
      >
        {cur.text}
      </div>
    </div>
  );
};
