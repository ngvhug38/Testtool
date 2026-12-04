import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, FPS, W, CHANNEL } from '../theme';
import { clamp, ease, easeOut5, CreamBG, RedBG, Footer, Header, Rich, useEnvelope } from '../parts';
import { Confetti, OutroScene } from '../Scenes';
import vo from './vo.json';

// ───────────────── timeline
export const LEAD = 10;
const ORDER = ['hook', 'intro', 'v1', 'deadline', 'v2', 'v3', 'v4', 'y2027', 'calm', 'outro'] as const;
type Id = (typeof ORDER)[number];
const TAIL: Partial<Record<Id, number>> = { hook: 20, intro: 16, deadline: 30, calm: 40, outro: 75 };
export type HShot = { id: Id; vo: number; from: number; dur: number };
let acc = 0;
export const HSHOTS: HShot[] = ORDER.map((id) => {
  const v = (vo as Record<string, number>)[id];
  const dur = Math.ceil(v * FPS) + LEAD + (TAIL[id] ?? 22);
  const s = { id, vo: v, from: acc, dur };
  acc += dur;
  return s;
});
export const HTOTAL = acc;
const hs = (id: Id) => HSHOTS.find((s) => s.id === id)!;
const sec = (t: number) => LEAD + Math.round(t * FPS);
const RED: Id[] = ['hook', 'intro', 'calm', 'outro'];

const pop = (f: number, at: number, damping = 13) =>
  spring({ frame: f - at, fps: FPS, config: { damping, stiffness: 170, mass: 0.7 } });
