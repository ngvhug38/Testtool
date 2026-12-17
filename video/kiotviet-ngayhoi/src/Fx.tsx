// video-shotcraft cards adapted to 1080×1920 + the KiotViet tokens (theme.ts). Each block names its card, the exact
// demo TSX it was ported from, what was kept verbatim (the tuned "命门" parameters) and what was adapted.
import React, { useId } from 'react';
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from './theme';

const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

// ───────────────────────── tension-camera-moves · slow-push-in (C) ─────────────────────────
// demos/camera/tension-camera-moves/SlowPushIn.tsx — kept: scale 1.00→1.14 with Easing.in(quad) over the whole
// shot (the acceleration IS the move; >1.2 turns into a plain zoom), vignette 0→0.5 on the same curve.
// Adapted: the shot ends in the colour-block step wipe instead of a hard cut to a bright panel.
export const SlowPushIn: React.FC<{ children: React.ReactNode; dur: number }> = ({ children, dur }) => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [0, dur], [1.0, 1.14], { ...cl, easing: Easing.in(Easing.quad) });
  const vignette = interpolate(f, [0, dur], [0, 0.5], { ...cl, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '50% 45%' }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ opacity: vignette, background: 'radial-gradient(ellipse 62% 55% at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.95) 100%)' }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── title-demote-to-label (A) ─────────────────────────
