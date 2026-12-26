import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { C, FONT, FPS, W, H, CHANNEL } from './theme';
import { clamp, ease, easeOut5, rand, Rich, useEnvelope } from './parts';
import { LEAD, Shot } from './timeline';
import CUES from './cues.json';
const cue = (id: string, i: number) => (CUES as Record<string, number[]>)[id][i];

const sec = (t: number) => LEAD + Math.round(t * FPS);

// ───────────────── HOOK · cel-flash-stomp (adapted: vertical, brand red/deep-red flash pair)
export const HOOK_WORDS = [
  { at: 0, lines: ['DOANH THU', '≤ 1 TỶ?'], rot: 2.5, size: 140 },
  { at: cue('hook', 1), lines: ['KHÔNG NỘP', 'THUẾ GTGT, TNCN'], rot: -2.5, size: 104 },
  { at: cue('hook', 2), lines: ['NHƯNG PHẢI', 'THÔNG BÁO!'], rot: 2.5, size: 120 },
  { at: cue('hook', 4), lines: ['CHỈ', '9 BƯỚC'], rot: -2, size: 150 },
  { at: cue('hook', 5), lines: ['⚠ BƯỚC 3', 'DỄ CHỌN SAI!'], rot: 0, last: true, size: 124 },
];
export const HOOK_END = cue('hook', 6);
export const hookWordFrame = (i: number) => (i === 0 ? 0 : sec(HOOK_WORDS[i].at));
const LAND = 6;

