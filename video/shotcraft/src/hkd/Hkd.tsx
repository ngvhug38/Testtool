import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, FPS, W, CHANNEL } from '../theme';
import { clamp, ease, easeOut5, CreamBG, RedBG, Footer, Header, Rich, useEnvelope } from '../parts';
import { Confetti, OutroScene } from '../Scenes';
import vo from './vo.json';

// ───────────────── timeline
export const LEAD = 10;
const ORDER = ['hook', 'intro', 'v1', 'deadline', 'v2', 'v3', 'v4', 'quy', 'calm', 'outro'] as const;
type Id = (typeof ORDER)[number];
const TAIL: Partial<Record<Id, number>> = { hook: 20, intro: 16, deadline: 30, v2: 40, quy: 30, calm: 45, outro: 90 };
export type HShot = { id: Id; vo: number; from: number; dur: number };
let acc = 0;
export const HSHOTS: HShot[] = ORDER.map((id) => {
  const v = (vo as Record<string, number>)[id];
  const dur = Math.ceil(v * FPS) + LEAD + (TAIL[id] ?? 24);
  const s = { id, vo: v, from: acc, dur };
  acc += dur;
  return s;
});
export const HTOTAL = acc;
const hs = (id: Id) => HSHOTS.find((s) => s.id === id)!;
const sec = (t: number) => LEAD + Math.round(t * FPS);
const RED: Id[] = ['hook', 'intro', 'calm', 'outro'];
// content column (keeps clear of the TikTok/Reels right rail)
const L = 90, CW = 860;

const pop = (f: number, at: number, damping = 13) =>
  spring({ frame: f - at, fps: FPS, config: { damping, stiffness: 170, mass: 0.7 } });
const fadeUp = (f: number, at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: ease });
const vnd = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rise = (v: number, px = 40): React.CSSProperties => ({ opacity: Math.min(1, v * 1.6), transform: `translateY(${(1 - v) * px}px)` });

