// Brand overlays for em Hưng's KiotViet POS-set video (1080×1920).
// Visual system reused from video/kiotviet-promo (approved): Be Vietnam Pro 500–900,
// blue #006FFF / sky #00B2FF / navy #0C2D5E / green #12A02A, white cards r 28–40, soft navy shadow.
// Safe zone for Reels/TikTok UI: key content inside x 64–956, y 210–1440.
import React from 'react';
import { AbsoluteFill, Img, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from './theme';

const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const OUT = Easing.bezier(0.16, 1, 0.3, 1); // expo-out: fast arrive, long settle
const BACK = Easing.bezier(0.34, 1.45, 0.5, 1); // real overshoot for pops
const SHADOW = '0 18px 48px rgba(12,45,94,0.22), 0 4px 12px rgba(12,45,94,0.10)';

const prog = (f: number, a: number, d: number, e = OUT) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: e });

// ---------- persistent logo badge (top-left, inside safe zone) ----------
export const LogoBadge: React.FC<{ hideAfter?: number }> = ({ hideAfter }) => {
  const f = useCurrentFrame();
  const inT = prog(f, 0, 14);
  const outT = hideAfter ? prog(f, hideAfter, 10, Easing.in(Easing.cubic)) : 0;
  return (
    <div
      style={{
        position: 'absolute', left: 64, top: 214, height: 76, padding: '0 26px', borderRadius: 999, background: 'rgba(255,255,255,0.94)',
        display: 'flex', alignItems: 'center', boxShadow: SHADOW, opacity: inT * (1 - outT), transform: `translateX(${(1 - inT) * -40}px)`,
      }}
    >
      <Img src={staticFile('img/logo-full.png')} style={{ height: 40 }} />
    </div>
  );
};

// ---------- numbered feature card (doc-park pill deal language: slide + overshoot, then rest) ----------
export const FeatureCard: React.FC<{ n: number; title: string; sub?: string; top?: number; delay?: number; children?: React.ReactNode }> = ({ n, title, sub, top = 318, delay = 4, children }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const inT = prog(f, delay, 16);
  const chip = prog(f, delay + 2, 14, BACK);
  const tT = prog(f, delay + 3, 14); // title rides in with the box: no empty white card
  const sT = prog(f, delay + 8, 14);
  const outT = prog(f, D - 9, 9, Easing.in(Easing.cubic));
  const sweep = interpolate(f, [delay + 14, delay + 34], [-40, 140], cl);
  return (
    <div
      style={{
        position: 'absolute', left: 64, right: 124, top, borderRadius: 36, background: 'rgba(255,255,255,0.96)', boxShadow: SHADOW,
        padding: '30px 34px 32px 30px', display: 'flex', gap: 26, alignItems: 'flex-start', overflow: 'hidden',
        transform: `translateX(${(1 - inT) * -120}px) translateY(${outT * -30}px)`, opacity: Math.min(inT * 1.6, 1) * (1 - outT), fontFamily: FONT,
      }}
    >
      <div
        style={{
          flex: '0 0 auto', width: 96, height: 96, borderRadius: 28, background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`, color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, transform: `scale(${chip})`,
          boxShadow: '0 10px 24px rgba(0,111,255,0.35)',
        }}
      >
        {n > 0 ? String(n).padStart(2, '0') : <Img src={staticFile('img/logo-mark.png')} style={{ height: 60, filter: 'brightness(0) invert(1)' }} />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 52, lineHeight: 1.12, fontWeight: 900, color: C.navy, letterSpacing: -0.5, textWrap: 'balance', opacity: tT, transform: `translateY(${(1 - tT) * 18}px)` }}>{title}</div>
        <div style={{ fontSize: 36, lineHeight: 1.34, fontWeight: 600, color: C.text, marginTop: 12, textWrap: 'balance', whiteSpace: 'pre-line', opacity: sT, transform: `translateY(${(1 - sT) * 14}px)` }}>{sub}</div>
        {children}
      </div>
      {/* one soft light pass across the card as it settles */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${sweep}%`, width: '22%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.65), transparent)', transform: 'skewX(-18deg)', pointerEvents: 'none' }} />
    </div>
  );
};