const fadeUp = (f: number, at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: ease });
const vnd = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 800, c = C.ink, children, style }) => (
  <div style={{ fontFamily: FONT, fontSize: s, fontWeight: w, color: c, lineHeight: 1.15, ...style }}>{children}</div>
);
const Chip: React.FC<{ bg: string; c: string; s?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg, c, s = 34, children, style }) => (
  <div style={{ display: 'inline-block', background: bg, color: c, fontFamily: FONT, fontWeight: 800, fontSize: s, padding: '10px 28px', borderRadius: 50, ...style }}>{children}</div>
);
const Check: React.FC<{ size: number; bg?: string; fg?: string }> = ({ size, bg = '#1E9E5A', fg = '#fff' }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 96 96"><path d="M 18 50 L 40 72 L 80 26" fill="none" stroke={fg} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

// ───────────────── HOOK: stomp → revenue counter crossing 1 tỷ → stomp → CTA
const CROSS = 3.57;
const HookH: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, exit } = useEnvelope(s.dur);
  const seg = f < sec(1.39) ? 0 : f < sec(4.19) ? 1 : 2;
  const segStart = [0, sec(1.39), sec(4.19)][seg];
  const t = f - segStart;
  const stompScale = t < 4 ? interpolate(t, [0, 4], [1.18, 0.98], { ...clamp, easing: easeOut5 }) : interpolate(t, [4, 6], [0.98, 1], clamp);
  const cf = sec(CROSS);
  const flash = (seg === 1 && f >= cf && f < cf + 6) || (seg === 2 && t >= 6 && t < 14);
  const bg = flash && Math.floor((f - (seg === 1 ? cf : segStart + 6)) / 2) % 2 === 0 ? C.redDeep : 'transparent';
  // counter
  const val = interpolate(f, [sec(1.5), cf, sec(4.0)], [0, 1e9, 1.086e9], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const crossed = f >= cf;
  const shake = crossed && f < cf + 10 ? 12 * Math.exp(-(f - cf) / 2.2) * Math.sin((f - cf) * 3.1) : 0;
  const stamp = pop(f, cf, 10);
  const demote = interpolate(f, [sec(6.3), sec(6.3) + 16], [0, 1], { ...clamp, easing: ease });
  const cta = fadeUp(f, sec(6.46), 12);
  return (
    <AbsoluteFill style={{ opacity: exit, background: bg }}>
      {seg === 0 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${stompScale}) rotate(2deg)`, textAlign: 'center' }}>
            <T s={104} w={900} c={C.white}>HỘ KINH DOANH</T>
            <T s={170} w={900} c={C.gold}>NHÓM 1</T>
          </div>
        </AbsoluteFill>
      ) : null}
      {seg === 1 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
          <T s={54} w={800} c="#FFD9D2" style={{ letterSpacing: 4 }}>DOANH THU 2026</T>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, color: crossed ? C.gold : C.white, marginTop: 10, fontVariantNumeric: 'tabular-nums', letterSpacing: -2 }}>
            {vnd(val)}<span style={{ fontSize: 70 }}>đ</span>
          </div>
          {/* threshold bar */}
          <div style={{ position: 'relative', width: 860, height: 46, borderRadius: 23, background: 'rgba(0,0,0,0.28)', marginTop: 40 }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 860 * Math.min(1, val / 1.2e9), borderRadius: 23, background: crossed ? C.gold : '#FFFFFF' }} />
            <div style={{ position: 'absolute', left: 860 / 1.2 - 3, top: -30, width: 6, height: 106, background: C.white }} />
            <T s={30} w={800} c={C.white} style={{ position: 'absolute', left: 860 / 1.2 - 110, top: 84, width: 220, textAlign: 'center', whiteSpace: 'nowrap' }}>MỐC 1 TỶ</T>
          </div>
          {crossed ? (
            <div style={{ position: 'absolute', top: 1330, transform: `scale(${0.4 + 0.6 * stamp}) rotate(-7deg)`, opacity: Math.min(1, stamp * 2) }}>
              <div style={{ border: `10px solid ${C.gold}`, color: C.gold, fontFamily: FONT, fontWeight: 900, fontSize: 120, padding: '6px 44px', borderRadius: 24 }}>VƯỢT 1 TỶ!</div>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
      {seg === 2 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: `translateY(${-demote * 260}px) scale(${stompScale * (1 - demote * 0.25)})`, textAlign: 'center' }}>
            <T s={190} w={900} c={C.gold}>4 VIỆC</T>
            <T s={150} w={900} c={C.white}>BẮT BUỘC!</T>
          </div>
          <div style={{ position: 'absolute', top: 1180, opacity: cta, transform: `translateY(${(1 - cta) * 40}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <T s={40} w={700} c="#FFD9D2">Tháng 12 làm gì? Tháng 1/2027 làm gì?</T>
            <div style={{ background: C.ink, color: C.gold, fontFamily: FONT, fontWeight: 800, fontSize: 42, padding: '22px 46px', borderRadius: 60 }}>XEM NGAY ĐỂ KHÔNG LỠ HẠN ▼</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────────── INTRO: expected vs actual bar chart
const IntroH: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const b1 = interpolate(f, [sec(2.0), sec(3.4)], [0, 0.5], { ...clamp, easing: ease });
  const b2 = interpolate(f, [sec(5.3), sec(6.9)], [0, 0.76], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const over = b2 > 0.62;
  const ask = pop(f, sec(7.36), 11);
  const row = (label: string, val: number, color: string, note: string, at: number) => (
    <div style={{ opacity: fadeUp(f, at), marginBottom: 54 }}>
      <T s={40} w={700} c="#FFE3DC">{label}</T>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 14 }}>
        <div style={{ height: 70, width: 860 * val, background: color, borderRadius: 14 }} />
        <T s={46} w={900} c={color} style={{ whiteSpace: 'nowrap' }}>{note}</T>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: 'absolute', left: 80, top: 260, width: 920 }}>
        <Chip bg={C.gold} c={C.ink} style={{ opacity: fadeUp(f, 4) }}>TÍNH ĐẾN QUÝ 4/2026</Chip>
        <T s={76} w={900} c={C.white} style={{ marginTop: 30, opacity: fadeUp(f, 10) }}>Nhiều HKD nhóm 1<br />đã <span style={{ color: C.gold }}>vượt mốc 1 tỷ</span></T>
      </div>
      <div style={{ position: 'absolute', left: 80, top: 720, width: 920 }}>
        {row('Dự kiến doanh thu 2026', b1, '#FFFFFF', b1 > 0.48 ? '< 1 tỷ' : '', sec(1.9))}
        {row('Doanh thu thực tế', b2, over ? C.gold : '#FFFFFF', over ? '> 1 tỷ' : '', sec(5.2))}
        <div style={{ position: 'absolute', left: 860 * 0.62, top: -40, width: 6, height: 400, background: 'rgba(255,255,255,0.85)', opacity: fadeUp(f, sec(1.9)) }} />
        <T s={28} w={800} c={C.white} style={{ position: 'absolute', left: 860 * 0.62 - 110, top: -84, width: 220, textAlign: 'center', whiteSpace: 'nowrap', opacity: fadeUp(f, sec(1.9)) }}>MỐC 1 TỶ</T>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1240, textAlign: 'center', transform: `scale(${0.5 + 0.5 * ask})`, opacity: Math.min(1, ask * 2) }}>
        <T s={104} w={900} c={C.gold}>VẬY CẦN LÀM GÌ?</T>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── task scene frame (cream)