const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 800, c = C.ink, children, style }) => (
  <div style={{ fontFamily: FONT, fontSize: s, fontWeight: w, color: c, lineHeight: 1.18, ...style }}>{children}</div>
);
const Chip: React.FC<{ bg: string; c: string; s?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg, c, s = 34, children, style }) => (
  <div style={{ display: 'inline-block', background: bg, color: c, fontFamily: FONT, fontWeight: 800, fontSize: s, padding: '10px 28px', borderRadius: 50, ...style }}>{children}</div>
);
const Check: React.FC<{ size: number; bg?: string; fg?: string }> = ({ size, bg = '#1E9E5A', fg = '#fff' }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 96 96"><path d="M 18 50 L 40 72 L 80 26" fill="none" stroke={fg} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.white, borderRadius: 28, boxShadow: '0 20px 44px rgba(90,20,20,0.14)', ...style }}>{children}</div>
);
const Num: React.FC<{ n: string; bg?: string }> = ({ n, bg = C.red }) => (
  <div style={{ width: 64, height: 64, borderRadius: 32, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><T s={34} w={900} c={C.white}>{n}</T></div>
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
  // single soft flash (4f) instead of a strobe
  const fl = (at: number) => (f >= at && f < at + 4 ? 1 - (f - at) / 4 : 0);
  const flash = Math.max(fl(cf), fl(sec(4.19) + 6));
  const val = interpolate(f, [sec(1.5), cf, sec(4.0)], [0, 1e9, 1.086e9], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const crossed = f >= cf;
  const shake = crossed && f < cf + 10 ? 12 * Math.exp(-(f - cf) / 2.2) * Math.sin((f - cf) * 3.1) : 0;
  const stamp = pop(f, cf, 10);
  const demote = interpolate(f, [sec(6.3), sec(6.3) + 16], [0, 1], { ...clamp, easing: ease });
  const cta = fadeUp(f, sec(6.46), 12);
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <AbsoluteFill style={{ background: C.redDeep, opacity: flash * 0.8 }} />
      {seg === 0 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${stompScale}) rotate(2deg)`, textAlign: 'center' }}>
            <T s={100} w={900} c={C.white}>HỘ KINH DOANH</T>
            <T s={170} w={900} c={C.gold}>NHÓM 1</T>
          </div>
        </AbsoluteFill>
      ) : null}
      {seg === 1 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
          <T s={54} w={800} c="#FFD9D2" style={{ letterSpacing: 4 }}>DOANH THU 2026</T>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 112, color: crossed ? C.gold : C.white, marginTop: 10, fontVariantNumeric: 'tabular-nums', letterSpacing: -2 }}>
            {vnd(val)}<span style={{ fontSize: 66 }}>đ</span>
          </div>
          <div style={{ position: 'relative', width: 820, height: 46, borderRadius: 23, background: 'rgba(0,0,0,0.28)', marginTop: 40 }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 820 * Math.min(1, val / 1.2e9), borderRadius: 23, background: crossed ? C.gold : '#FFFFFF' }} />
            <div style={{ position: 'absolute', left: 820 / 1.2 - 3, top: -30, width: 6, height: 106, background: C.white }} />
            <T s={32} w={800} c={C.white} style={{ position: 'absolute', left: 820 / 1.2 - 110, top: 84, width: 220, textAlign: 'center', whiteSpace: 'nowrap' }}>MỐC 1 TỶ</T>
          </div>
          {crossed ? (
            <div style={{ position: 'absolute', top: 1330, transform: `scale(${0.4 + 0.6 * stamp}) rotate(-7deg)`, opacity: Math.min(1, stamp * 2) }}>
              <div style={{ border: `10px solid ${C.gold}`, color: C.gold, fontFamily: FONT, fontWeight: 900, fontSize: 112, padding: '6px 40px', borderRadius: 24 }}>VƯỢT 1 TỶ!</div>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
      {seg === 2 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: `translateY(${-demote * 260}px) scale(${stompScale * (1 - demote * 0.25)})`, textAlign: 'center' }}>
            <T s={180} w={900} c={C.gold}>4 VIỆC</T>
            <T s={124} w={900} c={C.white}>BẮT BUỘC!</T>
          </div>
          <div style={{ position: 'absolute', top: 1180, opacity: cta, transform: `translateY(${(1 - cta) * 40}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <T s={40} w={700} c="#FFD9D2">Hạn nào? Làm gì trước?</T>
            <div style={{ background: C.ink, color: C.gold, fontFamily: FONT, fontWeight: 800, fontSize: 42, padding: '22px 46px', borderRadius: 60 }}>XEM NGAY ĐỂ KHÔNG LỠ HẠN ▼</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────────── INTRO
const IntroH: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const BW = 700, TH = 0.66;
  const b1 = interpolate(f, [r(0.36), r(0.55)], [0, 0.36], { ...clamp, easing: ease });
  const b2 = interpolate(f, [r(0.62), r(0.8)], [0, 0.84], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const over = b2 > TH;
  const ask = pop(f, r(0.86), 11);
  const row = (label: string, val: number, color: string, note: string, at: number) => (
    <div style={{ opacity: fadeUp(f, at), marginBottom: 56 }}>
      <T s={40} w={700} c="#FFE3DC">{label}</T>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 14 }}>
        <div style={{ height: 70, width: BW * val, background: color, borderRadius: 14 }} />
        <T s={46} w={900} c={color} style={{ whiteSpace: 'nowrap' }}>{note}</T>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: 'absolute', left: L, top: 250, width: CW }}>
        <Chip bg={C.gold} c={C.ink} style={{ opacity: fadeUp(f, 4) }}>TÍNH ĐẾN QUÝ 4/2026</Chip>
        <T s={72} w={900} c={C.white} style={{ marginTop: 30, opacity: fadeUp(f, 10) }}>Nhiều HKD nhóm 1<br />đã <span style={{ color: C.gold }}>vượt mốc 1 tỷ</span></T>
        <T s={36} w={600} c="#FFD0C8" style={{ marginTop: 14, opacity: fadeUp(f, 16) }}>Nhóm 1 = tự xác định doanh thu năm <b style={{ color: C.white }}>từ 1 tỷ trở xuống</b></T>
      </div>
      <div style={{ position: 'absolute', left: L, top: 800, width: CW }}>
        {row('Tự xác định DT 2026', b1, '#FFFFFF', b1 > 0.33 ? '≤ 1 tỷ' : '', r(0.34))}
        {row('Doanh thu thực tế', b2, over ? C.gold : '#FFFFFF', over ? '> 1 tỷ' : '', r(0.6))}
        <div style={{ position: 'absolute', left: BW * TH, top: -40, width: 6, height: 400, background: 'rgba(255,255,255,0.85)', opacity: fadeUp(f, r(0.24)) }} />
        <T s={30} w={800} c={C.white} style={{ position: 'absolute', left: BW * TH - 110, top: -84, width: 220, textAlign: 'center', whiteSpace: 'nowrap', opacity: fadeUp(f, r(0.24)) }}>MỐC 1 TỶ</T>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1300, textAlign: 'center', transform: `scale(${0.5 + 0.5 * ask})`, opacity: Math.min(1, ask * 2) }}>
        <T s={100} w={900} c={C.gold}>VẬY CẦN LÀM GÌ?</T>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── task scene top block
const TaskTop: React.FC<{ f: number; k: string; title: React.ReactNode; sub?: React.ReactNode }> = ({ f, k, title, sub }) => {
  const i = fadeUp(f, 0, 12);
  return (
    <div style={{ position: 'absolute', left: L, top: 196, width: CW, opacity: i, transform: `translateY(${(1 - i) * 26}px)` }}>
      <Chip bg={C.red} c={C.white} s={36}>{k}</Chip>
      <T s={62} w={900} style={{ marginTop: 18 }}>{title}</T>
      {sub ? <T s={38} w={600} c={C.grey} style={{ marginTop: 8 }}>{sub}</T> : null}
    </div>
  );
};

// VIỆC 1: hóa đơn điện tử (2 loại) + căn cứ + 30 ngày
const V1: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const o1 = pop(f, r(0.13)), o2 = pop(f, r(0.23)), law = pop(f, r(0.29), 14), cond = pop(f, r(0.55)), ring = fadeUp(f, r(0.69), 30);
  const opt = (v: number, title: string, icon: React.ReactNode) => (
    <Card style={{ flex: 1, padding: '24px 22px', textAlign: 'center', transform: `scale(${v})` }}>
      <div style={{ height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
      <T s={36} w={900} style={{ marginTop: 10 }}>{title}</T>
    </Card>
  );
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="VIỆC 1/4" title={<>Đăng ký <span style={{ color: C.red }}>hóa đơn điện tử</span></>} />
      <div style={{ position: 'absolute', left: L, top: 400, width: CW, display: 'flex', gap: 24 }}>
        {opt(o1, 'Có mã của cơ quan thuế', (
          <svg width={96} height={96} viewBox="0 0 96 96"><rect x={14} y={6} width={68} height={84} rx={10} fill={C.red} /><rect x={26} y={24} width={44} height={8} rx={4} fill="#fff" /><rect x={26} y={40} width={34} height={8} rx={4} fill="#fff" /><rect x={26} y={58} width={22} height={22} fill="#fff" /><rect x={30} y={62} width={6} height={6} fill={C.red} /><rect x={38} y={70} width={6} height={6} fill={C.red} /></svg>
        ))}
        {opt(o2, 'Khởi tạo từ máy tính tiền', (
          <svg width={110} height={96} viewBox="0 0 110 96"><rect x={6} y={40} width={98} height={50} rx={10} fill={C.ink} /><rect x={20} y={10} width={70} height={36} rx={6} fill={C.gold} /><rect x={28} y={18} width={40} height={8} rx={4} fill={C.ink} /><rect x={20} y={56} width={14} height={10} rx={3} fill="#fff" /><rect x={40} y={56} width={14} height={10} rx={3} fill="#fff" /><rect x={60} y={56} width={14} height={10} rx={3} fill="#fff" /><rect x={80} y={56} width={14} height={10} rx={3} fill={C.red} /></svg>
        ))}
      </div>
      <div style={{ position: 'absolute', left: L, top: 730, width: CW, ...rise(law) }}>
        <Card style={{ padding: '24px 30px', borderLeft: `12px solid ${C.red}` }}>
          <T s={30} w={700} c={C.grey}>Căn cứ</T>
          <T s={40} w={900} c={C.red}>Điểm c khoản 5 Điều 8 NĐ 68/2026</T>
          <T s={34} w={700}>sửa đổi bởi khoản 2 Điều 1 NĐ 141/2026</T>
          <div style={{ height: 2, background: '#EADBD6', margin: '14px 0' }} />
          <T s={32} w={600} c={C.grey}>và điểm d khoản 1 Điều 6 <b style={{ color: C.ink }}>NĐ 254/2026/NĐ-CP</b> (hiệu lực 01/07/2026)</T>
        </Card>
      </div>
      <div style={{ position: 'absolute', left: L, top: 1090, width: CW, ...rise(cond) }}>
        <Card style={{ padding: '22px 30px', borderLeft: `12px solid ${C.gold}` }}>
          <T s={30} w={700} c={C.grey}>Áp dụng khi</T>
          <T s={42} w={900}>Doanh thu lũy kế trong năm <span style={{ color: C.red }}>&gt; 1 tỷ</span></T>
        </Card>
      </div>
      <div style={{ position: 'absolute', left: L, top: 1290, width: CW, display: 'flex', alignItems: 'center', gap: 34, opacity: Math.min(1, ring * 3) }}>
        <div style={{ position: 'relative', width: 330, height: 330, flexShrink: 0 }}>
          <svg width={330} height={330} viewBox="0 0 400 400" style={{ position: 'absolute' }}>
            <circle cx={200} cy={200} r={170} stroke="#EADBD6" strokeWidth={28} fill="none" />
            <circle cx={200} cy={200} r={170} stroke={C.red} strokeWidth={28} fill="none" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 170} strokeDashoffset={2 * Math.PI * 170 * (1 - ring)} transform="rotate(-90 200 200)" />
          </svg>
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <T s={120} w={900} c={C.red} style={{ lineHeight: 1 }}>{Math.round(30 * ring)}</T>
            <T s={42} w={900}>NGÀY</T>
          </AbsoluteFill>
        </div>
        <div style={{ opacity: fadeUp(f, r(0.73)) }}>
          <Rich text="kể từ **ngày cuối kỳ tính thuế** (khai theo quý: cuối QUÝ) có doanh thu vượt ngưỡng" size={42} weight={700} lh={1.3} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// HẠN CHÓT
const Deadline: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const at = r(0.40);
  const p = interpolate(f, [at, at + 6], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.7, 1) });
  const since = f - (at + 6);
  const sh = since >= 0 ? 14 * Math.exp(-since / 1.8) : 0;
  const sx = sh * Math.sin(since * 3.3), sy = sh * 0.7 * Math.sin(since * 4.1 + 0.9);
  const n1 = fadeUp(f, r(0.2)), arrow = interpolate(f, [r(0.25), at], [0, 1], { ...clamp, easing: ease }), n2 = fadeUp(f, at);
  const form = pop(f, r(0.70));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="⚠ HẠN CHÓT" title={<>Vượt 1 tỷ trong <span style={{ color: C.red }}>Q4/2026</span>?</>} />
      <div style={{ position: 'absolute', left: L, top: 420, width: CW, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Card style={{ padding: '16px 22px', opacity: n1 }}><T s={30} w={700} c={C.grey}>Hết Quý 4</T><T s={40} w={900}>31/12/2026</T></Card>
        <div style={{ flex: 1, margin: '0 16px', position: 'relative', height: 10 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, height: 10, width: `${arrow * 100}%`, background: C.red, borderRadius: 5 }} />
          <T s={34} w={900} c={C.red} style={{ position: 'absolute', top: -54, width: '100%', textAlign: 'center', opacity: arrow, whiteSpace: 'nowrap' }}>+30 ngày ▶</T>
        </div>
        <Card style={{ padding: '16px 22px', opacity: n2, background: C.red }}><T s={30} w={700} c="#FFD9D2">Hạn cuối</T><T s={40} w={900} c={C.white}>30/01/2027</T><T s={26} w={700} c="#FFD9D2">Thứ Bảy · nộp sớm</T></Card>
      </div>
      <div style={{ position: 'absolute', left: (W - 560) / 2 + sx, top: 640 + sy, width: 560, transform: `scale(${0.55 + 0.45 * p}) rotate(${(1 - p) * -8}deg)`, opacity: p > 0 ? 1 : 0 }}>
        <Card style={{ overflow: 'hidden', textAlign: 'center' }}>
          <div style={{ background: C.red, padding: '20px 0' }}><T s={46} w={900} c={C.white}>THÁNG 1 • 2027</T></div>
          <T s={290} w={900} c={C.ink} style={{ lineHeight: 1.05, letterSpacing: -8 }}>30</T>
          <div style={{ background: C.gold, padding: '16px 0' }}><T s={48} w={900}>HẠN CUỐI</T></div>
        </Card>
      </div>
      <div style={{ position: 'absolute', left: L, width: CW, top: 1190, display: 'flex', justifyContent: 'center', ...rise(form) }}>
        <Card style={{ padding: '26px 36px', border: `5px solid ${C.red}`, textAlign: 'center', width: CW }}>
          <T s={30} w={700} c={C.grey}>Nộp tờ khai đăng ký</T>
          <T s={54} w={900} c={C.red}>Mẫu 01/ĐKTĐ-HĐĐT</T>
          <T s={36} w={700}>Đăng ký sử dụng hóa đơn điện tử</T>
          <T s={26} w={600} c={C.grey}>Phụ lục III, Thông tư 91/2026/TT-BTC</T>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// VIỆC 2: sổ S2a-HKD
const ROWS = [['03/10', 'Bán hàng tạp hóa', '18.400.000'], ['10/10', 'Bán hàng online', '26.750.000'], ['17/10', 'Bán hàng tạp hóa', '21.300.000'], ['24/10', 'Bán hàng online', '31.900.000']];
const V2: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const book = pop(f, r(0.12), 14), tt = pop(f, r(0.47)), cond = pop(f, r(0.65));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="VIỆC 2/4" title={<>Mở & ghi <span style={{ color: C.red }}>sổ S2a-HKD</span></>} sub="Sổ doanh thu bán hàng hóa, dịch vụ" />
      <div style={{ position: 'absolute', left: L, top: 470, width: CW, transform: `translateY(${(1 - book) * 300}px) rotate(${(1 - book) * 4}deg)`, opacity: Math.min(1, book * 2) }}>
        <Card style={{ overflow: 'hidden', display: 'flex' }}>
          <div style={{ width: 54, background: C.redDeep }} />
          <div style={{ flex: 1, padding: '24px 30px' }}>
            <T s={48} w={900} c={C.red}>SỔ S2a-HKD</T>
            <div style={{ display: 'flex', borderBottom: `3px solid ${C.ink}`, marginTop: 12, paddingBottom: 8 }}>
              {['Ngày', 'Diễn giải', 'Doanh thu'].map((h, i) => <T key={i} s={30} w={800} style={{ flex: i === 1 ? 1.6 : 1, textAlign: i === 2 ? 'right' : 'left' }}>{h}</T>)}
            </div>
            {ROWS.map((row, i) => {
              const w = fadeUp(f, r(0.2) + i * 6, 8);
              return (
                <div key={i} style={{ display: 'flex', padding: '14px 0', borderBottom: '2px solid #EADBD6', opacity: w }}>
                  {row.map((c, j) => <T key={j} s={32} w={j === 2 ? 800 : 600} c={j === 2 ? C.red : C.ink} style={{ flex: j === 1 ? 1.6 : 1, textAlign: j === 2 ? 'right' : 'left', fontVariantNumeric: 'tabular-nums' }}>{c}</T>)}
                </div>
              );
            })}
            <T s={26} w={600} c={C.grey} style={{ marginTop: 10 }}>* Số liệu minh họa</T>
          </div>
        </Card>
      </div>
      <div style={{ position: 'absolute', left: L, top: 1150, width: CW, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={rise(tt)}><Card style={{ padding: '20px 28px', borderLeft: `12px solid ${C.red}` }}><T s={30} w={700} c={C.grey}>Căn cứ</T><T s={40} w={900} c={C.red}>Thông tư 152/2025/TT-BTC</T></Card></div>
        <div style={rise(cond)}><Card style={{ padding: '20px 28px', borderLeft: `12px solid ${C.gold}` }}>
          <T s={36} w={800}>Dùng khi nộp thuế theo <span style={{ color: C.red }}>tỷ lệ % trên doanh thu</span></T>
          <T s={30} w={600} c={C.grey} style={{ marginTop: 6 }}>Tính thuế theo thu nhập → dùng sổ S2b–S2e</T>
        </Card></div>
      </div>
    </AbsoluteFill>
  );
};

// VIỆC 3: tờ khai quý 4/2026 mẫu 01/CNKD
const V3: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const form = pop(f, r(0.06), 14), due = pop(f, r(0.235));
  const g = pop(f, r(0.48)), gBar = interpolate(f, [r(0.5), r(0.64)], [0, 1], { ...clamp, easing: ease });
  const t = pop(f, r(0.665)), tBar = interpolate(f, [r(0.7), r(0.79)], [0, 1], { ...clamp, easing: ease }), opt = pop(f, r(0.80));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="VIỆC 3/4" title={<>Khai thuế <span style={{ color: C.red }}>Quý 4/2026</span></>} />
      <div style={{ position: 'absolute', left: L, top: 400, width: CW, display: 'flex', gap: 22 }}>
        <div style={{ flex: 1.2, ...rise(form) }}><Card style={{ padding: '22px 26px', height: 170, boxSizing: 'border-box' }}><T s={30} w={700} c={C.grey}>Tờ khai mẫu</T><T s={58} w={900} c={C.red}>01/CNKD</T><T s={22} w={600} c={C.grey}>TT 18/2026, sửa bởi TT 50/2026</T></Card></div>
        <div style={{ flex: 1, ...rise(due) }}><Card style={{ padding: '22px 26px', height: 170, boxSizing: 'border-box', background: C.ink }}><T s={30} w={700} c="#D8C7C2">Hạn nộp</T><T s={40} w={900} c={C.gold}>01/02/2027</T><T s={24} w={600} c="#D8C7C2">31/01 rơi Chủ nhật → lùi</T></Card></div>
      </div>
      <div style={{ position: 'absolute', left: L, top: 640, width: CW, ...rise(g) }}>
        <Card style={{ padding: '24px 30px' }}>
          <T s={44} w={900}>Thuế GTGT</T>
          <T s={34} w={600} c={C.grey}>tính trên <b style={{ color: C.red }}>toàn bộ doanh thu năm 2026</b></T>
          <div style={{ height: 40, borderRadius: 20, background: '#EADBD6', marginTop: 18, overflow: 'hidden' }}>
            <div style={{ height: 40, width: `${gBar * 100}%`, background: `linear-gradient(90deg, ${C.gold}, ${C.red})` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}><T s={30} w={700}>01/01/2026</T><T s={30} w={700}>31/12/2026</T></div>
        </Card>
      </div>
      <div style={{ position: 'absolute', left: L, top: 1000, width: CW, ...rise(t) }}>
        <Card style={{ padding: '24px 30px' }}>
          <T s={44} w={900}>Thuế TNCN</T>
          <T s={34} w={600} c={C.grey}>theo tỷ lệ % trên <b style={{ color: C.red }}>phần doanh thu vượt 1 tỷ</b></T>
          <div style={{ display: 'flex', height: 64, borderRadius: 16, overflow: 'hidden', marginTop: 18 }}>
            <div style={{ width: '62%', background: '#D9C9C3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><T s={30} w={800} c={C.grey}>1 tỷ đầu</T></div>
            <div style={{ width: `${38 * tBar}%`, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><T s={30} w={900} c={C.white} style={{ whiteSpace: 'nowrap' }}>phần vượt</T></div>
          </div>
        </Card>
      </div>
      <div style={{ position: 'absolute', left: L, top: 1330, width: CW, ...rise(opt) }}>
        <Card style={{ padding: '20px 30px', border: `4px dashed ${C.gold}` }}>
          <T s={36} w={800}>Hoặc chọn: <span style={{ color: C.red }}>15% trên thu nhập</span></T>
          <T s={30} w={600} c={C.grey}>(hộ 1 – 3 tỷ) · quyết toán trước <b style={{ color: C.ink }}>31/03/2027</b> · giữ ổn định 2 năm</T>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// VIỆC 4: BHXH
const Person: React.FC<{ c: string; size?: number }> = ({ c, size = 130 }) => (
  <svg width={size} height={size} viewBox="0 0 190 190" style={{ flexShrink: 0 }}>
    <circle cx={95} cy={95} r={92} fill={c} /><circle cx={95} cy={74} r={34} fill="#fff" /><path d="M 36 160 Q 95 96 154 160 Z" fill="#fff" />
  </svg>
);
const V4: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const sh = pop(f, r(0.04), 11), emp = pop(f, r(0.12), 14), own = pop(f, r(0.41), 14);
  const row = (v: number, who: string, color: string, main: React.ReactNode, note: string) => (
    <div style={rise(v, 80)}>
      <Card style={{ padding: '40px 32px', display: 'flex', gap: 30, alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}><Person c={color} size={170} /><T s={32} w={900} style={{ marginTop: 8 }}>{who}</T></div>
        <div>{main}<T s={30} w={600} c={C.grey} style={{ marginTop: 8 }}>{note}</T></div>
      </Card>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="VIỆC 4/4" title={<>Bảo hiểm xã hội <span style={{ color: C.red }}>bắt buộc</span></>} />
      <div style={{ position: 'absolute', left: 0, width: W, top: 410, display: 'flex', justifyContent: 'center', transform: `scale(${sh})` }}>
        <svg width={180} height={206} viewBox="0 0 200 230">
          <path d="M 100 6 L 190 40 L 190 110 Q 190 190 100 224 Q 10 190 10 110 L 10 40 Z" fill={C.red} />
          <text x={100} y={138} textAnchor="middle" fontFamily="Be Vietnam Pro" fontWeight={900} fontSize={48} fill="#fff">BHXH</text>
        </svg>
      </div>
      <div style={{ position: 'absolute', left: L, top: 700, width: CW, display: 'flex', flexDirection: 'column', gap: 50 }}>
        {row(emp, 'Nhân viên', '#B5651D', <T s={40} w={900}>HĐLĐ từ đủ <span style={{ color: C.red }}>1 tháng</span> → đóng BHXH</T>, 'Không phụ thuộc doanh thu của hộ')}
        {row(own, 'Chủ hộ', C.redMid, <T s={40} w={900}>DT <span style={{ color: C.red }}>&gt; 1 tỷ</span>, nộp thuế theo kê khai → thuộc diện tham gia</T>, 'Đang đóng nơi khác: theo đối tượng đến trước (NĐ 158/2025). BHXH VN sẽ hướng dẫn thêm')}
      </div>
    </AbsoluteFill>
  );
};

// KÊ KHAI THEO QUÝ (corrects the "from 2027" claim)
const Quy: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const qs = ['Q4/2026', 'Q1/2027', 'Q2/2027', 'Q3/2027'];
  const no = pop(f, r(0.3), 10), t1 = pop(f, r(0.48)), t2 = pop(f, r(0.78));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TaskTop f={f} k="⚠ LƯU Ý" title={<>Kê khai <span style={{ color: C.red }}>theo quý</span> ngay từ quý vượt ngưỡng</>} />
      <div style={{ position: 'absolute', left: L, top: 500, width: CW, display: 'flex', justifyContent: 'space-between' }}>
        {qs.map((q, i) => (
          <div key={q} style={{ transform: `scale(${pop(f, r(0.08) + i * 4, 11)})`, width: 196, height: 150, borderRadius: 24, background: i === 0 ? C.red : '#EFE3DE', border: i === 0 ? `6px solid ${C.gold}` : 'none', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <T s={40} w={900} c={i === 0 ? C.white : C.grey}>{q.split('/')[0]}</T>
            <T s={30} w={700} c={i === 0 ? '#FFE0D9' : C.grey}>{q.split('/')[1]}</T>
          </div>
        ))}
      </div>
      <T s={34} w={800} c={C.red} style={{ position: 'absolute', left: L, top: 670, opacity: fadeUp(f, r(0.15)) }}>▲ Bắt đầu từ quý vượt 1 tỷ</T>
      <div style={{ position: 'absolute', left: L, top: 760, width: CW, textAlign: 'center', transform: `scale(${0.6 + 0.4 * no}) rotate(-3deg)`, opacity: Math.min(1, no * 2) }}>
        <span style={{ display: 'inline-block', border: `8px solid ${C.red}`, color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: 56, padding: '6px 30px', borderRadius: 18 }}>KHÔNG ĐỢI ĐẾN 2027</span>
      </div>
      <div style={{ position: 'absolute', left: L, top: 960, width: CW, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={rise(t1, 60)}><Card style={{ padding: '24px 28px', display: 'flex', gap: 22, alignItems: 'center' }}><Num n="1" /><div><T s={40} w={900}>DT 1 – 3 tỷ</T><T s={34} w={700} c={C.grey}>Được <b style={{ color: C.red }}>chọn</b> cách tính thuế TNCN</T></div></Card></div>
        <div style={rise(t2, 60)}><Card style={{ padding: '24px 28px', display: 'flex', gap: 22, alignItems: 'center' }}><Num n="2" bg={C.redDeep} /><div><T s={40} w={900}>DT trên 3 tỷ</T><T s={34} w={700} c={C.grey}><b style={{ color: C.red }}>Bắt buộc</b> tính theo thu nhập</T></div></Card></div>
      </div>
    </AbsoluteFill>
  );
};

// CALM → "chưa đến hạn nộp, nhưng chuẩn bị ngay"
const PREP = ['Theo dõi doanh thu lũy kế', 'Ghi sổ S2a-HKD', 'Chữ ký số + hóa đơn điện tử'];
const Calm: React.FC<{ s: HShot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (x: number) => sec(s.vo * x);
  const chk = pop(f, sec(0.15), 10);
  const due = pop(f, r(0.17));
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: 'absolute', left: 0, width: W, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ transform: `scale(${chk})` }}><Check size={150} bg={C.gold} fg={C.red} /></div>
        <T s={50} w={800} c="#FFD9D2" style={{ marginTop: 40 }}>THÁNG 12/2026</T>
        <T s={92} w={900} c={C.white} style={{ textAlign: 'center', marginTop: 8, lineHeight: 1.25 }}>CHƯA ĐẾN<br />HẠN NỘP</T>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 880, display: 'flex', justifyContent: 'center', transform: `scale(${due})` }}>
        <Chip bg={C.ink} c={C.gold} s={40}>Hạn: 30/01 – 01/02/2027</Chip>
      </div>
      <div style={{ position: 'absolute', left: L, top: 1020, width: CW, opacity: fadeUp(f, r(0.45)) }}>
        <T s={46} w={900} c={C.gold} style={{ textAlign: 'center', marginBottom: 24 }}>NÊN CHUẨN BỊ NGAY:</T>
        {PREP.map((t1, i) => {
          const v = pop(f, r([0.59, 0.71, 0.78][i]), 13);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(255,255,255,0.96)', borderRadius: 22, padding: '20px 26px', marginBottom: 18, transform: `translateX(${(1 - v) * 500}px)`, opacity: Math.min(1, v * 2) }}>
              <Check size={56} /><T s={40} w={900}>{t1}</T>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// disclaimer overlay on the outro
const Disclaimer: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: L, top: 1480, width: CW, textAlign: 'center', opacity: fadeUp(f, 150, 18) }}>
      <T s={28} w={600} c="#FFD0C8" style={{ lineHeight: 1.45 }}>Thông tin tham khảo theo NĐ 68/2026 (sửa bởi NĐ 141/2026), NĐ 252/2026, NĐ 254/2026, TT 152/2025, TT 18/2026 (sửa bởi TT 50/2026), TT 91/2026, NĐ 158/2025. Vui lòng đối chiếu văn bản gốc hoặc hỏi cơ quan thuế quản lý.</T>
    </div>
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
  const at = (id: Id, x: number, src: string, volume: number, dur = 30) => { const s = hs(id); t.push({ from: s.from + sec(s.vo * x), src, volume, dur }); };
  at('intro', 0.73, 'hit-fast-exciting', 0.3); at('intro', 0.86, 'bass-hit-short', 0.3);
  at('v1', 0.13, 'switch-tap', 0.4, 15); at('v1', 0.23, 'switch-tap', 0.4, 15); at('v1', 0.29, 'paper-slide', 0.4); at('v1', 0.55, 'switch-click-quick', 0.4, 15); at('v1', 0.69, 'transition-snap', 0.35);
  at('deadline', 0.25, 'air-woosh-quick', 0.25, 24); { const d = hs('deadline'); const a = sec(d.vo * 0.40); t.push({ from: d.from + a - 2, src: 'impact-zoom-quick', volume: 0.5, dur: 30 }, { from: d.from + a + 6, src: 'hit-fast-exciting', volume: 0.4, dur: 30 }); }
  at('deadline', 0.70, 'paper-slide', 0.4);
  at('v2', 0.12, 'paper-slide', 0.4); at('v2', 0.47, 'switch-tap', 0.4, 15); at('v2', 0.65, 'switch-tap', 0.4, 15);
  at('v3', 0.06, 'paper-slide', 0.4); at('v3', 0.235, 'switch-tap', 0.4, 15); at('v3', 0.48, 'switch-click-quick', 0.4, 12); at('v3', 0.665, 'switch-click-quick', 0.4, 12); at('v3', 0.80, 'switch-tap', 0.4, 15);
  at('v4', 0.04, 'bass-hit-short', 0.25); at('v4', 0.12, 'paper-slide', 0.4); at('v4', 0.41, 'paper-slide', 0.4);
  [0, 1, 2, 3].forEach((i) => { const q = hs('quy'); t.push({ from: q.from + sec(q.vo * 0.08) + i * 4, src: 'switch-tap', volume: 0.33, dur: 12 }); });
  at('quy', 0.3, 'bass-hit-short', 0.32); at('quy', 0.48, 'switch-click-quick', 0.4, 12); at('quy', 0.78, 'switch-click-quick', 0.4, 12);
  t.push({ from: hs('calm').from + sec(0.15), src: 'sparkle-poof-hit', volume: 0.5, dur: 45 });
  [0, 1, 2].forEach((i) => { const c = hs('calm'); t.push({ from: c.from + sec(c.vo * [0.59, 0.71, 0.78][i]), src: 'switch-click-quick', volume: 0.35, dur: 12 }); });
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
  const prog = ({ v1: 1, deadline: 1, v2: 2, v3: 3, v4: 4, quy: 4 } as Record<string, number>)[cur.id] ?? 0;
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
            : s.id === 'v2' ? <V2 s={s} /> : s.id === 'v3' ? <V3 s={s} /> : s.id === 'v4' ? <V4 s={s} /> : s.id === 'quy' ? <Quy s={s} />
            : s.id === 'calm' ? <Calm s={s} /> : <><OutroScene s={{ ...s, k: undefined } as never} tags={['#SepHungTrumKiotviet #HoKinhDoanh #HoaDonDienTu', '#SoS2a #ToKhai01CNKD #BHXH #ThueHKD']} /><Disclaimer /></>}
          {s.id === 'calm' ? <ConfettiAt at={sec(0.15)} /> : null}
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
  return <AbsoluteFill style={{ pointerEvents: 'none' }}><Confetti f={f} at={at} cx={W / 2} cy={330} /></AbsoluteFill>;
};