// demos/typography/title-demote-to-label/TitleDemoteToLabel.tsx — kept: blur+fade reveal over 12f with out(cubic),
// a held beat, then ONE continuous demote (scale →0.3-ish, centre → top-left) with inOut(cubic) over 20f,
// transform-origin left. Adapted: two-line chapter title (number + name) in Be Vietnam Pro; a navy scrim behind the
// big title (it sits on footage, not on a blank page) that clears as the title demotes; the label settles into a
// white pill so it stays readable on any shot. Final effective size: title 100×0.36 = 36px (≥32px, Q11).
export const ChapterLabel: React.FC<{ n: string; title: string; reveal?: number; demote?: number; cy?: number }> = ({ n, title, reveal = 0, demote = 32, cy = 900 }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const out = interpolate(f, [D - 8, D], [1, 0], cl);
  const rev = interpolate(f, [reveal, reveal + 12], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const dem = interpolate(f, [demote, demote + 20], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  if (f < reveal) return null;
  const scale = interpolate(dem, [0, 1], [1, 0.36]);
  // big block is ~ 760×250; centre it at (540, 900), land its top-left at (64, 214)
  const BW = Math.max(title.length * 58, 300) + 88, BH = 250;
  const x = interpolate(dem, [0, 1], [540 - BW / 2, 64]);
  const y = interpolate(dem, [0, 1], [cy - BH / 2, 214]);
  const pill = interpolate(dem, [0.55, 1], [0, 1], cl);
  const txt = interpolateColors(pill, [0, 1], ['#FFFFFF', C.navy]);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: C.navyDeep, opacity: 0.55 * rev * (1 - dem) }} />
      <div
        style={{
          position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: 'left top',
          opacity: rev * out, filter: rev < 1 ? `blur(${(1 - rev) * 12}px)` : undefined,
          padding: '22px 44px 28px', borderRadius: 64, background: `rgba(255,255,255,${0.95 * pill})`,
          boxShadow: pill > 0 ? `0 18px 48px rgba(12,45,94,${0.22 * pill})` : undefined, whiteSpace: 'nowrap',
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1, color: C.sky, letterSpacing: 4 }}>{n}</div>
        <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1.1, color: txt, letterSpacing: -1.5, marginTop: 8, textShadow: pill < 0.5 ? '0 6px 24px rgba(0,0,0,0.35)' : undefined }}>
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── spotlight-sweep-moves · slide-spotlight-pan ─────────────────────────
// demos/effects/spotlight-sweep-moves/SlideSpotlightPan.tsx — kept: panel slides and the light head travels along
// the panel's TOP EDGE strictly linear (zero easing is the card's 命门), 4-layer edge glow (blur30 / blur10 /
// hot core / bright line) anchored to the edge, under-glow bleeding into the panel, darkness mask that follows the head.
// Adapted: the panel is the speakers poster (1333×1000 in a 1080-wide frame), the glow is brand sky/blue instead
// of purple, the vertical-edge prelude is dropped (the poster enters already under the head), mask is softer so
// the poster stays legible (it is information, not decoration).
export const SpotlightPoster: React.FC<{ src: string; top: number; w: number; h: number; dur: number }> = ({ src, top, w, h, dur }) => {
  const f = useCurrentFrame();
  const slide = interpolate(f, [0, dur], [40, 1080 - w - 40]); // linear
  const head = interpolate(f, [0, dur], [-120, w + 120]); // linear
  const hx = slide + head;
  const grad = (c: string) => `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${c} 42%, ${c} 58%, rgba(0,0,0,0) 100%)`;
  return (
    <AbsoluteFill style={{ background: '#050B18', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top, transform: `translateX(${slide}px)`, width: w, height: h, borderRadius: 36, overflow: 'hidden' }}>
        <Img src={staticFile(src)} style={{ width: w, height: h, display: 'block' }} />
        <div
          style={{
            position: 'absolute', left: head - 620, top: -30, width: 1240, height: 380, filter: 'blur(6px)',
            background: 'radial-gradient(ellipse 620px 190px at 50% 0%, rgba(0,178,255,0.42), rgba(0,111,255,0.14) 55%, rgba(0,0,0,0) 78%)',
          }}
        />
        <div
          style={{
            position: 'absolute', inset: -60,
            background: `radial-gradient(ellipse 900px 1150px at ${head + 60}px 360px, rgba(0,0,0,0) 34%, rgba(0,0,0,0.42) 66%, rgba(5,11,24,0.9) 100%)`,
          }}
        />
      </div>
      <div>
        <div style={{ position: 'absolute', left: hx - 640, top: top - 56, width: 1280, height: 112, background: grad('rgba(0,111,255,0.55)'), filter: 'blur(30px)' }} />
        <div style={{ position: 'absolute', left: hx - 470, top: top - 17, width: 940, height: 34, background: grad('rgba(0,178,255,0.9)'), filter: 'blur(10px)' }} />
        <div style={{ position: 'absolute', left: hx - 330, top: top - 8, width: 660, height: 16, background: grad('rgba(124,220,255,0.85)'), filter: 'blur(5px)' }} />
        <div style={{ position: 'absolute', left: hx - 300, top: top - 3, width: 600, height: 6, background: grad('#E8F7FF'), filter: 'blur(1.5px)' }} />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── fui-hud-moves · reticle-lock-on ─────────────────────────
// demos/effects/fui-hud-moves/ReticleLockOn.tsx — kept: four L corners fly in from off-screen bottom-right as a 2.2×
// frame (10f, out(cubic)), then shrink with overshoot 2.2 → 1.06 → 0.94 → 1 (inOut(cubic)) and bite at LOCK;
// target flashes white 0→0.55→0.28; label pops with back(1.8) 10f after; motion keeps going (no freeze).
// Adapted: timing shifted so the bite lands exactly on beat 20 (shot-local 58f); corners in brand blue with a soft
// sky glow (on a white poster ink-black corners read as crop marks); label is a brand pill.
export const ReticleLock: React.FC<{ cx: number; cy: number; w: number; h: number; flyIn: number; lock: number; label: string }> = ({ cx, cy, w, h, flyIn, lock, label }) => {
  const f = useCurrentFrame();
  const flyEnd = flyIn + 10;
  const flyT = interpolate(f, [flyIn, flyEnd], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const shrink = interpolate(f, [flyEnd, lock - 8, lock - 3, lock], [2.2, 1.06, 0.94, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const PAD = 14, ARM = 36, TH = 8;
  const hw = (w / 2 + PAD) * shrink, hh = (h / 2 + PAD) * shrink;
  const glow = interpolate(f, [lock, lock + 3, lock + 10], [0, 0.55, 0.28], cl);
  const labelT = interpolate(f, [lock + 2, lock + 12], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.8)) });
  if (f < flyIn) return null;
  const dx = (1 - flyT) * 700, dy = (1 - flyT) * 1100;
  const corners = [
    { x: cx - hw, y: cy - hh, sx: 1, sy: 1 },
    { x: cx + hw, y: cy - hh, sx: -1, sy: 1 },
    { x: cx - hw, y: cy + hh, sx: 1, sy: -1 },
    { x: cx + hw, y: cy + hh, sx: -1, sy: -1 },
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily: FONT }}>
      {f >= lock ? <div style={{ position: 'absolute', left: cx - w / 2 - 6, top: cy - h / 2 - 6, width: w + 12, height: h + 12, borderRadius: 12, background: '#fff', opacity: glow }} /> : null}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${dx}px, ${dy}px)` }}>
        {corners.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: c.x, top: c.y, transform: `scale(${c.sx}, ${c.sy})`, transformOrigin: '0 0', filter: 'drop-shadow(0 0 8px rgba(0,178,255,0.7))' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: ARM, height: TH, background: C.blue, borderRadius: 2 }} />
            <div style={{ position: 'absolute', left: 0, top: 0, width: TH, height: ARM, background: C.blue, borderRadius: 2 }} />
          </div>
        ))}
        {f >= lock + 2 ? (
          <div
            style={{
              position: 'absolute', right: 1080 - (cx - hw - 18), top: cy - 32, transform: `scale(${labelT})`, transformOrigin: '100% 50%',
              opacity: Math.min(1, labelT * 1.5), background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`, color: '#fff', fontSize: 40, fontWeight: 900,
              padding: '10px 26px 14px', borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,111,255,0.45)',
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── transition-hidden-cut · light-leak-burn (C) ─────────────────────────
// demos/transition/transition-hidden-cut/LightLeakBurn.tsx — kept: rise 27f with in(quad), peak = the hidden cut,
// fall 43f with out(cubic); sweep along the diagonal with bezier(0.4,0,0.3,1); 3 amber blobs Ø1500/1950/2400,
// blur 90, screen blend, alphas 0.95/0.8/0.55, hot core with opacity = intensity²; 8 % warm wash; page
// contrast −45 % / brightness +35 % at the peak. Used ONCE in the film (Q4). Adapted: diagonal re-aimed for a
// portrait frame (top-right → bottom-left of 1080×1920). The page filter is exported for the caller to apply.
export const LEAK = { rise: 27, fall: 43 };
export const leakIntensity = (fromPeak: number) =>
  fromPeak <= 0
    ? interpolate(fromPeak, [-LEAK.rise, 0], [0, 1], { ...cl, easing: Easing.in(Easing.quad) })
    : interpolate(fromPeak, [0, LEAK.fall], [1, 0], { ...cl, easing: Easing.out(Easing.cubic) });