const TaskTop: React.FC<{ f: number; k: string; title: React.ReactNode; desc?: string; tag?: string }> = ({ f, k, title, desc, tag }) => {
  const i = fadeUp(f, 0, 12);
  return (
    <div style={{ position: 'absolute', left: 60, top: 200, width: 960, opacity: i, transform: `translateY(${(1 - i) * 26}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Chip bg={C.red} c={C.white} s={38}>{k}</Chip>
        {tag ? <Chip bg={C.gold} c={C.ink} s={28} style={{ marginLeft: 'auto' }}>{tag}</Chip> : null}
      </div>
      <T s={64} w={900} style={{ marginTop: 20 }}>{title}</T>
      {desc ? <div style={{ marginTop: 12 }}><Rich text={desc} size={36} /></div> : null}
    </div>
  );
};
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.white, borderRadius: 28, boxShadow: '0 24px 50px rgba(90,20,20,0.16)', ...style }}>{children}</div>
);

// VIỆC 1: hóa đơn điện tử
const V1: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const doc = pop(f, sec(0.6), 14);
  const c1 = pop(f, sec(5.84)), c2 = pop(f, sec(11.16)), st = pop(f, sec(13.08), 9), ring = fadeUp(f, sec(15.57), 30);
  const yaw = interpolate(f, [0, s.dur], [-14, -4], clamp);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="VIỆC 1/4" tag="SAU KHI NỘP BC DOANH THU" title={<>Đăng ký <span style={{ color: C.red }}>hóa đơn điện tử</span></>}
        desc="Sau khi nộp **báo cáo doanh thu 6 tháng** hoặc **1 năm**." />
      <div style={{ position: 'absolute', left: 70, top: 640, perspective: 1600 }}>
        <div style={{ width: 470, transform: `translateY(${(1 - doc) * 500}px) rotateY(${yaw}deg) rotateZ(-3deg)`, opacity: Math.min(1, doc * 2) }}>
          <Card style={{ overflow: 'hidden', position: 'relative' }}>
            <div style={{ background: C.red, padding: '24px 26px' }}><T s={38} w={900} c={C.white}>HÓA ĐƠN<br />ĐIỆN TỬ</T></div>
            <div style={{ padding: 26 }}>
              {[0.9, 0.7, 0.8, 0.55, 0.75, 0.6].map((w, i) => <div key={i} style={{ height: 18, width: `${w * 100}%`, background: '#EADBD6', borderRadius: 9, marginBottom: 20 }} />)}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
                <div style={{ width: 110, height: 110, background: `repeating-conic-gradient(${C.ink} 0 25%, #fff 0 50%) 0 0/22px 22px`, borderRadius: 6 }} />
                <T s={30} w={900} c={C.red} style={{ alignSelf: 'flex-end' }}>Tổng: ****</T>
              </div>
            </div>
            {st > 0.01 ? (
              <div style={{ position: 'absolute', left: 30, top: 300, transform: `scale(${2.2 - 1.2 * st}) rotate(-14deg)`, opacity: Math.min(1, st * 1.6) }}>
                <div style={{ border: `8px solid ${C.red}`, color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: '4px 20px', borderRadius: 14, background: 'rgba(255,255,255,0.85)' }}>BẮT BUỘC</div>
              </div>
            ) : null}
          </Card>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 580, top: 680, width: 440, display: 'flex', flexDirection: 'column', gap: 30 }}>
        <div style={{ transform: `scale(${c1})`, transformOrigin: 'left center' }}>
          <Card style={{ padding: '22px 26px', borderLeft: `10px solid ${C.red}` }}>
            <T s={26} w={600} c={C.grey}>Căn cứ</T>
            <T s={33} w={900} c={C.red} style={{ whiteSpace: 'nowrap' }}>NĐ 254/2026/NĐ-CP</T>
            <T s={28} w={600} c={C.ink}>Hiệu lực từ <b>01/07/2026</b></T>
          </Card>
        </div>
        <div style={{ transform: `scale(${c2})`, transformOrigin: 'left center' }}>
          <Card style={{ padding: '22px 26px', borderLeft: `10px solid ${C.gold}` }}>
            <T s={26} w={600} c={C.grey}>Áp dụng khi</T>
            <T s={36} w={900}>DT lũy kế trong năm <span style={{ color: C.red }}>&gt; 1 tỷ</span></T>
          </Card>
        </div>
      </div>
      {/* 30-day ring */}
      <div style={{ position: 'absolute', left: 600, top: 1170, width: 400, height: 400, opacity: Math.min(1, ring * 3), transform: `scale(${0.7 + 0.3 * Math.min(1, ring * 2)})` }}>
        <svg width={400} height={400} viewBox="0 0 400 400" style={{ position: 'absolute' }}>
          <circle cx={200} cy={200} r={170} stroke="#EADBD6" strokeWidth={26} fill="none" />
          <circle cx={200} cy={200} r={170} stroke={C.red} strokeWidth={26} fill="none" strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 170} strokeDashoffset={2 * Math.PI * 170 * (1 - ring)} transform="rotate(-90 200 200)" />
        </svg>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <T s={30} w={700} c={C.grey}>trong vòng</T>
          <T s={130} w={900} c={C.red} style={{ lineHeight: 1 }}>{Math.round(30 * ring)}</T>
          <T s={44} w={900}>NGÀY</T>
        </AbsoluteFill>
      </div>
      <div style={{ position: 'absolute', left: 70, top: 1300, width: 500, opacity: fadeUp(f, sec(15.9)) }}>
        <Rich text="kể từ **ngày cuối cùng của kỳ tính thuế** có doanh thu lũy kế vượt ngưỡng" size={34} />
      </div>
    </AbsoluteFill>
  );
};

