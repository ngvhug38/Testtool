import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { C, FONT, FPS, W } from './theme';
import { clamp, ease, easeOut5, Rich, useEnvelope } from './parts';
import { LEAD, Shot } from './timeline';
import { KCaption } from './Caption';
import CUES from './cues.json';

const EMOJI = "'Noto Color Emoji'";
/** scene-local frame at which raw phrase i of scene id starts being spoken */
export const cueF = (id: string, i: number) => LEAD + Math.round(((CUES as Record<string, number[]>)[id]?.[i] ?? 0) * FPS);
/** index of the raw phrase currently being spoken (−1 before the first) */
const cueIdx = (id: string, f: number) => {
  const c = (CUES as Record<string, number[]>)[id] ?? [];
  let k = -1;
  c.forEach((_, i) => { if (f >= cueF(id, i)) k = i; });
  return k;
};
const pop = (f: number, at: number, len = 12) => interpolate(f, [at, at + len], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });

// ───────────────── shared top block: label pill + title + kinetic caption
const TopBlock: React.FC<{ s: Shot; f: number; label: string; title: string; labelBg?: string }> = ({ s, f, label, title, labelBg = C.red }) => {
  const a = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: 'absolute', left: 60, top: 196, width: 960, opacity: a, transform: `translateY(${(1 - a) * 26}px)` }}>
      <div style={{ display: 'inline-block', background: labelBg, color: labelBg === C.gold ? C.ink : C.white, fontFamily: FONT, fontWeight: 800, fontSize: 32, padding: '8px 26px', borderRadius: 40 }}>{label}</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.grey, marginTop: 12 }}>{title}</div>
      <div style={{ marginTop: 10, minHeight: 190 }}><KCaption id={s.id} f={f} /></div>
    </div>
  );
};