export const leakPageFilter = (fromPeak: number) => {
  const i = leakIntensity(fromPeak);
  return i > 0.001 ? `contrast(${1 - i * 0.45}) brightness(${1 + i * 0.35})` : undefined;
};
/** local frame 0 = LEAK.rise frames before the peak */
export const LightLeak: React.FC = () => {
  const f = useCurrentFrame() - LEAK.rise;
  const intensity = leakIntensity(f);
  if (intensity <= 0.001) return null;
  const sweep = interpolate(f, [-LEAK.rise, LEAK.fall], [0, 1], { ...cl, easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const cx = interpolate(sweep, [0, 1], [1500, -500]);
  const cy = interpolate(sweep, [0, 1], [-600, 2500]);
  const blobs = [0, 1, 2].map((i) => {
    const j1 = (Math.sin(i * 127.3) * 43758) % 1;
    const j2 = (Math.sin(i * 311.7) * 27183) % 1;
    return { dx: i * 260 - 260 + j1 * 90, dy: i * 200 - 200 + j2 * 70, d: 1500 + i * 450, color: ['#f6c878', '#e8a44a', '#d98a2b'][i], alpha: [0.95, 0.8, 0.55][i] };
  });
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: '#e8a44a', opacity: intensity * 0.08, mixBlendMode: 'screen' }} />
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute', left: cx + b.dx - b.d / 2, top: cy + b.dy - b.d / 2, width: b.d, height: b.d, borderRadius: '50%',
            background: `radial-gradient(circle, ${b.color} 0%, ${b.color}cc 30%, transparent 68%)`, filter: 'blur(90px)', mixBlendMode: 'screen', opacity: b.alpha * intensity,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute', left: cx - 550, top: cy - 550, width: 1100, height: 1100, borderRadius: '50%',
          background: 'radial-gradient(circle, #fff3dd 0%, #f6c878aa 45%, transparent 70%)', filter: 'blur(80px)', mixBlendMode: 'screen', opacity: intensity * intensity,
        }}
      />
    </AbsoluteFill>
  );
};