// HẠN CHÓT: calendar crash zoom
const Deadline: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const at = sec(4.85);
  const p = interpolate(f, [at, at + 6], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.7, 1) });
  const since = f - (at + 6);
  const sh = since >= 0 ? 14 * Math.exp(-since / 1.8) : 0;
  const sx = sh * Math.sin(since * 3.3), sy = sh * 0.7 * Math.sin(since * 4.1 + 0.9);
  const n1 = fadeUp(f, sec(1.2)), n2 = fadeUp(f, sec(3.2)), arrow = interpolate(f, [sec(3.3), sec(4.6)], [0, 1], { ...clamp, easing: ease });
  const form = pop(f, sec(8.22));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="⚠ HẠN CHÓT" title={<>Vượt 1 tỷ trong <span style={{ color: C.red }}>Quý 4/2026</span>?</>} />
      {/* timeline strip */}
      <div style={{ position: 'absolute', left: 60, top: 470, width: 960, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Card style={{ padding: '18px 26px', opacity: n1 }}><T s={26} w={600} c={C.grey}>Hết Quý 4</T><T s={40} w={900}>31/12/2026</T></Card>
        <div style={{ flex: 1, margin: '0 18px', position: 'relative', height: 10 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, height: 10, width: `${arrow * 100}%`, background: C.red, borderRadius: 5 }} />
          <T s={34} w={900} c={C.red} style={{ position: 'absolute', top: -54, width: '100%', textAlign: 'center', opacity: arrow }}>+30 ngày ▶</T>
        </div>
        <Card style={{ padding: '18px 26px', opacity: n2, background: C.red }}><T s={26} w={600} c="#FFD9D2">Hạn cuối</T><T s={40} w={900} c={C.white}>30/01/2027</T></Card>
      </div>
      {/* calendar */}
      <div style={{ position: 'absolute', left: (W - 560) / 2 + sx, top: 720 + sy, width: 560, transform: `scale(${0.55 + 0.45 * p}) rotate(${(1 - p) * -8}deg)`, opacity: p > 0 ? 1 : 0 }}>
        <Card style={{ overflow: 'hidden', textAlign: 'center' }}>
          <div style={{ background: C.red, padding: '20px 0' }}><T s={46} w={900} c={C.white}>THÁNG 1 • 2027</T></div>
          <T s={300} w={900} c={C.ink} style={{ lineHeight: 1.05, letterSpacing: -8 }}>30</T>
          <div style={{ background: C.gold, padding: '16px 0' }}><T s={48} w={900}>HẠN CUỐI</T></div>
        </Card>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1430, display: 'flex', justifyContent: 'center', transform: `scale(${form})` }}>
        <Card style={{ padding: '24px 36px', border: `4px solid ${C.red}`, textAlign: 'center' }}>
          <T s={44} w={900} c={C.red}>Nộp MẪU 01</T>
          <T s={32} w={700}>Đăng ký sử dụng hóa đơn điện tử</T>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// VIỆC 2: sổ S2a
