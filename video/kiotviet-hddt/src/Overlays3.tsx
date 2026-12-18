// Tutorial overlays for the e-invoice-on-mobile video: hook, step header, result badge.
// Layout rule for a phone tutorial: text lives in the top band (y 214–~560) so the phone's own
// buttons (checkbox, Hoàn thành, Tải PDF, bottom ~1250–1650) stay visible. Safe zone x 64–956.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from './theme';

const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const BACK = Easing.bezier(0.34, 1.45, 0.5, 1);
const prog = (f: number, a: number, d: number, e = OUT) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: e });
const SHADOW = '0 18px 48px rgba(12,45,94,0.22), 0 4px 12px rgba(12,45,94,0.10)';

// ---------- hook: question → answer pills, synced to the VO ----------
export const HookHD: React.FC<{ cues: number[]; dur: number }> = ({ cues, dur }) => {
  const f = useCurrentFrame();
  const [, c1, c2] = cues;
  const a = prog(f, 0, 12);
  const b = prog(f, c1, 14, BACK);
  const c = prog(f, c2, 14, BACK);
  const bob = f > c2 + 16 ? Math.sin((f - c2 - 16) * 0.35) * 8 : 0;
  const outT = prog(f, dur - 7, 7, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - outT }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,26,51,0.90) 0%, rgba(10,26,51,0.72) 34%, rgba(10,26,51,0.10) 58%, rgba(10,26,51,0) 100%)' }} />
      <div style={{ position: 'absolute', left: 64, right: 124, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 50, fontWeight: 800, color: 'rgba(255,255,255,0.92)', opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>Khách cần</div>
        <div style={{ fontSize: 88, lineHeight: 1.05, fontWeight: 900, color: '#fff', letterSpacing: -1.5, opacity: a, transform: `translateY(${(1 - a) * 30}px)`, textShadow: '0 6px 22px rgba(0,0,0,0.35)' }}>
          hóa đơn điện tử
          <br />
          ngay tại quầy?
        </div>
        <div
          style={{
            marginTop: 26, fontSize: 60, fontWeight: 900, color: '#fff', background: C.orange, borderRadius: 22, padding: '6px 28px 12px',
            boxShadow: '0 14px 36px rgba(255,138,0,0.45)', opacity: Math.min(1, b * 1.6), transform: `scale(${0.7 + 0.3 * b}) rotate(${(1 - b) * -4}deg)`, transformOrigin: 'left center',
          }}
        >
          Xuất ngay trên điện thoại
        </div>
        <div
          style={{
            marginTop: 22, display: 'flex', alignItems: 'center', gap: 18, padding: '18px 36px', borderRadius: 999, background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`,
            color: '#fff', fontSize: 50, fontWeight: 900, boxShadow: '0 22px 50px rgba(0,111,255,0.45)',
            opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 50 + bob}px) scale(${0.75 + 0.25 * c})`, transformOrigin: 'left center',
          }}
        >
          Chỉ vài chạm
          <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4v15M5 13l7 7 7-7" />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- step header: "BƯỚC n" chip + short action, KiotViet mark on the right ----------
export const StepCard: React.FC<{ n: number; title: string; total?: number }> = ({ n, title, total = 5 }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const inT = prog(f, 2, 14);
  const chip = prog(f, 4, 14, BACK);
  const tT = prog(f, 5, 14);
  const outT = prog(f, D - 8, 8, Easing.in(Easing.cubic));
  const sweep = interpolate(f, [14, 34], [-40, 140], cl);
  return (
    <div
      style={{
        position: 'absolute', left: 64, right: 124, top: 214, borderRadius: 30, background: 'rgba(255,255,255,0.97)', boxShadow: SHADOW,
        padding: '16px 24px 16px 16px', display: 'flex', alignItems: 'center', gap: 20, overflow: 'hidden', fontFamily: FONT,
        transform: `translateX(${(1 - inT) * -110}px) translateY(${outT * -24}px)`, opacity: Math.min(inT * 1.6, 1) * (1 - outT),
      }}
    >
      <div
        style={{
          flex: '0 0 auto', borderRadius: 22, background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`, color: '#fff', padding: '10px 20px 12px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1, transform: `scale(${chip})`, boxShadow: '0 10px 24px rgba(0,111,255,0.35)',
        }}
      >
        <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: 2 }}>BƯỚC</span>
        <span style={{ fontSize: 56, fontWeight: 900, marginTop: 2 }}>{n}</span>
      </div>
      <div style={{ flex: 1, minWidth: 0, opacity: tT, transform: `translateY(${(1 - tT) * 16}px)` }}>
        <div style={{ fontSize: 44, lineHeight: 1.12, fontWeight: 900, color: C.navy, letterSpacing: -0.5, textWrap: 'balance' }}>{title}</div>
        {/* progress dots: where we are in the 5 steps */}
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          {Array.from({ length: total }, (_, i) => (
            <div key={i} style={{ width: i + 1 === n ? 40 : 14, height: 10, borderRadius: 5, background: i + 1 <= n ? C.blue : '#D5E3F7' }} />
          ))}
        </div>
      </div>
      <Img src={staticFile('img/logo-mark.png')} style={{ height: 54, flex: '0 0 auto', opacity: tT }} />
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${sweep}%`, width: '22%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.65), transparent)', transform: 'skewX(-18deg)', pointerEvents: 'none' }} />
    </div>
  );
};

// ---------- result: green tick badge "Khách nhận đủ hóa đơn" ----------
export const DoneBadge: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const t = prog(f, at, 16, BACK);
  const ring = prog(f, at + 2, 22);
  const outT = prog(f, D - 9, 9, Easing.in(Easing.cubic));
  if (f < at) return null;
  return (
    <div style={{ position: 'absolute', left: 64, right: 124, top: 214, display: 'flex', justifyContent: 'center', opacity: 1 - outT, fontFamily: FONT }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 40, padding: '22px 40px 22px 22px',
          boxShadow: '0 18px 48px rgba(18,160,42,0.30)', transform: `scale(${0.6 + 0.4 * t})`, opacity: Math.min(1, t * 1.6),
        }}
      >
        <div style={{ position: 'relative', width: 96, height: 96 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 999, border: `6px solid ${C.greenBright}`, transform: `scale(${1 + ring * 0.7})`, opacity: 1 - ring }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: 999, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>✓</div>
        </div>
        <div>
          <div style={{ fontSize: 30, fontWeight: 700, color: C.muted }}>Gửi qua Zalo · file PDF</div>
          <div style={{ fontSize: 50, fontWeight: 900, color: C.green, lineHeight: 1.1 }}>Khách nhận đủ hóa đơn</div>
        </div>
      </div>
    </div>
  );
};
