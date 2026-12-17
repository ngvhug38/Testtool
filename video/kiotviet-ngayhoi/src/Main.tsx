// Ngày hội Đầu bếp Hà Nội lần 4 — KiotViet booth recap (1080×1920, 30fps). Timing lives in timeline.ts (beat grid).
// Every cut of every shot is one "piece" with an in/out seam effect (Transitions.tsx fxStyle); overlays (chapter labels,
// cards, captions) live on top, on the global timeline, so the seam effects never drag the text with them.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SHOTS, SHOT_LIST, TOTAL, FPS, beatF, local } from './timeline';
import { C, FONT, ensureFonts } from './theme';
import { SFX } from './sfx';
import { FeatureCard, Outro } from './Overlays';
import { Captions, DeviceChips } from './Overlays2';
import { BlockWipeA, BlurDefs, FOCUS_OVERLAP, Fx, IRIS, IrisAnchor, IrisRing, STEP_A, WHIP, fxStyle, irisClip } from './Transitions';
import { ChapterLabel, CutShutter, FreezeAnnotate, LEAK, LightLeak, ReticleLock, SlowPushIn, SpotlightPoster, Still, leakPageFilter } from './Fx';

ensureFonts();
const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const BACK = Easing.bezier(0.34, 1.45, 0.5, 1);
const prog = (f: number, a: number, d: number, e = OUT) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: e });

// ---------- pieces ----------
type Piece = { key: string; i: number; src: string; still?: boolean; srcFrom: number; from: number; dur: number; inFx: Fx; outFx: Fx };
const SEAM_IN: Record<string, Fx> = { 'setup:0': 'whipL', 'visit:1': 'focus', 'visit:5': 'focus', 'cta:0': 'iris' };
const SEAM_OUT: Record<string, Fx> = { 'sponsor:0': 'whipL', 'visit:0': 'focus', 'visit:4': 'focus', 'thanks:0': 'iris' };
const EXTRA: Record<Fx, number> = { none: 0, whipL: WHIP, whipR: WHIP, focus: FOCUS_OVERLAP, iris: IRIS.grow };
const PIECES: Piece[] = SHOT_LIST.flatMap((s) =>
  SHOTS[s.key].cutsF.map((c, i) => ({
    key: s.key, i, src: c.src, still: c.still, srcFrom: Math.round((c.from ?? 0) * FPS), from: SHOTS[s.key].from + c.f, dur: c.d,
    inFx: SEAM_IN[`${s.key}:${i}`] ?? 'none', outFx: SEAM_OUT[`${s.key}:${i}`] ?? 'none',
  })),
);
// field sound: up front while the music is still quiet, a low bed after
const fieldVol = (key: string) => (key === 'hook' ? 0.55 : 0.12);

const Clip: React.FC<{ p: Piece; zoomTo?: number; music: boolean }> = ({ p, zoomTo = 1.05, music }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const s = interpolate(f, [0, D], [1, zoomTo]);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: '50% 45%' }}>
      <OffthreadVideo src={staticFile(p.src)} startFrom={p.srcFrom} volume={music ? fieldVol(p.key) : Math.min(1, fieldVol(p.key) * 2)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </AbsoluteFill>
  );
};

