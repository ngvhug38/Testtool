// Seam transitions from the video-shotcraft cards — exactly one technique per seam, no stacking.
//  hook → intro     color-block-step-wipe A (ColorBlockStepWipe.tsx): zero-easing stepVal growth in hard 6f jumps,
//                   brand blue, KiotViet badge pops 0.55→1.12→1 in hard steps. Deviation: the block is cut away
//                   after ~22f instead of holding 30f, because the intro voice-over keeps running across the seam.
//  intro → devices  shot-transitions E whip-pan: 8f swing ≈1.5 screens, bezier(0.6,0,0.4,1), motion blur only
//  menu → pay       during the swing (an SVG horizontal-only Gaussian stands in for CameraMotionBlur: same streak).
//  devices → menu   shot-transitions C focus-handoff: A blurs 0→8px + drifts, B unblurs 8→0 + fades in, 2f stagger.
//  pay → invoice    shot-transitions A flash-cut (lib/FlashCut).
//  invoice → cta    circle-match-iris: 30f anchor pulse (round KiotViet badge), then clip-path circle r 22→2100
//                   over 45f inOut cubic, concentric with the badge ring the end card opens on.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C } from './theme';

const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
export type Fx = 'none' | 'whipL' | 'whipR' | 'focus' | 'iris';
export const FOCUS_OVERLAP = 14;
export const IRIS = { pulse: 30, grow: 45, cx: 540, cy: 300, r0: 75, r1: 2100 };
export const WHIP = 8; // swing length, frames (card E: 8f)
const W = 1080; // panels sit side by side, so the swing never shows a gap
// streak strength over the swing: peaks mid-swing where the speed is highest
const whipBlur = (k: number) => (k < 0 || k >= WHIP ? 0 : Math.sin(((k + 0.5) / WHIP) * Math.PI));
const WHIP_EASE = Easing.bezier(0.6, 0, 0.4, 1);

// horizontal-only blur filters (motion streak), picked by swing speed
export const BlurDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }}>
    <defs>
      {[12, 28, 48, 70].map((s) => (
        <filter key={s} id={`hb${s}`} x="-30%" y="0" width="160%" height="100%">
          <feGaussianBlur stdDeviation={`${s} 0`} />
        </filter>
      ))}
    </defs>
  </svg>
);
const streak = (v: number) => (v < 0.1 ? '' : `url(#hb${v < 0.35 ? 12 : v < 0.6 ? 28 : v < 0.85 ? 48 : 70})`);

/** Transform/filter for a whole segment; f = segment-local frame, dur = segment length (seam at dur). */
export const fxStyle = (f: number, dur: number, inFx: Fx, outFx: Fx): React.CSSProperties => {
  let x = 0, s = 0, gauss = 0, opacity = 1;
  // whip: both shots travel as adjacent panels over the 8 frames after the seam (outgoing is extended by WHIP)
  if (inFx === 'whipL' || inFx === 'whipR') {
    const d = inFx === 'whipL' ? -1 : 1;
    const u = interpolate(f, [0, WHIP], [0, 1], { ...cl, easing: WHIP_EASE });
    x += d * W * u - d * W;
    s = Math.max(s, whipBlur(f));
  }
  if (outFx === 'whipL' || outFx === 'whipR') {
    const d = outFx === 'whipL' ? -1 : 1;
    const u = interpolate(f, [dur, dur + WHIP], [0, 1], { ...cl, easing: WHIP_EASE });
    x += d * W * u;
    s = Math.max(s, whipBlur(f - dur));
  }
  if (inFx === 'focus') {
    const t = interpolate(f, [2, FOCUS_OVERLAP], [0, 1], { ...cl, easing: Easing.bezier(0.3, 0, 0.2, 1) });
    opacity = interpolate(f, [2, FOCUS_OVERLAP - 2], [0, 1], cl);
    gauss = (1 - t) * 8;
    x += (1 - t) * 50;
  }
  if (outFx === 'focus') {
    const t = interpolate(f, [dur, dur + FOCUS_OVERLAP], [0, 1], { ...cl, easing: Easing.bezier(0.45, 0, 0.3, 1) });
    gauss = Math.max(gauss, t * 8);
    x -= t * 60;
  }
  const filter = [streak(s), gauss > 0.2 ? `blur(${gauss.toFixed(1)}px)` : ''].filter(Boolean).join(' ');
  return { transform: x ? `translateX(${x.toFixed(1)}px)` : undefined, filter: filter || undefined, opacity };
};

