import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { C, FONT, FPS, W } from './theme';
import { clamp, ease, Rich, useEnvelope } from './parts';
import { LEAD, Shot, SHOTS } from './timeline';
import CAPS from './captions.json';

type Phrase = { t: string; s: number; e: number; w: number[] };
/** kinetic caption: one spoken phrase at a time, words light up as they are said */
const KCaption: React.FC<{ id: string; f: number }> = ({ id, f }) => {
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
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 54, lineHeight: 1.22, color: C.ink, opacity: pin,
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

// Steps whose highlight is a "submit" moment get the crash-zoom-punch (impact variant).
// Card rule: crash zoom ≤ 2 per film → steps 3 (Nộp hồ sơ) and 13 (Nộp tờ khai).
export const CRASH_STEPS = [3, 21];

const AREA_TOP = 640;
const AREA_BOT = 1812;
const AREA_H = AREA_BOT - AREA_TOP;
const PHONE_H = 1110;
const IMG_W = 860, IMG_H = 1700; // texture size (approx; per-image aspect handled via height)

/** frame (scene-local) at which the camera moves to the highlighted control */
export const focusFrame = (s: Shot) => LEAD + Math.round((s.fo ?? Math.max(1.4, s.vo * 0.42)) * FPS);

export const StepScene: React.FC<{ s: Shot }> = ({ s }) => {
  const { f, a, enter } = useEnvelope(s.dur);
  const k = s.k!;
  const hl = s.hl!;
  const crash = CRASH_STEPS.includes(k);
  const ff = focusFrame(s);

  const phoneW = PHONE_H * (s.ar ?? IMG_W / IMG_H);
  // target zoom: highlight ≈ 82% of area width or 55% of area height, capped (texture sharpness)
  const hw = (hl[2] - hl[0]) * phoneW, hh = (hl[3] - hl[1]) * PHONE_H;
  const zT = Math.max(1.05, Math.min((W * 0.82) / hw, (AREA_H * 0.55) / hh, 1.45));

  // camera progress 0→1
  const p = crash
    ? interpolate(f, [ff, ff + 6], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.7, 1) })
    : interpolate(f, [ff, ff + 20], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const zoom = 1 + (zT - 1) * p;
  // impact shake (crash variant only): 14px · e^(-t/1.8), 6f
  const since = f - (ff + 6);
  const env = crash && since >= 0 ? 14 * Math.exp(-since / 1.8) : 0;
  const sx = env * Math.sin(since * 3.3), sy = env * 0.7 * Math.sin(since * 4.1 + 0.9);

  // highlight ring (may move between boxes over time: s.rings = [[sec, box], ...])
  const tt = (f - LEAD) / FPS;
  let rb = hl;
  if (s.rings) {
    s.rings.forEach(([at, b], i) => {
      if (i === 0) { rb = b; return; }
      const m = interpolate(tt, [at, at + 0.3], [0, 1], { ...clamp, easing: ease });
      rb = rb.map((v, j) => v + (b[j] - v) * m);
    });
  }
  // focus point in phone-local px
  const hx = ((rb[0] + rb[2]) / 2) * phoneW, hy = ((rb[1] + rb[3]) / 2) * PHONE_H;
  // rest: phone centred in area. focused: highlight moves toward area centre, clamped so phone stays inside
  const restX = (W - phoneW) / 2, restY = (AREA_H - PHONE_H) / 2;
  let tx = restX + ((W / 2 - 50 - (restX + hx * zoom)) * p);
  let ty = restY + ((AREA_H * 0.43 - (restY + hy * zoom)) * p);
  const pw = phoneW * zoom, ph = PHONE_H * zoom;
  tx = pw > W ? Math.min(Math.max(tx, W - pw), 0) : Math.min(Math.max(tx, 0), W - pw);
  // keep the focused control above the platform caption zone: phone may lift off the bottom edge
  ty = Math.min(Math.max(ty, AREA_H - ph - 420), ph > AREA_H ? 0 : AREA_H - ph);
  // keep the zoom origin consistent: we position top-left and scale from top-left
  const rise = (1 - enter) * 140;
  // 2.5D: gentle yaw/pitch drift that flattens when focusing (readability first)
  const yaw = interpolate(f, [0, ff], [-11, -5], clamp) * (1 - p);
  const pitch = interpolate(f, [0, ff], [7, 3], clamp) * (1 - p);

  const xbIn = s.xb ? interpolate(tt, [s.xb[0], s.xb[0] + 0.2], [0, 1], clamp) : 0;
  const ringIn = interpolate(f, [ff + (crash ? 6 : 12), ff + (crash ? 12 : 22)], [0, 1], clamp);
  const pulse = 0.5 + 0.5 * Math.sin((f - ff) / 4);
  const pad = 10 + 6 * pulse;

  // multiplane background layer: blurred, enlarged screenshot moving at 0.35× of the camera
  const bgShift = (tx - restX) * 0.35;

  const textIn = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease });
  // new step → the chip stamps in (scale overshoot + gold flash); continuing step → chip stays put
  const prevShot = SHOTS[SHOTS.findIndex((x) => x.id === s.id) - 1];
  const newStep = !prevShot || prevShot.st !== s.st;
  const chipS = newStep ? interpolate(f, [2, 8, 14], [1.6, 0.94, 1], { ...clamp, easing: ease }) : 1;
  const chipFlash = newStep ? interpolate(f, [6, 18], [1, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ opacity: a }}>
      {/* background parallax layer */}
      <div style={{ position: 'absolute', left: 0, top: AREA_TOP - 80, width: W, height: AREA_H + 160, overflow: 'hidden', opacity: 0.12 }}>
        <Img src={staticFile(`phones/a${k}.png`)}
          style={{ position: 'absolute', height: 1900, left: (W - 950) / 2 + bgShift - 80, top: -200 + (ty - restY) * 0.35, filter: 'blur(28px) saturate(0.6)' }} />
      </div>

      {/* text block */}
      <div style={{ position: 'absolute', left: 60, top: 190, width: 960, opacity: textIn, transform: `translateY(${(1 - textIn) * 26}px)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: C.red, color: C.white, fontFamily: FONT, fontWeight: 800, fontSize: 38, padding: '8px 28px', borderRadius: 40, transform: `scale(${chipS})`, transformOrigin: 'left center', boxShadow: `0 0 0 ${8 * chipFlash}px rgba(245,183,0,${chipFlash})` }}>BƯỚC {s.st}</div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 30, color: C.grey }}>/ 9</div>
          {s.tag ? (
            <div style={{ marginLeft: 'auto', background: C.gold, color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 28, padding: '10px 22px', borderRadius: 30 }}>{s.tag}</div>
          ) : null}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.grey, marginTop: 14, lineHeight: 1.2 }}>{s.title}</div>
        <div style={{ marginTop: 14, minHeight: 200 }}><KCaption id={s.id} f={f} /></div>
      </div>

      {/* phone stage */}
      <div style={{ position: 'absolute', left: 0, top: AREA_TOP, width: W, height: AREA_H, overflow: 'hidden', perspective: 2200 }}>
        <div style={{
          position: 'absolute', left: tx + sx, top: ty + sy + rise, width: phoneW, height: PHONE_H,
          transform: `scale(${zoom}) rotateY(${yaw}deg) rotateX(${pitch}deg)`, transformOrigin: '0 0',
          filter: `drop-shadow(0 ${30 + 10 * (1 - p)}px 40px rgba(60,10,10,0.28))`,
        }}>
          <Img src={staticFile(`phones/a${k}.png`)} style={{ width: phoneW, height: PHONE_H }} />
          {ringIn > 0 ? (
            <div style={{
              position: 'absolute',
              left: rb[0] * phoneW - pad / zoom, top: rb[1] * PHONE_H - pad / zoom,
              width: (rb[2] - rb[0]) * phoneW + (2 * pad) / zoom, height: (rb[3] - rb[1]) * PHONE_H + (2 * pad) / zoom,
              border: `${6 / zoom}px solid ${C.gold}`, borderRadius: 14 / zoom, opacity: ringIn,
              boxShadow: `0 0 ${18 / zoom}px ${6 / zoom}px rgba(245,183,0,${0.35 + 0.3 * pulse})`,
            }} />
          ) : null}
          {s.xb && xbIn > 0 ? (
            <div style={{ position: 'absolute', left: s.xb[1][0] * phoneW, top: s.xb[1][1] * PHONE_H, width: (s.xb[1][2] - s.xb[1][0]) * phoneW,
              height: (s.xb[1][3] - s.xb[1][1]) * PHONE_H, border: `${6 / zoom}px solid ${C.red}`, borderRadius: 14 / zoom, background: 'rgba(200,16,46,0.14)',
              opacity: xbIn, transform: `scale(${1.15 - 0.15 * xbIn})`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 30 / zoom }}>
              <div style={{ background: C.red, color: C.white, fontFamily: FONT, fontWeight: 900, fontSize: 30 / zoom, padding: `${4 / zoom}px ${16 / zoom}px`, borderRadius: 30 / zoom }}>✗ MẪU TRÊN 1 TỶ</div>
            </div>
          ) : null}
        </div>
      </div>
      {s.ov ? <Callout f={f} at={LEAD + Math.round(s.ov[0] * FPS)} end={(() => { const r = (s.rings ?? []).find(([t, b]) => t > s.ov![0] && b[1] > 0.85); return r ? LEAD + Math.round(r[0] * FPS) - 4 : 99999; })()} l1={s.ov[1]} l2={s.ov[2]} /> : null}
    </AbsoluteFill>
  );
};

/** callout card: slides up from the caption-safe zone, one per step at most */
const Callout: React.FC<{ f: number; at: number; end: number; l1: string; l2: string }> = ({ f, at, end, l1, l2 }) => {
  const t = f - at;
  if (t < 0 || f > end + 8) return null;
  const p = Math.min(interpolate(t, [0, 12], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) }), interpolate(f, [end, end + 8], [1, 0], clamp));
  const sc = interpolate(t, [0, 7, 12], [0.9, 1.04, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: 90, top: 1310, width: 830, borderRadius: 34, background: C.ink, opacity: p,
      transform: `translateY(${(1 - p) * 90}px) scale(${sc})`, padding: '22px 36px', boxSizing: 'border-box',
      boxShadow: '0 24px 50px rgba(40,10,5,0.35)', borderLeft: `14px solid ${C.gold}` }}>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#FFD9D2' }}>{l1}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.gold, lineHeight: 1.15, marginTop: 4 }}>{l2}</div>
    </div>
  );
};