// sponsor wall: 1080-wide poster at y 330 on its own blurred copy; the KiotViet logo sits at (824, 601)
const SPONSOR = { top: 330, logo: { cx: 824, cy: 601, w: 64, h: 76 } };
const SponsorWall: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const s = interpolate(f, [0, D], [1, 1.035]); // drift toward the logo: the logo itself stays put (origin = logo)
  const { cx, cy } = SPONSOR.logo;
  return (
    <AbsoluteFill style={{ background: C.navyDeep, overflow: 'hidden' }}>
      <Img src={staticFile('img/poster-sponsors.jpg')} style={{ position: 'absolute', inset: -80, width: 1240, height: 2080, objectFit: 'cover', filter: 'blur(40px) brightness(0.55)' }} />
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${cx}px ${cy}px` }}>
        <Img src={staticFile('img/poster-sponsors.jpg')} style={{ position: 'absolute', left: 0, top: SPONSOR.top, width: 1080, height: 1080, boxShadow: '0 30px 80px rgba(0,0,0,0.5)' }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PROGRAM = { top: 330, w: 1147, h: 860 };
const PieceBody: React.FC<{ p: Piece; music: boolean }> = ({ p, music }) => {
  const f = useCurrentFrame();
  switch (p.key) {
    case 'hook':
      return (
        <SlowPushIn dur={p.dur}>
          <Clip p={p} zoomTo={1} music={music} />
        </SlowPushIn>
      );
    case 'program':
      return <SpotlightPoster src={p.src} top={PROGRAM.top} w={PROGRAM.w} h={PROGRAM.h} dur={p.dur} />;
    case 'sponsor':
      return (
        <>
          <SponsorWall />
          <ReticleLock {...SPONSOR.logo} flyIn={local('sponsor', 20) - 32} lock={local('sponsor', 20)} label="Nhà tài trợ đồng hành" />
        </>
      );
    case 'rush':
      // beat-cut-accelerando: 1-frame +5 % brightness and a 6 % white veil on every cut
      return (
        <AbsoluteFill style={{ filter: f === 0 ? 'brightness(1.05)' : undefined }}>
          {p.still ? <Still src={p.src} zoomTo={1.03} /> : <Clip p={p} music={music} />}
          <CutShutter />
        </AbsoluteFill>
      );
    case 'thanks':
      return <FreezeAnnotate src={p.src} ex={601} ey={809} rx={200} ry={160} text={'Cảm ơn các bếp trưởng\nđã ghé KiotViet!'} fadeAt={p.dur - IRIS.pulse - 8} />;
    case 'cta':
      return (
        <>
          <AbsoluteFill style={{ filter: 'blur(16px)' }}>
            <Still src={p.src} zoomTo={1.06} />
          </AbsoluteFill>
          <Outro start={6} veilFrom0 />
          <IrisRing />
        </>
      );
    default:
      return p.still ? <Still src={p.src} /> : <Clip p={p} music={music} />;
  }
};

const PieceWrap: React.FC<{ p: Piece; music: boolean }> = ({ p, music }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...fxStyle(f, p.dur, p.inFx, p.outFx), clipPath: p.inFx === 'iris' ? irisClip(f) : undefined, overflow: 'hidden', background: '#000' }}>
      <PieceBody p={p} music={music} />
    </AbsoluteFill>
  );
};

// ---------- overlays ----------
const HookText: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const a = prog(f, 4, 14);
  const b = prog(f, beatF(2), 14, BACK);
  const c = prog(f, beatF(4), 16);
  const shake = f >= beatF(2) && f < beatF(2) + 8 ? Math.sin((f - beatF(2)) * 2.6) * (8 - (f - beatF(2))) * 1.6 : 0;
  const bob = f > beatF(4) + 16 ? Math.sin((f - beatF(4) - 16) * 0.35) * 8 : 0;
  const outT = prog(f, D - 24, 8, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - outT }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,26,51,0.85) 0%, rgba(10,26,51,0.62) 34%, rgba(10,26,51,0.0) 56%)' }} />
      <div style={{ position: 'absolute', left: 64, right: 124, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: '#fff', opacity: a, transform: `translateY(${(1 - a) * 24}px)`, textShadow: '0 4px 18px rgba(0,0,0,0.4)' }}>Chủ quán ơi,</div>
        <div
          style={{
            display: 'inline-block', whiteSpace: 'nowrap', fontSize: 92, lineHeight: 1.08, fontWeight: 900, color: '#fff', letterSpacing: -1.5, background: C.orange,
            borderRadius: 22, padding: '4px 26px 10px', marginTop: 18, boxShadow: '0 14px 36px rgba(255,138,0,0.45)',
            opacity: Math.min(1, b * 1.6), transform: `translateX(${shake}px) scale(${0.7 + 0.3 * b}) rotate(${(1 - b) * -4}deg)`, transformOrigin: 'left center',
          }}
        >
          Đừng mở quán mới
        </div>
        <div style={{ marginTop: 22, fontSize: 60, lineHeight: 1.2, fontWeight: 900, color: '#fff', opacity: c, transform: `translateY(${(1 - c) * 24 + bob}px)`, textShadow: '0 4px 18px rgba(0,0,0,0.45)' }}>
          khi chưa xem các bếp trưởng
          <br />
          thử gì ở đây ↓
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ProgramInfo: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const t = prog(f, 0, 16);
  const d = prog(f, 6, 14);
  const chip = prog(f, 12, 14, BACK);
  const outT = prog(f, D - 8, 8, Easing.in(Easing.cubic));
  return (
    <div style={{ position: 'absolute', left: 64, right: 40, top: PROGRAM.top + PROGRAM.h + 26, fontFamily: FONT, opacity: 1 - outT }}>
      <div style={{ fontSize: 58, lineHeight: 1.12, fontWeight: 900, color: "#fff", whiteSpace: "nowrap", opacity: t, transform: `translateY(${(1 - t) * 20}px)` }}>
        Ngày hội Đầu bếp Hà Nội <span style={{ color: C.sky }}>lần 4</span>
      </div>
      <div style={{ marginTop: 10, fontSize: 48, fontWeight: 700, color: 'rgba(255,255,255,0.9)', opacity: d, transform: `translateY(${(1 - d) * 16}px)` }}>17/12/2026 · CTM Palace, Hà Nội</div>
      <div
        style={{
          display: 'inline-block', marginTop: 16, padding: '8px 22px 12px', borderRadius: 999, background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`, color: '#fff',
          fontSize: 40, fontWeight: 800, opacity: Math.min(1, chip * 1.5), transform: `scale(${0.8 + 0.2 * chip})`, transformOrigin: 'left center',
        }}
      >
        Công nghệ quản lý bếp – nhà hàng
      </div>
    </div>
  );
};