// ---------- payment success burst: tick badge + amount roll ----------
export const PaidBurst: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const t = prog(f, at, 16, BACK);
  const ring = prog(f, at + 2, 22);
  const outT = prog(f, D - 9, 9, Easing.in(Easing.cubic));
  if (f < at) return null;
  return (
    <div style={{ position: 'absolute', left: 64, right: 124, top: 1060, display: 'flex', justifyContent: 'center', opacity: 1 - outT, fontFamily: FONT }}>
      <div
        style={{
          position: 'relative', display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 40, padding: '24px 40px 24px 24px',
          boxShadow: '0 18px 48px rgba(18,160,42,0.30)', transform: `scale(${0.6 + 0.4 * t})`, opacity: Math.min(1, t * 1.6),
        }}
      >
        <div style={{ position: 'relative', width: 104, height: 104 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 999, border: `6px solid ${C.greenBright}`, transform: `scale(${1 + ring * 0.7})`, opacity: 1 - ring }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: 999, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>✓</div>
        </div>
        <div>
          <div style={{ fontSize: 30, fontWeight: 700, color: C.muted }}>Đã nhận thanh toán</div>
          <div style={{ display: 'flex', alignItems: 'baseline', fontWeight: 900, color: C.green, fontSize: 72, letterSpacing: -1 }}>
            +125.000
            <span style={{ fontSize: 52, marginLeft: 6 }}>đ</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- end card: blurred set, logo, contact ----------
const PhoneIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="#fff">
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
  </svg>
);

export const Outro: React.FC<{ start: number; name?: string; phone?: string; veilFrom0?: boolean; pulses?: number[]; avatar?: string }> = ({ start, name = 'Liên hệ em Hưng KiotViet', phone = '0327 012 877', veilFrom0, pulses = [], avatar }) => {
  const f0 = useCurrentFrame();
  const f = f0 - start;
  // entered through the iris: the light end-card veil is already up, so the circle reveals the card itself
  const veil = veilFrom0 ? 1 : prog(f, 0, 22, Easing.bezier(0.4, 0, 0.2, 1));
  if (f < 0 && !veilFrom0) return null;
  const logo = prog(f, 8, 18, BACK);
  const head = prog(f, 18, 16);
  const rule = prog(f, 26, 14);
  const nameT = prog(f, 32, 16);
  const phoneT = prog(f, 40, 18, BACK);
  const pulse = 1 + 0.025 * Math.sin(Math.max(0, f - 60) * 0.16) * (f > 60 ? 1 : 0);
  const sweep = interpolate(f, [58, 84], [-40, 140], cl);
  const qrT = prog(f, 58, 18, BACK);
  const nudge = f > 80 ? Math.sin((f - 80) * 0.3) * 8 : 0;
  // beat bumps on the phone pill and the QR card (shot-local frames of bar downbeats): the end card keeps breathing with the music
  const bump = pulses.reduce((m, p) => Math.max(m, interpolate(f0 - p, [0, 2, 12], [0, 1, 0], cl)), 0);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <AbsoluteFill style={{ ...(veilFrom0 ? {} : { backdropFilter: `blur(${veil * 16}px)` }), background: `rgba(240,242,246,${veil * 0.82})` }} />
      <AbsoluteFill style={{ background: `radial-gradient(900px 700px at 50% 42%, rgba(0,178,255,${veil * 0.16}), transparent 70%)` }} />
      <div style={{ position: 'absolute', left: 64, right: 64, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <Img src={staticFile('img/logo-full.png')} style={{ height: 100, opacity: Math.min(1, logo * 1.4), transform: `scale(${0.7 + 0.3 * logo})` }} />
        <div style={{ marginTop: 40, fontSize: 52, fontWeight: 800, color: C.navy, opacity: head, transform: `translateY(${(1 - head) * 24}px)` }}>
          Phần mềm & thiết bị <span style={{ color: C.blue }}>bán hàng</span>
        </div>
        <div style={{ marginTop: 28, height: 6, width: 220 * rule, borderRadius: 3, background: `linear-gradient(90deg, ${C.sky}, ${C.blue})` }} />
        {avatar ? (
          // the face viewers have just watched consulting the chefs: the call goes to someone they have already seen
          <div style={{ marginTop: 30, display: 'flex', alignItems: 'center', gap: 26, opacity: nameT, transform: `translateY(${(1 - nameT) * 24}px)` }}>
            <Img src={staticFile(avatar)} style={{ width: 150, height: 150, borderRadius: 999, border: `6px solid ${C.sky}`, boxShadow: '0 12px 30px rgba(0,111,255,0.3)', transform: `scale(${0.8 + 0.2 * nameT})` }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 54, fontWeight: 900, color: C.navy, lineHeight: 1.1 }}>{name}</div>
              <div style={{ marginTop: 8, fontSize: 36, fontWeight: 700, color: C.blue, lineHeight: 1.15 }}>người tư vấn cho các bếp trưởng</div>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 34, fontSize: 56, fontWeight: 800, color: C.navy, opacity: nameT, transform: `translateY(${(1 - nameT) * 24}px)` }}>{name}</div>
        )}
        <div
          style={{
            position: 'relative', overflow: 'hidden', marginTop: 28, display: 'flex', alignItems: 'center', gap: 26, padding: '26px 54px 26px 30px', borderRadius: 999,
            background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`, boxShadow: '0 22px 50px rgba(0,111,255,0.40)',
            opacity: Math.min(1, phoneT * 1.5), transform: `scale(${(0.7 + 0.3 * phoneT) * pulse * (1 + 0.05 * bump)})`,
          }}
        >
          <div style={{ width: 92, height: 92, borderRadius: 999, background: 'rgba(255,255,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PhoneIcon s={52} />
          </div>
          <div style={{ fontSize: 88, fontWeight: 900, color: '#fff', letterSpacing: 1, fontVariantNumeric: 'tabular-nums' }}>{phone}</div>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${sweep}%`, width: '18%', background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.45), transparent)', transform: 'skewX(-18deg)' }} />
        </div>
        {/* Zalo QR (supplied by the user) — kept sharp and large enough to scan off a phone screen */}
        <div
          style={{
            marginTop: avatar ? 70 : 110, display: 'flex', alignItems: 'center', gap: 28, padding: 20, paddingRight: 34, borderRadius: 36, background: '#fff',
            boxShadow: '0 18px 48px rgba(12,45,94,0.18)', opacity: Math.min(1, qrT * 1.5), transform: `translateY(${(1 - qrT) * 50}px) scale(${(0.85 + 0.15 * qrT) * (1 + 0.025 * bump)})`,
          }}
        >
          <Img src={staticFile('img/zalo-qr.jpg')} style={{ width: 360, height: 360, display: 'block', borderRadius: 12 }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 52, fontWeight: 900, color: C.navy, lineHeight: 1.15 }}>Quét mã QR</div>
            <div style={{ fontSize: 52, fontWeight: 900, color: C.orange, lineHeight: 1.15 }}>nhận ưu đãi</div>
            <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 10, fontSize: 38, fontWeight: 700, color: C.blue, transform: `translateX(${nudge}px)` }}>
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              Mở camera để quét
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