// ───────────────────────── beat-cut-moves · beat-cut-accelerando (A) ─────────────────────────
// demos/rhythm/beat-cut-moves/BeatCutAccelerando.tsx — kept: true hard cuts, intervals shrinking (demo
// 49→16→12→8→6→4f; ours locked to the beat grid: 44→29→15→7→7f), a 1-frame +5 % brightness jump and a 6 % white
// veil on every cut frame (the "shutter"), and the last cut landing on the hero frame that then pushes 1→1.06
// (that push lives in the payoff shot). Adapted: views are different shots, not zoom levels of one page.
export const CutShutter: React.FC = () => {
  const f = useCurrentFrame();
  if (f !== 0) return null;
  return <AbsoluteFill style={{ background: '#fff', opacity: 0.06 }} />;
};

// ───────────────────────── speed-ramp-freeze · freeze-annotate ─────────────────────────
// demos/rhythm/speed-ramp-freeze/FreezeAnnotateReal.tsx — kept: motion → full stop (slope 0) → hand-drawn marker
// ellipse 8f + arrow 6f with feTurbulence(0.02, 2 octaves, seed 7) + displacement 7, per-instance filter id (useId
// sanitised), annotation fades over 8f. Adapted (v2, after the retention review: a dead-still frame before the CTA
// read as the film running out of energy): the photo keeps a slow linear push 1→1.08 under the annotation instead
// of freezing, so this is the card's annotation layer on a moving shot. Marker in brand orange; the caption is the
// bridge line into the CTA with the thank-you as a subline. Hands over to the iris.
export const FreezeAnnotate: React.FC<{ src: string; ex: number; ey: number; rx: number; ry: number; text: string; sub?: string; fadeAt: number }> = ({ src, ex, ey, rx, ry, text, sub, fadeAt }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const rough = `rough-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const push = interpolate(f, [0, D], [1, 1.08], cl);
  const draw = interpolate(f, [8, 16], [0, 1], cl);
  const arrow = interpolate(f, [16, 22], [0, 1], cl);
  const txt = interpolate(f, [16, 30], [0, 1], { ...cl, easing: Easing.bezier(0.34, 1.45, 0.5, 1) });
  const subT = interpolate(f, [26, 38], [0, 1], cl);
  const fade = interpolate(f, [fadeAt, fadeAt + 8], [1, 0], cl);
  const Cc = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  // arrow from the caption (below) up to the ellipse
  const ax0 = ex + 40, ay0 = 1130, ax1 = ex + rx * 0.35, ay1 = ey + ry + 18;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${ex}px ${ey}px` }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: fade }}>
        <defs>
          <filter id={rough}>
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
          </filter>
        </defs>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="none" stroke={C.orange} strokeWidth={10} strokeLinecap="round" strokeDasharray={Cc} strokeDashoffset={Cc * (1 - draw)} transform={`rotate(-6 ${ex} ${ey})`} filter={`url(#${rough})`} />
        <path d={`M ${ax0} ${ay0} Q ${ax0 + 70} ${(ay0 + ay1) / 2} ${ax1} ${ay1}`} fill="none" stroke={C.orange} strokeWidth={10} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - arrow)} filter={`url(#${rough})`} />
      </svg>
      <div style={{ position: 'absolute', left: 64, right: 124, top: 1150, display: 'flex', justifyContent: 'center', opacity: Math.min(1, txt * 1.5) * fade }}>
        <div
          style={{
            textAlign: 'center', whiteSpace: 'pre-line', padding: '18px 36px 24px', borderRadius: 32, background: 'rgba(10,26,51,0.86)', color: '#fff',
            fontSize: 60, lineHeight: 1.22, fontWeight: 900, boxShadow: '0 18px 48px rgba(12,45,94,0.30)', transform: `scale(${0.8 + 0.2 * txt})`,
          }}
        >
          {text}
          {sub ? <div style={{ marginTop: 10, fontSize: 40, fontWeight: 700, whiteSpace: 'nowrap', color: 'rgba(255,255,255,0.85)', opacity: subT }}>{sub}</div> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** a still photo with a gentle linear drift so it never reads as a frozen video frame */
export const Still: React.FC<{ src: string; zoomTo?: number; origin?: string }> = ({ src, zoomTo = 1.04, origin = '50% 50%' }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const s = interpolate(f, [0, D], [1, zoomTo], cl);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: origin }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