// ───────────────── HOOK · cel-flash-stomp
const HOOK = [
  { cue: 0, lines: ['MUA HÀNG', 'KHÔNG HÓA ĐƠN?'], rot: 2.5, size: 100 },
  { cue: 1, lines: ['VẪN ĐƯỢC TRỪ', 'CHI PHÍ!'], rot: -2.5, size: 116 },
  { cue: 2, lines: ['NẾU CÓ ĐỦ', '2 THỨ NÀY'], rot: 0, size: 140, last: true },
];
export const hookFrames = () => HOOK.map((h, i) => (i === 0 ? 0 : cueF('hook', h.cue)));
export const HookScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, exit } = useEnvelope(s.dur);
  const fr = hookFrames();
  let idx = 0;
  fr.forEach((x, i) => { if (f >= x) idx = i; });
  const w = HOOK[idx];
  const t = f - fr[idx];
  const scale = t < 4 ? interpolate(t, [0, 4], [1.18, 0.98], { ...clamp, easing: easeOut5 }) : interpolate(t, [4, 6], [0.98, 1], clamp);
  const ft = t - 6;
  const flashing = ft >= 0 && ft < (w.last ? 8 : 6) && idx > 0;
  const bg = flashing && Math.floor(ft / 2) % 2 === 0 ? (w.last ? '#3D0306' : C.redDeep) : C.red;
  const dAt = cueF('hook', 3) - 4;
  const demote = interpolate(f, [dAt, dAt + 16], [0, 1], { ...clamp, easing: ease });
  const paper = interpolate(f, [dAt + 4, dAt + 26], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const bar = interpolate(f, [dAt + 8, dAt + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const yWord = 820 - demote * 480;
  return (
    <AbsoluteFill style={{ background: bg, opacity: exit }}>
      <div style={{ position: 'absolute', left: 0, top: yWord - 260, width: W, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${scale * (1 - demote * 0.42)}) rotate(${w.rot * (1 - demote)}deg)`, textAlign: 'center' }}>
          {w.lines.map((l, i) => (
            <div key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: w.size, lineHeight: 1.04, letterSpacing: -2,
              color: i === 1 || w.last ? C.gold : C.white, textShadow: '0 10px 0 rgba(0,0,0,0.18)' }}>{l}</div>
          ))}
        </div>
      </div>
      {paper > 0 ? (
        <div style={{ position: 'absolute', left: 150, top: 560 + (1 - paper) * 700, width: 780, transform: `rotate(${-3 * paper}deg)` }}>
          <Paper scale={0.82}><MiniForm /></Paper>
        </div>
      ) : null}
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: 540, height: 116, borderRadius: 58, background: C.ink, opacity: bar, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.gold }}>XEM ĐỦ ĐỂ KHÔNG BỊ LOẠI CHI PHÍ ▼</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── paper sheet (form look)
const Paper: React.FC<{ children: React.ReactNode; scale?: number }> = ({ children, scale = 1 }) => (
  <div style={{ background: C.white, borderRadius: 18, boxShadow: '0 30px 60px rgba(60,10,10,0.25)', padding: `${34 * scale}px ${36 * scale}px`,
    backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.018) 0 1px, transparent 1px 6px)' }}>{children}</div>
);
const FormTitle: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <div style={{ textAlign: 'center', fontFamily: FONT }}>
    <div style={{ fontSize: size * 0.62, color: C.grey, fontWeight: 600, textAlign: 'right' }}>Mẫu số 02/TNDN</div>
    <div style={{ fontSize: size, fontWeight: 900, color: C.ink, lineHeight: 1.2, marginTop: 6 }}>BẢNG KÊ THU MUA HÀNG HÓA, DỊCH VỤ<br />KHÔNG CÓ HÓA ĐƠN</div>
    <div style={{ fontSize: size * 0.62, color: C.grey, fontStyle: 'italic', marginTop: 6 }}>(Ngày …… tháng …… năm ……)</div>
  </div>
);
const MiniForm: React.FC = () => (
  <div>
    <FormTitle size={30} />
    {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: 12, borderRadius: 6, background: '#EEE3DE', marginTop: 18, width: `${88 - i * 9}%` }} />)}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 4, marginTop: 26 }}>
      {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ height: 30, background: i < 10 ? C.red : '#F4ECE8', borderRadius: 4 }} />)}
    </div>
  </div>
);

// ───────────────── CONTEXT
export const CtxScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const r = (i: number) => pop(f, cueF('ctx', i) - 2);
  const row = (i: number, el: React.ReactNode) => (
    <div style={{ opacity: r(i), transform: `translateX(${(1 - r(i)) * -60}px)` }}>{el}</div>
  );
  const strike = interpolate(f, [cueF('ctx', 3) + 20, cueF('ctx', 3) + 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TopBlock s={s} f={f} label="MẪU MỚI 2026" title="Bảng kê thu mua không có hóa đơn" />
      <div style={{ position: 'absolute', left: 60, top: 640, width: 960, display: 'flex', flexDirection: 'column', gap: 26 }}>
        {row(1, <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 92, padding: '6px 34px', borderRadius: 24, letterSpacing: -1 }}>02/TNDN</div>
          <div style={{ fontFamily: EMOJI, fontSize: 96 }}>📋</div>
        </div>)}
        {row(2, <Rich text="Ban hành kèm **Thông tư 20/2026/TT-BTC**" size={44} weight={700} />)}
        {row(3, <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT, fontSize: 40, fontWeight: 700, color: C.ink }}>
          <span>Thay</span>
          <span style={{ position: 'relative', color: C.grey }}>Mẫu 01/TNDN cũ (TT 78/2014)
            <span style={{ position: 'absolute', left: 0, top: '52%', height: 6, width: `${strike * 100}%`, background: C.red, borderRadius: 3 }} />
          </span>
        </div>)}
        {row(4, <div style={{ background: C.goldSoft, borderRadius: 22, padding: '18px 28px' }}>
          <Rich text={'Hiệu lực **12/03/2026**\nÁp dụng từ **kỳ tính thuế năm 2025**'} size={40} weight={700} lh={1.45} />
        </div>)}
        {row(5, <div style={{ background: C.ink, borderRadius: 22, padding: '20px 28px', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.white }}>
          ⚠ Dành cho <span style={{ color: C.gold }}>DOANH NGHIỆP</span> nộp thuế TNDN
        </div>)}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── 5 CASES
const CASES = [
  { ic: '🌾', t: 'Nông, lâm, thủy sản', d: 'Mua của **người sản xuất, đánh bắt** trực tiếp bán ra' },
  { ic: '🧺', t: 'Sản phẩm thủ công', d: 'Bằng tre, nứa, mây, cói, rơm… hoặc **nguyên liệu tận dụng từ nông nghiệp**, người sản xuất trực tiếp bán ra' },
  { ic: '♻️', t: 'Phế liệu', d: 'Mua của **người trực tiếp thu nhặt**' },
  { ic: '🪑', t: 'Đồ dùng, tài sản', d: 'Của **hộ gia đình, cá nhân** trực tiếp bán ra' },
  { ic: '🏪', t: 'Hàng hóa, dịch vụ của cá nhân, HKD', d: 'Có doanh thu **dưới ngưỡng chịu thuế GTGT**' },
];
export const caseLandF = (n: number) => cueF(`c${n + 1}`, n === 0 ? 1 : 0);
export const CaseScene: React.FC<{ s: Shot; n: number }> = ({ s, n }) => {
  const { f, a } = useEnvelope(s.dur);
  const c = CASES[n];
  const land = caseLandF(n);
  const t = f - land;
  const sc = t < 0 ? 0 : t < 5 ? interpolate(t, [0, 5], [1.25, 0.97], { ...clamp, easing: Easing.in(Easing.quad) }) : interpolate(t, [5, 11], [0.97, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const op = interpolate(t, [0, 3], [0, 1], clamp);
  const glow = interpolate(t, [5, 24], [1, 0], clamp);
  const desc = pop(f, land + 12, 14);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TopBlock s={s} f={f} label="5 TRƯỜNG HỢP ĐƯỢC DÙNG BẢNG KÊ" title={`Trường hợp ${n + 1}/5`} labelBg={C.gold} />
      {/* progress chips */}
      <div style={{ position: 'absolute', left: 60, top: 600, width: 960, display: 'flex', justifyContent: 'space-between' }}>
        {CASES.map((x, i) => {
          const on = i < n || (i === n && t >= 0);
          return (
            <div key={i} style={{ width: 172, height: 110, borderRadius: 24, background: i === n && on ? C.red : on ? '#F3D9D3' : '#EFE6E1',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: i === n && on ? `0 0 0 ${4 * glow + 2}px ${C.gold}` : 'none' }}>
              <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36, color: i === n && on ? C.white : on ? C.red : '#B9A9A3' }}>{i + 1}</span>
              <span style={{ fontFamily: EMOJI, fontSize: 48, opacity: on ? 1 : 0.35, filter: on ? 'none' : 'grayscale(1)' }}>{x.ic}</span>
            </div>
          );
        })}
      </div>
      {/* big card */}
      <div style={{ position: 'absolute', left: 60, top: 760, width: 960, height: 660, borderRadius: 36, background: C.white, opacity: op, transform: `scale(${sc})`,
        boxShadow: `0 24px 50px rgba(110,6,12,${0.14 + 0.25 * glow}), 0 0 0 ${5 * glow}px ${C.gold}`, borderTop: `18px solid ${C.red}`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 56px', boxSizing: 'border-box', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 72, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n + 1}</div>
          <div style={{ fontFamily: EMOJI, fontSize: 150, lineHeight: 1 }}>{c.ic}</div>
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: c.t.length > 22 ? 54 : 66, color: C.red, marginTop: 34, lineHeight: 1.15 }}>{c.t}</div>
        <div style={{ marginTop: 26, opacity: desc, transform: `translateY(${(1 - desc) * 20}px)` }}><Rich text={c.d} size={40} weight={600} lh={1.4} align="center" /></div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── 2 REQUIRED DOCUMENTS
export const DOCS_CARD_CUES = [1, 3];
export const DocsScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const c1 = pop(f, cueF('docs', 1) - 2, 14), c2 = pop(f, cueF('docs', 3) - 2, 14);
  const who = pop(f, cueF('docs', 5), 12);
  const res = pop(f, cueF('docs', 7) + 6, 14);
  const Card: React.FC<{ v: number; n: string; ic: string; t: string; d: React.ReactNode }> = ({ v, n, ic, t, d }) => (
    <div style={{ opacity: v, transform: `translateY(${(1 - v) * 80}px) scale(${0.92 + 0.08 * v})`, background: C.white, borderRadius: 30, padding: '28px 34px',
      boxShadow: '0 18px 40px rgba(110,6,12,0.16)', borderLeft: `16px solid ${C.red}`, display: 'flex', gap: 26, alignItems: 'center' }}>
      <div style={{ fontFamily: EMOJI, fontSize: 96, lineHeight: 1 }}>{ic}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.grey }}>{n}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.red, lineHeight: 1.12 }}>{t}</div>
        <div style={{ marginTop: 8 }}>{d}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TopBlock s={s} f={f} label="HỒ SƠ BẮT BUỘC" title="Đủ 2 thứ mới được trừ chi phí" />
      <div style={{ position: 'absolute', left: 60, top: 620, width: 960, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <Card v={c1} n="THỨ NHẤT" ic="🧾" t="Chứng từ chi trả tiền" d={<Rich text="cho người bán, theo **pháp luật về kế toán**" size={34} weight={600} />} />
        <div style={{ textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.gold, opacity: c2, lineHeight: 0.8 }}>+</div>
        <Card v={c2} n="THỨ HAI" ic="📋" t="Bảng kê Mẫu 02/TNDN" d={
          <div style={{ opacity: who }}><Rich text="**Người đại diện theo pháp luật** hoặc **người được ủy quyền** ký và chịu trách nhiệm" size={32} weight={600} lh={1.35} /></div>} />
        <div style={{ opacity: res, transform: `scale(${0.9 + 0.1 * res})`, marginTop: 8, background: C.ink, borderRadius: 26, padding: '20px 0', textAlign: 'center',
          fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.gold }}>= ĐƯỢC TÍNH VÀO CHI PHÍ ĐƯỢC TRỪ ✓</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── 5-MILLION WARNING (red scene)
export const warnSlamF = () => [cueF('warn', 1), cueF('warn', 3)];
export const WarnScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const [m1, m2] = warnSlamF();
  const big = (at: number) => {
    const t = f - at;
    return { op: interpolate(t, [0, 3], [0, 1], clamp), sc: t < 5 ? interpolate(t, [0, 5], [1.35, 0.97], { ...clamp, easing: Easing.in(Easing.quad) }) : interpolate(t, [5, 11], [0.97, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) };
  };
  const b1 = big(m1), b2 = big(m2);
  const per = pop(f, cueF('warn', 2), 12);
  const head = pop(f, 0, 12);
  return (
    <AbsoluteFill style={{ opacity: a, alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 300, opacity: head, background: C.gold, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: '14px 40px', borderRadius: 50 }}>⚠ ĐẶC BIỆT LƯU Ý</div>
      <div style={{ position: 'absolute', top: 440, width: W, textAlign: 'center', opacity: b1.op, transform: `scale(${b1.sc})` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.white }}>MUA TỪ</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 190, color: C.gold, lineHeight: 1, letterSpacing: -4 }}>5 TRIỆU</div>
        <div style={{ opacity: per, fontFamily: FONT, fontWeight: 700, fontSize: 46, color: '#FFE0D9', marginTop: 14 }}>trở lên <b style={{ color: C.white }}>trong 1 ngày</b><br />của <b style={{ color: C.white }}>từng hộ, cá nhân</b></div>
      </div>
      <div style={{ position: 'absolute', top: 1020, width: 960, opacity: b2.op, transform: `scale(${b2.sc})`, background: C.white, borderRadius: 34, padding: '30px 0',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, boxShadow: '0 30px 60px rgba(0,0,0,0.35)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <span style={{ fontFamily: EMOJI, fontSize: 84, opacity: 0.45 }}>💵</span>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.red }}>✗</span>
          <span style={{ fontFamily: EMOJI, fontSize: 84 }}>🏦</span>
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.red }}>BẮT BUỘC CHUYỂN KHOẢN</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 32, color: C.grey }}>Thanh toán không dùng tiền mặt</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────── FORM: header fields / 10 columns / footer
const FIELDS = [
  ['Tên doanh nghiệp', 'đúng tên theo giấy đăng ký kinh doanh'],
  ['Mã số thuế', 'mã số thuế của doanh nghiệp thu mua'],
  ['Địa chỉ', 'địa chỉ của doanh nghiệp thu mua'],
  ['Số điện thoại', 'số điện thoại của doanh nghiệp'],
  ['Địa chỉ nơi tổ chức thu mua', 'nơi doanh nghiệp thực hiện thu mua'],
];
const COLS = [
  ['Ngày tháng năm mua hàng', 'Ngày thực tế mua hàng / nhận hàng', '12/03/2026'],
  ['Tên người bán', 'Họ và tên đầy đủ của người bán', 'Nguyễn Văn A'],
  ['Địa chỉ', 'Nơi cư trú của người bán', 'Thôn …'],
  ['Số căn cước', 'Số căn cước của người bán', '0xx…'],
  ['Số điện thoại (nếu có)', 'Không có thì để trống', '—'],
  ['Tên hàng hóa, dịch vụ', 'VD: lúa, cá, phế liệu, gỗ…', 'Lúa'],
  ['Số lượng, trọng lượng', 'VD: 200 kg, 50 bao, 10 tấn…', '200 kg'],
  ['Đơn giá', 'đồng/kg, đồng/cái, đồng/tấn…', '8.000'],
  ['Tổng giá thanh toán', '= Số lượng × Đơn giá', '1.600.000'],
  ['Ghi chú', 'Thông tin cần thiết (nếu có)', ''],
];
const Hi: React.FC<{ on: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ on, children, style }) => (
  <div style={{ ...style, borderRadius: 12, background: `rgba(245,183,0,${0.28 * on})`, boxShadow: `0 0 0 ${5 * on}px ${C.gold}` }}>{children}</div>
);
const hiOn = (f: number, id: string, i: number, j: number = i) => {
  const a = cueF(id, i), b = j + 1 < ((CUES as Record<string, number[]>)[id]?.length ?? 0) ? cueF(id, j + 1) : 1e9;
  return interpolate(f, [a - 2, a + 4], [0, 1], clamp) * interpolate(f, [b - 2, b + 4], [1, 0], clamp);
};
export const formTapFrames = (id: string) => {
  const n = (CUES as Record<string, number[]>)[id].length;
  const start = id === 'head' ? 2 : 1;
  return Array.from({ length: n - start }, (_, i) => cueF(id, i + start));
};

export const HeadScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a, enter } = useEnvelope(s.dur);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TopBlock s={s} f={f} label="CÁCH GHI BẢNG KÊ" title="Phần đầu bảng kê" />
      <div style={{ position: 'absolute', left: 50, top: 600 + (1 - enter) * 200, width: 980 }}>
        <Paper>
          <FormTitle size={34} />
          <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {FIELDS.map(([k, h], i) => {
              const on = hiOn(f, 'head', i + 2);
              const seen = f >= cueF('head', i + 2);
              return (
                <Hi key={i} on={on} style={{ padding: '12px 16px' }}>
                  <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 800, color: C.ink }}>{k}:
                    <span style={{ fontWeight: 600, fontStyle: 'italic', color: seen ? C.red : '#CDBFB9', marginLeft: 12, fontSize: 30 }}>{seen ? h : '……………………'}</span>
                  </div>
                </Hi>
              );
            })}
          </div>
        </Paper>
      </div>
    </AbsoluteFill>
  );
};

export const ColsScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a } = useEnvelope(s.dur);
  const k = Math.max(0, cueIdx('cols', f)); // 1..10 = column
  const col = Math.min(10, Math.max(1, k));
  const call = pop(f, cueF('cols', col) - 2, 10);
  const cw = 908 / 10;
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TopBlock s={s} f={f} label="CÁCH GHI BẢNG KÊ" title="10 cột của bảng kê" />
      <div style={{ position: 'absolute', left: 50, top: 600, width: 980 }}>
        <Paper scale={0.6}>
          <div style={{ display: 'flex' }}>
            {COLS.map(([t], i) => {
              const on = hiOn(f, 'cols', i + 1);
              return (
                <div key={i} style={{ width: cw, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: cw - 6, height: 56, borderRadius: 8, background: on > 0.5 ? C.gold : C.red, color: on > 0.5 ? C.ink : C.white,
                    fontFamily: FONT, fontWeight: 900, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.12 * on})` }}>{i + 1}</div>
                  <Hi on={on} style={{ width: cw - 6, height: 170, marginTop: 6, padding: '6px 2px', boxSizing: 'border-box' }}>
                    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, lineHeight: 1.22, color: C.ink, textAlign: 'center' }}>{t}</div>
                  </Hi>
                  <div style={{ width: cw - 6, height: 74, marginTop: 6, border: '2px solid #E6D9D3', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: FONT, fontWeight: 700, fontSize: 17, color: C.red, opacity: f >= cueF('cols', i + 1) ? 1 : 0, textAlign: 'center' }}>{COLS[i][2]}</div>
                </div>
              );
            })}
          </div>
        </Paper>
      </div>
      {k >= 1 ? (
        <div style={{ position: 'absolute', left: 60, top: 1020, width: 960, height: 330, borderRadius: 32, background: C.red, opacity: call, transform: `translateY(${(1 - call) * 30}px)`,
          display: 'flex', alignItems: 'center', gap: 30, padding: '0 44px', boxSizing: 'border-box', boxShadow: '0 24px 50px rgba(110,6,12,0.3)' }}>
          <div style={{ flex: '0 0 140px', height: 140, borderRadius: 70, background: C.gold, color: C.red, fontFamily: FONT, fontWeight: 900, fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{col}</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.white, lineHeight: 1.12 }}>{COLS[col - 1][0]}</div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 38, color: C.goldSoft, marginTop: 12 }}>{COLS[col - 1][1]}</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const FootScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a, enter } = useEnvelope(s.dur);
  const o = (i: number, j = i) => hiOn(f, 'foot', i, j);
  const seen = (i: number) => f >= cueF('foot', i);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <TopBlock s={s} f={f} label="CÁCH GHI BẢNG KÊ" title="Cuối bảng kê & ký xác nhận" />
      <div style={{ position: 'absolute', left: 50, top: 600 + (1 - enter) * 200, width: 980 }}>
        <Paper>
          <Hi on={o(1)} style={{ padding: '10px 14px' }}>
            <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: C.ink }}>Tổng giá trị hàng hóa, dịch vụ mua vào:
              <span style={{ color: seen(1) ? C.red : '#CDBFB9', marginLeft: 10 }}>{seen(1) ? '= tổng cột 9' : '……'}</span></div>
          </Hi>
          <Hi on={o(2)} style={{ padding: '10px 14px', marginTop: 8 }}>
            <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 800, color: C.ink }}>Số tiền bằng chữ:
              <span style={{ color: seen(2) ? C.red : '#CDBFB9', marginLeft: 10, fontStyle: 'italic', fontWeight: 600 }}>{seen(2) ? 'Một triệu sáu trăm nghìn đồng' : '……'}</span></div>
          </Hi>
          <div style={{ display: 'flex', gap: 22, marginTop: 26 }}>
            {[[3, 4, 'NGƯỜI LẬP BẢNG KÊ', '(Ký, ghi rõ họ tên)', '✍️'], [5, 6, 'NGƯỜI ĐẠI DIỆN HOẶC NGƯỜI ĐƯỢC ỦY QUYỀN CỦA DOANH NGHIỆP', '(Ký tên, đóng dấu)', '🔏']].map(([i, j, t, d, ic]) => (
              <Hi key={t as string} on={o(i as number, j as number)} style={{ flex: 1, padding: '16px 14px', textAlign: 'center', minHeight: 250, boxSizing: 'border-box' }}>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, color: C.ink, lineHeight: 1.25 }}>{t}</div>
                <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 24, color: C.grey, fontStyle: 'italic', marginTop: 6 }}>{d}</div>
                <div style={{ fontFamily: EMOJI, fontSize: 64, marginTop: 14, opacity: seen(i as number) ? 1 : 0, transform: `scale(${seen(i as number) ? 1 : 0.5})` }}>{ic}</div>
              </Hi>
            ))}
          </div>
        </Paper>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1240, width: 960, display: 'flex', gap: 16, opacity: pop(f, cueF('foot', 7) - 2, 12) }}>
        {['🕒 Lập theo thứ tự thời gian mua', '📅 Tổng hợp hằng tháng'].map((x, i) => (
          <div key={i} style={{ flex: 1, background: C.ink, color: C.white, borderRadius: 22, padding: '18px 20px', fontFamily: FONT, fontWeight: 800, fontSize: 30, textAlign: 'center',
            opacity: i === 0 ? 1 : interpolate(f, [cueF('foot', 8) - 2, cueF('foot', 8) + 6], [0, 1], clamp) }}>{x}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