const RushCaption: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const t = prog(f, 0, 8, BACK);
  const o = 1 - prog(f, D - 4, 4);
  return (
    <div style={{ position: 'absolute', left: 64, right: 124, top: 1270, display: 'flex', justifyContent: 'center', fontFamily: FONT, opacity: o }}>
      <div style={{ padding: '14px 30px 18px', borderRadius: 24, background: C.orange, color: '#fff', fontSize: 60, fontWeight: 900, transform: `scale(${0.8 + 0.2 * t})`, opacity: Math.min(1, t * 1.5), boxShadow: '0 14px 36px rgba(255,138,0,0.4)' }}>
        Gian hàng luôn kín khách
      </div>
    </div>
  );
};

const g = (beat: number) => beatF(beat);
const visitCaptions = SHOTS.visit.cutsF.map((c, i) => ({ text: c.caption ?? '', from: c.f + (i === 0 ? 40 : 6), to: c.f + c.d - 2 }));

// ---------- main ----------
export const Main: React.FC<{ sfx?: boolean; music?: boolean }> = ({ sfx = true, music = true }) => {
  const f = useCurrentFrame();
  const leakF = leakPageFilter(f - g(32));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <BlurDefs />
      <AbsoluteFill style={{ filter: leakF }}>
        {PIECES.map((p) => (
          <Sequence key={`${p.key}:${p.i}`} from={p.from} durationInFrames={p.dur + EXTRA[p.outFx]} name={`${p.key}:${p.i} ${p.src}`}>
            <PieceWrap p={p} music={music} />
          </Sequence>
        ))}
        {/* overlays that belong to the picture (so the light leak burns over them too) */}
        <Sequence from={0} durationInFrames={g(8)} name="hook-text">
          <HookText />
        </Sequence>
        <Sequence from={g(8) + 48} durationInFrames={g(16) - g(8) - 48} name="program-info">
          <ProgramInfo />
        </Sequence>
        <Sequence from={g(24) + 36} durationInFrames={g(32) - g(24) - 38} name="setup-card">
          <FeatureCard n={2} title="Từ sáng sớm, quầy đã sẵn sàng" top={318} delay={0}>
            <DeviceChips
              items={[
                { label: 'Máy POS D68', at: g(27) - g(24) - 36 },
                { label: 'Máy in hoá đơn KV804', at: g(28) - g(24) - 36 },
                { label: 'Màn hình QR & VietQR', at: g(29) - g(24) - 36 },
                { label: 'Két tiền', at: g(30) - g(24) - 36 },
              ]}
            />
          </FeatureCard>
        </Sequence>
        <Sequence from={SHOTS.visit.from} durationInFrames={SHOTS.visit.dur} name="visit-captions">
          <Captions items={visitCaptions} />
        </Sequence>
        <Sequence from={SHOTS.rush.from + 4} durationInFrames={SHOTS.rush.dur - 4} name="rush-caption">
          <RushCaption />
        </Sequence>
        <Sequence from={g(8)} durationInFrames={g(24) + WHIP - g(8)} name="ch01">
          <ChapterLabel n="01" title="Chương trình" reveal={STEP_A.end - STEP_A.lead - 2} demote={42} />
        </Sequence>
        <Sequence from={g(24)} durationInFrames={g(32) - g(24)} name="ch02">
          <ChapterLabel n="02" title="Chuẩn bị" reveal={WHIP} demote={WHIP + 14} />
        </Sequence>
        <Sequence from={g(32)} durationInFrames={g(64) - g(32)} name="ch03">
          <ChapterLabel n="03" title="Khách ghé thăm" reveal={6} demote={30} />
        </Sequence>
        <Sequence from={g(80) - IRIS.pulse} durationInFrames={IRIS.pulse} name="iris-anchor">
          <IrisAnchor />
        </Sequence>
      </AbsoluteFill>
      <Sequence from={g(32) - LEAK.rise} durationInFrames={LEAK.rise + LEAK.fall + 2} name="light-leak">
        <LightLeak />
      </Sequence>
      <Sequence from={g(8) - STEP_A.lead} durationInFrames={STEP_A.end} name="step-wipe">
        <BlockWipeA />
      </Sequence>
      {music ? (
        <Audio
          src={staticFile('audio/bgm.mp3')}
          volume={(x) => interpolate(x, [0, 6, TOTAL - 45, TOTAL - 1], [0, 0.34, 0.34, 0], cl)}
        />
      ) : null}
      {sfx
        ? SFX.map((x, i) => (
            <Sequence key={i} from={x.from} durationInFrames={x.dur} name={`sfx:${x.note}`}>
              <Audio src={staticFile(`audio/sfx/${x.src}`)} volume={x.volume} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