/** clip-path for the segment entering with the iris (local frame f from the seam). */
export const irisClip = (f: number) => {
  if (f >= IRIS.grow) return undefined;
  const r = interpolate(f, [0, IRIS.grow], [IRIS.r0, IRIS.r1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return `circle(${r.toFixed(1)}px at ${IRIS.cx}px ${IRIS.cy}px)`;
};

/** Round KiotViet badge on the outgoing shot: pops in, pulses for IRIS.pulse frames before the seam. */
export const IrisAnchor: React.FC = () => {
  const f = useCurrentFrame();
  const pop = f < 3 ? 0.55 : f < 6 ? 1.12 : 1; // hard steps, like the step-wipe badge
  const wave = Math.max(0, Math.sin((f / 10) * Math.PI)) * (f > 6 ? 1 : 0);
  return (
    <div
      style={{
        position: 'absolute', left: IRIS.cx - 70, top: IRIS.cy - 70, width: 140, height: 140, borderRadius: '50%', background: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop * (1 + 0.06 * wave)})`,
        boxShadow: `0 0 0 ${6 + 10 * wave}px rgba(0,178,255,0.45), 0 12px 40px rgba(0,0,0,0.3)`,
      }}
    >
      <Img src={staticFile('img/logo-mark.png')} style={{ height: 74 }} />
    </div>
  );
};

/** Ring on the incoming end card, concentric with the iris; widens and fades as the logo lands. */
export const IrisRing: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12, 34], [1, 1, 0], cl);
  if (o <= 0) return null;
  const r = interpolate(f, [0, 34], [70, 190], { ...cl, easing: Easing.out(Easing.cubic) });
  const disc = interpolate(f, [0, 12, 22], [1, 1, 0], cl); // badge carries over until the end-card logo lands
  return (
    <>
      <div style={{ position: 'absolute', left: IRIS.cx - r, top: IRIS.cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `8px solid ${C.sky}`, opacity: o }} />
      {disc > 0 ? (
        <div style={{ position: 'absolute', left: IRIS.cx - 70, top: IRIS.cy - 70, width: 140, height: 140, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: disc, boxShadow: '0 12px 40px rgba(0,0,0,0.18)' }}>
          <Img src={staticFile('img/logo-mark.png')} style={{ height: 74 }} />
        </div>
      ) : null}
    </>
  );
};

// ---------- color-block-step-wipe A ----------
const stepVal = (frame: number, steps: Array<[number, number]>) => {
  let v = steps[0][1];
  for (const [fr, val] of steps) if (frame >= fr) v = val;
  return v;
};
/** Local frame 0 = STEP_A.lead frames before the seam; full cover from the seam; cut away at STEP_A.end. */
export const STEP_A = { lead: 18, end: 34, steps: [0, 6, 12, 18], badge: [21, 25, 29] };
export const BlockWipeA: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= STEP_A.end) return null;
  const w = stepVal(f, [[0, 300], [6, 760], [12, 1080], [18, 1080]]);
  const h = stepVal(f, [[0, 110], [6, 110], [12, 760], [18, 1920]]);
  const s = stepVal(f, [[0, 0], [21, 0.55], [25, 1.12], [29, 1]]);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: w, height: h, background: C.blue, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {s > 0 ? (
          <div style={{ width: 230, height: 230, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 10px 40px rgba(0,0,0,0.25)' }}>
            <Img src={staticFile('img/logo-mark.png')} style={{ height: 120 }} />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