export const HookScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, exit } = useEnvelope(s.dur);
  let idx = 0;
  HOOK_WORDS.forEach((_, i) => { if (f >= hookWordFrame(i)) idx = i; });
  const w = HOOK_WORDS[idx];
  const t = f - hookWordFrame(idx);
  const scale = t < 4
    ? interpolate(t, [0, 4], [1.18, 0.98], { ...clamp, easing: easeOut5 })
    : interpolate(t, [4, LAND], [0.98, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const ft = t - LAND;
  const flashLen = w.last ? 8 : 6;
  const flashing = ft >= 0 && ft < flashLen && idx > 0;
  const bg = flashing && Math.floor(ft / 2) % 2 === 0 ? (w.last ? '#3D0306' : C.redDeep) : C.red;
  // after the last stomp: title demotes upward, phone proof rises, CTA bar
  const demote = interpolate(f, [sec(HOOK_END), sec(HOOK_END) + 16], [0, 1], { ...clamp, easing: ease });
  const phoneIn = interpolate(f, [sec(HOOK_END + 0.1), sec(HOOK_END + 0.1) + 20], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const bar = interpolate(f, [sec(HOOK_END + 0.12), sec(HOOK_END + 0.12) + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const yWord = 540 - demote * 190;
  const sWord = 1 - demote * 0.42;
  return (
    <AbsoluteFill style={{ background: bg, opacity: exit }}>
      <div style={{ position: 'absolute', left: 0, top: yWord - 260, width: W, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${scale * sWord}) rotate(${w.rot * (1 - demote)}deg)`, textAlign: 'center' }}>
          {w.lines.map((l, i) => (
            <div key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: w.size, lineHeight: 1.04, letterSpacing: -2,
              color: i === 1 || w.last ? C.gold : C.white, textShadow: '0 10px 0 rgba(0,0,0,0.18)' }}>{l}</div>
          ))}
        </div>
      </div>
      {true ? (
        <div style={{ position: 'absolute', left: (W - 560) / 2, top: 1060 - phoneIn * 420 + (1 - interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) })) * 600 + Math.sin(f / 18) * 8 * (1 - phoneIn), width: 560, perspective: 1800 }}>
          <Img src={staticFile('phones/a22.png')} style={{ width: 560, transform: `rotateY(${-10 * (1 - phoneIn) - 4}deg) rotateX(5deg)`, filter: 'drop-shadow(0 40px 50px rgba(0,0,0,0.45))' }} />
          <div style={{ position: 'absolute', right: 10, top: -44, fontFamily: FONT, fontWeight: 600, fontSize: 24, color: '#FFD0C8' }}>màn hình mô phỏng</div>
        </div>
      ) : null}
      <div style={{ position: 'absolute', left: 60, right: 140, bottom: 540, height: 120, borderRadius: 60, background: C.ink, opacity: bar, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: C.gold }}>XEM ĐẾN BƯỚC 3 ĐỂ KHÔNG CHỌN SAI ▼</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── INTRO · title card with staggered lines (list-reveal rhythm)
export const IntroScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const line = (i: number) => interpolate(f, [4 + i * 7, 4 + i * 7 + 16], [0, 1], { ...clamp, easing: ease });
  const L = (i: number, el: React.ReactNode) => (
    <div style={{ opacity: line(i), transform: `translateY(${(1 - line(i)) * 40}px)` }}>{el}</div>
  );
  return (
    <AbsoluteFill style={{ opacity: a, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center', width: 940 }}>
        {L(0, <div style={{ background: C.gold, color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 34, padding: '10px 30px', borderRadius: 40 }}>{CHANNEL.toUpperCase()} HƯỚNG DẪN</div>)}
        {L(1, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.white, lineHeight: 1.05, whiteSpace: 'nowrap' }}>THÔNG BÁO DOANH THU</div>)}
        {L(2, <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, color: C.gold, letterSpacing: -2, whiteSpace: 'nowrap', lineHeight: 1 }}>01/TKN-CNKD</div>)}
        {L(3, <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 40, color: '#FFE0D9' }}>trên ứng dụng <b style={{ color: C.white }}>eTax Mobile</b></div>)}
        {L(4, <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 34, color: '#FFD0C8', lineHeight: 1.5 }}>Thông tư 89/2026/TT-BTC<br />Dành cho HKD, CNKD có <b style={{ color: C.white }}>doanh thu năm từ 1 tỷ trở xuống</b></div>)}
        {L(5, <div style={{ marginTop: 30, border: `3px solid ${C.gold}`, color: C.gold, fontFamily: FONT, fontWeight: 800, fontSize: 38, padding: '14px 40px', borderRadius: 50 }}>HẠN NỘP (DOANH THU 2026): 31/01/2027</div>)}
        {L(6, <div style={{ marginTop: 40, fontFamily: FONT, fontWeight: 500, fontSize: 26, color: '#FFC2B8' }}>Ảnh màn hình minh họa theo tài liệu của Bản tin Thuế</div>)}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── WARNING · slam-entrance cards (score-slam grammar: 8f slam + 16f afterglow + hold)
const WARN = [
  { at: cue('warn', 1), t: '**Phân phối, cung cấp hàng hóa**\nGTGT **1%** · TNCN **0,5%**' },
  { at: cue('warn', 3), t: '**Dịch vụ, xây dựng không bao thầu NVL**\nGTGT **5%** · TNCN **2%**' },
  { at: cue('warn', 5), t: '**Cho thuê tài sản (trừ bất động sản)**\nGTGT **5%** · TNCN **5%**' },
];
export const warnSlamFrames = () => WARN.map((w) => sec(w.at));
export const WARN_TIP_AT = cue('warn', 8);

export const WarnScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const head = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  const tipF = sec(WARN_TIP_AT);
  const tip = interpolate(f, [tipF, tipF + 14], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: 'absolute', left: 60, top: 196, width: 960, opacity: head }}>
        <div style={{ display: 'inline-block', background: C.gold, color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 34, padding: '8px 26px', borderRadius: 40 }}>⚠ LƯU Ý BƯỚC 6</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.red, marginTop: 20, lineHeight: 1.1 }}>Chọn đúng tỷ lệ thuế</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 46, color: C.ink, marginTop: 6 }}>theo nhóm ngành nghề:</div>
      </div>
      {WARN.map((w, i) => {
        const at = sec(w.at); const t = f - at;
        if (t < 0) return null;
        const sc = t < 5 ? interpolate(t, [0, 5], [1.25, 0.97], { ...clamp, easing: Easing.in(Easing.quad) })
          : interpolate(t, [5, 10], [0.97, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
        const op = interpolate(t, [0, 3], [0, 1], clamp);
        const glow = interpolate(t, [5, 21], [1, 0], clamp);
        const top = 470 + i * 250;
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top, width: 960, height: 230, transform: `scale(${sc})`, opacity: op,
            background: C.white, borderRadius: 30, boxShadow: `0 18px 40px rgba(110,6,12,${0.12 + 0.25 * glow}), 0 0 0 ${4 * glow}px ${C.gold}`,
            display: 'flex', alignItems: 'center', gap: 28, padding: '0 40px 0 30px', boxSizing: 'border-box', borderLeft: `16px solid ${C.red}` }}>
            <div style={{ flex: '0 0 76px', height: 76, borderRadius: 38, background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 42, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <Rich text={w.t} size={36} lh={1.38} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 1250, width: 880, height: 230, borderRadius: 30, background: C.red,
        opacity: tip, transform: `translateY(${(1 - tip) * 80}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '0 50px', boxSizing: 'border-box' }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.gold }}>KINH DOANH NHIỀU NGÀNH NGHỀ?</div>
        <Rich text="Bấm **Kê khai doanh thu** nhiều lần — **mỗi ngành một dòng**, đúng tỷ lệ của ngành đó." size={32} color={C.white} bold={C.gold} align="center" />
      </div>
    </AbsoluteFill>
  );
};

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
export const OutroScene: React.FC<{ s: Shot; tags?: [string, string] }> = ({ s, tags = ['#SepHungTrumKiotviet #HoKinhDoanh #eTaxMobile', '#01TKNCNKD #ThongBaoDoanhThu #ThueHKD'] }) => {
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
        HƯỚNG DẪN THUẾ CHO HỘ KINH DOANH
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: cta, transform: `translateY(${(1 - cta) * 40}px)` }}>
        <div style={{ background: C.white, color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: '22px 60px', borderRadius: 70 }}>LƯU LẠI & CHIA SẺ</div>
        <div style={{ border: `4px solid ${C.gold}`, color: C.gold, fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: '18px 60px', borderRadius: 70 }}>+ FOLLOW KÊNH</div>
        <div style={{ marginTop: 40, fontFamily: FONT, fontWeight: 500, fontSize: 30, color: '#FFD0C8', textAlign: 'center', lineHeight: 1.6 }}>
          {tags[0]}<br />{tags[1]}
        </div>
        <div style={{ marginTop: 30, fontFamily: FONT, fontWeight: 600, fontSize: 30, color: '#FFC2B8', textAlign: 'center' }}>Ảnh màn hình minh họa theo tài liệu của Bản tin Thuế</div>
      </div>
    </AbsoluteFill>
  );
};
export { H };