const V2: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const book = pop(f, sec(0.9), 14);
  const startM = 10; // illustrative month
  const mk = fadeUp(f, sec(2.2));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="VIỆC 2/4" title={<>Ghi <span style={{ color: C.red }}>sổ S2a</span></>} desc="Bắt đầu **từ tháng có doanh thu vượt 1 tỷ**." />
      <div style={{ position: 'absolute', left: 60, top: 600, width: 960, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14 }}>
        {Array.from({ length: 12 }, (_, i) => {
          const m = i + 1, on = m >= startM;
          const o = fadeUp(f, sec(1.0) + i * 2, 8);
          return (
            <div key={i} style={{ opacity: o, background: on && mk > 0.5 ? C.red : '#EFE3DE', color: on && mk > 0.5 ? C.white : C.grey, borderRadius: 16, padding: '14px 0', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 32 }}>T{m}</div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 60 + (960 / 6) * 3 + 7, top: 790, width: 480, opacity: mk }}>
        <T s={30} w={800} c={C.red}>▲ Ví dụ: tháng 10 vượt 1 tỷ → ghi S2a từ T10</T>
      </div>
      <div style={{ position: 'absolute', left: (W - 820) / 2, top: 900, width: 820, transform: `translateY(${(1 - book) * 400}px) rotate(${(1 - book) * 6}deg)`, opacity: Math.min(1, book * 2) }}>
        <Card style={{ padding: 0, overflow: 'hidden', display: 'flex' }}>
          <div style={{ width: 70, background: C.redDeep }} />
          <div style={{ flex: 1, padding: '26px 34px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <T s={52} w={900} c={C.red}>SỔ S2a</T><T s={26} w={600} c={C.grey}>Sổ doanh thu bán hàng</T>
            </div>
            <div style={{ display: 'flex', borderBottom: `3px solid ${C.ink}`, marginTop: 16, paddingBottom: 8 }}>
              {['Ngày', 'Diễn giải', 'Doanh thu'].map((h, i) => <T key={i} s={26} w={800} style={{ flex: i === 1 ? 2 : 1, textAlign: i === 2 ? 'right' : 'left' }}>{h}</T>)}
            </div>
            {Array.from({ length: 6 }, (_, i) => {
              const w = interpolate(f, [sec(2.4) + i * 7, sec(2.4) + i * 7 + 10], [0, 1], clamp);
              return (
                <div key={i} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: '2px solid #EADBD6' }}>
                  <div style={{ flex: 1 }}><div style={{ height: 16, width: `${w * 70}%`, background: '#CDB6AF', borderRadius: 8 }} /></div>
                  <div style={{ flex: 2 }}><div style={{ height: 16, width: `${w * (60 + (i * 13) % 35)}%`, background: '#E0CFC9', borderRadius: 8 }} /></div>
                  <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}><div style={{ height: 16, width: `${w * 80}%`, background: C.gold, borderRadius: 8 }} /></div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// VIỆC 3: tờ khai 01/CNKD
const V3: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const badge = pop(f, r(0.1)), form = pop(f, r(0.27), 14), t1 = pop(f, r(0.525), 10), t2 = pop(f, r(0.575), 10);
  const bar = interpolate(f, [r(0.75), r(0.98)], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="VIỆC 3/4" title={<>Nộp tờ khai <span style={{ color: C.red }}>01/CNKD</span></>} desc="Kê khai và tính nộp **thuế GTGT, TNCN**." />
      <div style={{ position: 'absolute', left: 0, width: W, top: 560, display: 'flex', justifyContent: 'center', transform: `scale(${badge})` }}>
        <Chip bg={C.ink} c={C.gold} s={40}>Kỳ báo cáo: THÁNG 1/2027</Chip>
      </div>
      <div style={{ position: 'absolute', left: (W - 760) / 2, top: 690, width: 760, transform: `translateY(${(1 - form) * 300}px)`, opacity: Math.min(1, form * 2) }}>
        <Card style={{ padding: '30px 40px' }}>
          <T s={26} w={700} c={C.grey}>Mẫu số</T>
          <T s={64} w={900} c={C.red}>TỜ KHAI 01/CNKD</T>
          {[['Thuế GTGT', t1], ['Thuế TNCN', t2]].map(([l, v], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 22 }}>
              <div style={{ width: 56, height: 56, borderRadius: 12, border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ transform: `scale(${v as number})` }}><Check size={44} bg={C.red} /></div>
              </div>
              <T s={44} w={800}>{l as string}</T>
            </div>
          ))}
        </Card>
      </div>
      <div style={{ position: 'absolute', left: 80, top: 1220, width: 920, opacity: fadeUp(f, r(0.7)) }}>
        <T s={40} w={900} style={{ textAlign: 'center' }}>Doanh thu khai = <span style={{ color: C.red }}>CẢ NĂM 2026</span></T>
        <div style={{ position: 'relative', height: 54, borderRadius: 27, background: '#EADBD6', marginTop: 30 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${bar * 100}%`, borderRadius: 27, background: `linear-gradient(90deg, ${C.gold}, ${C.red})` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
          <T s={34} w={800}>01/01/2026</T><T s={34} w={800}>31/12/2026</T>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// VIỆC 4: BHXH
const Person: React.FC<{ label: string; c: string }> = ({ label, c }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
    <svg width={190} height={190} viewBox="0 0 190 190">
      <circle cx={95} cy={95} r={92} fill={c} />
      <circle cx={95} cy={74} r={34} fill="#fff" />
      <path d="M 36 160 Q 95 96 154 160 Z" fill="#fff" />
    </svg>
    <T s={38} w={800}>{label}</T>
  </div>
);
const V4: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const p1 = pop(f, sec(1.9)), p2 = pop(f, sec(3.0)), sh = pop(f, sec(1.2), 11), ex = pop(f, sec(3.74), 14), ok = pop(f, sec(8.1), 10);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="VIỆC 4/4" title={<>Đóng <span style={{ color: C.red }}>BHXH</span></>} desc="Cho **chủ hộ** và **nhân viên**." />
      <div style={{ position: 'absolute', left: 0, width: W, top: 560, display: 'flex', justifyContent: 'center', transform: `scale(${sh})` }}>
        <svg width={200} height={230} viewBox="0 0 200 230">
          <path d="M 100 6 L 190 40 L 190 110 Q 190 190 100 224 Q 10 190 10 110 L 10 40 Z" fill={C.red} />
          <text x={100} y={138} textAnchor="middle" fontFamily="Be Vietnam Pro" fontWeight={900} fontSize={48} fill="#fff">BHXH</text>
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 820, display: 'flex', justifyContent: 'center', gap: 120 }}>
        <div style={{ transform: `scale(${p1})` }}><Person label="Chủ hộ" c={C.redMid} /></div>
        <div style={{ transform: `scale(${p2})` }}><Person label="Nhân viên" c="#B5651D" /></div>
      </div>
      <div style={{ position: 'absolute', left: 70, top: 1150, width: 940, transform: `translateY(${(1 - ex) * 200}px)`, opacity: Math.min(1, ex * 2) }}>
        <Card style={{ padding: '28px 34px', border: '5px solid #1E9E5A' }}>
          <T s={30} w={800} c="#1E9E5A">NGOẠI LỆ</T>
          <div style={{ marginTop: 8 }}><Rich text="Đang tham gia **BHXH bắt buộc ở nơi khác**" size={40} weight={700} /></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 18 }}>
            <div style={{ transform: `scale(${ok})` }}><Check size={64} /></div>
            <T s={42} w={900} c="#1E9E5A">KHÔNG cần tham gia tại HKD</T>
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// TỪ 2027
const Y2027: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const big = pop(f, sec(0.1), 12);
  const lbl = fadeUp(f, sec(4.6));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="TỪ NĂM 2027" title={<>HKD có DT 2026 <span style={{ color: C.red }}>&gt; 1 tỷ</span></>} />
      <div style={{ position: 'absolute', left: 0, width: W, top: 440, textAlign: 'center', transform: `scale(${big})` }}>
        <T s={260} w={900} c={C.red} style={{ letterSpacing: -8 }}>2027</T>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 820, width: 960, opacity: lbl }}>
        <T s={46} w={900} style={{ textAlign: 'center' }}>Kê khai thuế <span style={{ color: C.red }}>THEO QUÝ</span></T>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
          {['Q1', 'Q2', 'Q3', 'Q4'].map((q, i) => (
            <div key={q} style={{ transform: `scale(${pop(f, sec(5.33) + i * 4, 11)})`, width: 210, height: 160, borderRadius: 24, background: i % 2 ? C.redMid : C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <T s={76} w={900} c={C.white}>{q}</T>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1140, width: 960, opacity: fadeUp(f, sec(6.9)) }}>
        <T s={46} w={900} style={{ textAlign: 'center' }}>Đóng thuế theo <span style={{ color: C.red }}>tỷ lệ %</span></T>
        <T s={34} w={600} c={C.grey} style={{ textAlign: 'center', marginTop: 6 }}>của từng ngành nghề, theo quy định</T>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 50, height: 260, marginTop: 24 }}>
          {[0.45, 0.8, 0.6, 1].map((h, i) => {
            const g = interpolate(f, [sec(7.1) + i * 5, sec(7.1) + i * 5 + 14], [0, 1], { ...clamp, easing: easeOut5 });
            return <div key={i} style={{ width: 120, height: 250 * h * g, borderRadius: '18px 18px 0 0', background: [C.gold, C.red, '#E0862A', C.redDeep][i], display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 12 }}><T s={44} w={900} c={C.white} style={{ opacity: g }}>%</T></div>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// CALM: tháng 12 chưa cần làm gì + recap checklist
const RECAP = [
  ['Đăng ký hóa đơn điện tử', 'Hạn cuối 30/01/2027 (Mẫu 01)'],
  ['Ghi sổ S2a', 'Từ tháng DT vượt 1 tỷ'],
  ['Nộp tờ khai 01/CNKD', 'Kỳ T1/2027 – DT cả năm 2026'],
  ['Đóng BHXH', 'Chủ hộ & nhân viên'],
];
const Calm: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const chk = pop(f, sec(0.2), 10);
  const r = (x: number) => sec(s.vo * x);
  const demote = interpolate(f, [r(0.62), r(0.62) + 18], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: 'absolute', left: 0, width: W, top: 330 - demote * 110, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${1 - demote * 0.28})` }}>
        <div style={{ transform: `scale(${chk})` }}><Check size={190} bg={C.gold} fg={C.red} /></div>
        <T s={56} w={800} c="#FFD9D2" style={{ marginTop: 64 }}>THÁNG 12/2026</T>
        <T s={112} w={900} c={C.white} style={{ textAlign: 'center' }}>CHƯA CẦN<br />LÀM GÌ!</T>
      </div>
      <div style={{ position: 'absolute', left: 70, top: 860, width: 940, opacity: fadeUp(f, r(0.6)) }}>
        <T s={44} w={900} c={C.gold} style={{ textAlign: 'center', marginBottom: 26 }}>Tất cả thực hiện từ THÁNG 1/2027</T>
        {RECAP.map(([t1, t2], i) => {
          const v = pop(f, r(0.66) + i * 8, 13);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(255,255,255,0.96)', borderRadius: 22, padding: '18px 24px', marginBottom: 18, transform: `translateX(${(1 - v) * 600}px)`, opacity: Math.min(1, v * 2) }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><T s={36} w={900} c={C.white}>{i + 1}</T></div>
              <div><T s={38} w={900}>{t1}</T><T s={28} w={600} c={C.grey}>{t2}</T></div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── SFX table (relative to shots)
type Sfx = { from: number; src: string; volume: number; dur?: number };
const sfx = (): Sfx[] => {
  const t: Sfx[] = [];
  const h = hs('hook').from;
  t.push({ from: h + 2, src: 'bass-hit-short', volume: 0.3, dur: 30 });
  t.push({ from: h + sec(1.5), src: 'riser-cine', volume: 0.22, dur: sec(CROSS) - sec(1.5) });
  t.push({ from: h + sec(CROSS) - 1, src: 'impact-zoom-quick', volume: 0.5, dur: 30 });
  t.push({ from: h + sec(4.19) + 2, src: 'impact-cine-big', volume: 0.6, dur: 45 });
  t.push({ from: h + sec(6.46), src: 'whoosh-fast', volume: 0.3 });
  for (const s of HSHOTS) if (s.id !== 'hook' && s.id !== 'outro') t.push({ from: s.from, src: 'swoosh-quick', volume: 0.3 });
  const at = (id: Id, x: number, src: string, volume: number, dur = 30) => t.push({ from: hs(id).from + x, src, volume, dur });
  at('intro', sec(6.13), 'hit-fast-exciting', 0.3); at('intro', sec(7.36), 'bass-hit-short', 0.3);
  at('v1', sec(0.6), 'paper-slide', 0.4); at('v1', sec(5.84), 'switch-tap', 0.45, 15); at('v1', sec(11.16), 'switch-tap', 0.45, 15);
  at('v1', sec(13.08), 'bass-hit-short', 0.32); at('v1', sec(15.57), 'transition-snap', 0.35);
  at('deadline', sec(3.3), 'air-woosh-quick', 0.25, 24); at('deadline', sec(4.85) - 2, 'impact-zoom-quick', 0.5); at('deadline', sec(4.85) + 6, 'hit-fast-exciting', 0.4);
  at('deadline', sec(8.22), 'switch-tap', 0.45, 15);
  at('v2', sec(0.9), 'paper-slide', 0.4); at('v2', sec(2.2), 'switch-click-quick', 0.4, 15);
  const v3 = hs('v3'); const r3 = (x: number) => sec(v3.vo * x);
  at('v3', r3(0.1), 'switch-tap', 0.4, 15); at('v3', r3(0.27), 'paper-slide', 0.4); at('v3', r3(0.525), 'switch-click-quick', 0.4, 12); at('v3', r3(0.575), 'switch-click-quick', 0.4, 12); at('v3', r3(0.75), 'air-woosh-quick', 0.25, 24);
  at('v4', sec(1.2), 'bass-hit-short', 0.25); at('v4', sec(3.74), 'paper-slide', 0.4); at('v4', sec(8.1), 'sparkle', 0.4, 40);
  at('y2027', sec(0.1), 'bass-hit-short', 0.3); [0, 1, 2, 3].forEach((i) => at('y2027', sec(5.33) + i * 4, 'switch-tap', 0.35, 12));
  const c = hs('calm'); at('calm', sec(0.2), 'sparkle-poof-hit', 0.5, 45);
  [0, 1, 2, 3].forEach((i) => at('calm', sec(c.vo * 0.66) + i * 8, 'switch-click-quick', 0.35, 12));
  const o = hs('outro').from;
  t.push({ from: o - 40, src: 'riser-cine', volume: 0.3, dur: 44 });
  t.push({ from: o + 36, src: 'impact-cine-big', volume: 0.8, dur: 60 });
  t.push({ from: o + 56, src: 'shimmer-sparkle-sweep', volume: 0.4, dur: 60 });
  return t;
};
const SFX = sfx();

export const HkdPromo: React.FC<{ bgm: boolean }> = ({ bgm }) => {
  const f = useCurrentFrame();
  const cur = HSHOTS.find((s) => f >= s.from && f < s.from + s.dur) ?? HSHOTS[HSHOTS.length - 1];
  const idx = HSHOTS.indexOf(cur);
  const red = RED.includes(cur.id);
  const prev = HSHOTS[idx - 1];
  const mix = prev && RED.includes(prev.id) !== red ? interpolate(f - cur.from, [0, 10], [0, 1], clamp) : 1;
  const redOp = red ? mix : 1 - mix;
  const prog = { v1: 1, deadline: 1, v2: 2, v3: 3, v4: 4, y2027: 4 }[cur.id as string] ?? 0;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <CreamBG />
      <AbsoluteFill style={{ opacity: redOp }}><RedBG /></AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - redOp }}>
        <Header progress={prog / 4} title="HKD NHÓM 1 VƯỢT 1 TỶ: CẦN LÀM GÌ?" sub={`${CHANNEL} • Cập nhật quy định 2026–2027`} />
        <Footer />
      </AbsoluteFill>
      {HSHOTS.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          {s.id === 'hook' ? <HookH s={s} /> : s.id === 'intro' ? <IntroH s={s} /> : s.id === 'v1' ? <V1 s={s} /> : s.id === 'deadline' ? <Deadline s={s} />
            : s.id === 'v2' ? <V2 s={s} /> : s.id === 'v3' ? <V3 s={s} /> : s.id === 'v4' ? <V4 s={s} /> : s.id === 'y2027' ? <Y2027 s={s} />
            : s.id === 'calm' ? <Calm s={s} /> : <OutroScene s={{ ...s, k: undefined } as never} tags={['#SepHungTrumKiotviet #HoKinhDoanh #HoaDonDienTu', '#SoS2a #ToKhai01CNKD #BHXH #ThueHKD']} />}
          {s.id === 'calm' ? <ConfettiAt at={sec(0.2)} /> : null}
          <Sequence from={LEAD} name={`vo-${s.id}`}><Audio src={staticFile(`hkd/vo/${s.id}.mp3`)} /></Sequence>
        </Sequence>
      ))}
      {SFX.map((x, i) => (
        <Sequence key={i} from={Math.max(0, x.from)} durationInFrames={x.dur ?? 45}>
          <Audio src={staticFile(`sfx/${x.src}.mp3`)} volume={x.volume} />
        </Sequence>
      ))}
      {bgm ? <Audio src={staticFile('bgm/house-vibez.mp3')} loop volume={(fr) => interpolate(fr, [0, 20, HTOTAL - 60, HTOTAL], [0, 0.1, 0.1, 0], clamp)} /> : null}
    </AbsoluteFill>
  );
};
const ConfettiAt: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: 'none' }}><Confetti f={f} at={at} cx={W / 2} cy={430} /></AbsoluteFill>;
};
