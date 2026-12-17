// Ngày hội Đầu bếp Hà Nội lần 4 — KiotViet booth recap (1080×1920, 30fps). Timing lives in timeline.ts (beat grid).
// Every cut of every shot is one "piece" with an in/out seam effect (Transitions.tsx fxStyle); overlays (chapter labels,
// cards, captions) live on top, on the global timeline, so the seam effects never drag the text with them.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SHOTS, SHOT_LIST, TOTAL, FPS, beatF, local, boothIn, SWALLOW, MUSIC_IN } from './timeline';
import { C, FONT, ensureFonts } from './theme';
import { SFX, STORY_SFX } from './sfx';
import { FeatureCard, Outro } from './Overlays';
import { Captions, DeviceChips } from './Overlays2';
import { BlockWipeA, BlurDefs, FOCUS_OVERLAP, Fx, IRIS, IrisAnchor, IrisRing, STEP_A, WHIP, fxStyle, irisClip } from './Transitions';
import { ChapterLabel, CutShutter, FreezeAnnotate, LEAK, LightLeak, ReticleLock, SlowPushIn, SpotlightPoster, Still, leakPageFilter } from './Fx';

ensureFonts();
// 'story' variant (NgayHoiStory): a storytelling cold open — the climax first, frozen, then rewound — and narrator-style copy.
const Story = React.createContext(false);
const useStory = () => React.useContext(Story);
const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const BACK = Easing.bezier(0.34, 1.45, 0.5, 1);
const prog = (f: number, a: number, d: number, e = OUT) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: e });

// ---------- pieces ----------
type Piece = { key: string; i: number; src: string; still?: boolean; srcFrom: number; from: number; dur: number; inFx: Fx; outFx: Fx };
const SEAM_IN: Record<string, Fx> = { 'visit:2': 'focus', 'visit:6': 'focus', 'cta:0': 'iris' };
const SEAM_OUT: Record<string, Fx> = { 'visit:1': 'focus', 'visit:5': 'focus', 'thanks:0': 'iris' };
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

const PROGRAM = { top: 1150 };
const PieceBody: React.FC<{ p: Piece; music: boolean }> = ({ p, music }) => {
  const f = useCurrentFrame();
  const story = useStory();
  switch (p.key) {
    case 'hook':
      if (story) return <StoryHookPicture dur={p.dur} music={music} />;
      return (
        <SlowPushIn dur={p.dur}>
          <Clip p={p} zoomTo={1} music={music} />
        </SlowPushIn>
      );
    case 'program':
      return (
        <>
          <Still src={p.src} zoomTo={1.07} origin="50% 38%" />
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,26,51,0) 48%, rgba(10,26,51,0.78) 66%, rgba(10,26,51,0.9) 100%)' }} />
        </>
      );
    case 'booths':
      return <BoothWall dur={p.dur} />;
    case 'rush':
      // beat-cut-accelerando: 1-frame +5 % brightness and a 6 % white veil on every cut
      return (
        <AbsoluteFill style={{ filter: f === 0 ? 'brightness(1.05)' : undefined }}>
          {p.still ? <Still src={p.src} zoomTo={1.03} /> : <Clip p={p} music={music} />}
          <CutShutter />
        </AbsoluteFill>
      );
    case 'thanks':
      return <FreezeAnnotate src={p.src} ex={601} ey={809} rx={200} ry={160} text={'Mở quán?\nChọn KiotViet.'} sub="Cảm ơn các bếp trưởng HPC đã ghé!" fadeAt={p.dur - 6} />;
    case 'cta':
      return (
        <>
          <AbsoluteFill style={{ filter: 'blur(16px)' }}>
            <Still src={p.src} zoomTo={1.06} />
          </AbsoluteFill>
          <Outro start={6} veilFrom0 avatar="img/hung-avatar.jpg" pulses={[84, 88].map((b) => g(b) - g(80))} />
          <IrisRing />
        </>
      );
    case 'setup':
      return p.src.includes('9393') ? (
        <>
          <Still src={p.src} />
          <StandeeRing />
        </>
      ) : p.still ? <Still src={p.src} /> : <Clip p={p} music={music} />;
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

// ---------- booth wall (video-shotcraft panel-grid-moves A · grid-flash-mosaic) ----------
// 3×3 cells of 360×640 (same 9:16 as the frame): the other booths hard-cut in on half-beats (no fades: the "snap" is the
// card's crux), the centre cell — the KiotViet team — lands on beat 16, the wall breathes, then the centre swallows the
// screen (scale 3.06 > 3 so its border slides out) and hands over to the same photo full-frame in chapter 02.
export const BOOTHS = [
  { src: 'img/bo-fully.jpg', tag: 'Đặc sản Việt' },
  { src: 'img/bo-lau.jpg', tag: 'Lẩu' },
  { src: 'img/bo-kewpie.jpg', tag: 'Nước sốt' },
  { src: 'img/bo-eurobeer.jpg', tag: 'Bia thủ công' },
  null,
  { src: 'img/bo-kalite.jpg', tag: 'Thiết bị bếp' },
  { src: 'img/bo-unie.jpg', tag: 'Gia dụng' },
  { src: 'img/bo-korea.jpg', tag: 'Hàng Hàn' },
  { src: 'img/bo-merci.jpg', tag: 'Nhập khẩu' },
];
const BoothWall: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const story = useStory();
  const sw = interpolate(f, [dur - SWALLOW, dur], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const breathe = interpolate(f, [boothIn(4), dur - SWALLOW], [1, 1.025], cl);
  const capT = prog(f, 4, 10, BACK);
  const capO = 1 - prog(f, boothIn(4) - 6, 6);
  const kvT = prog(f, boothIn(4) + 4, 10, BACK);
  const kvO = 1 - prog(f, dur - SWALLOW - 6, 6);
  const beatPulse = [16, 17, 18].reduce((m, b) => Math.max(m, interpolate(f - (beatF(b) - beatF(12)), [0, 2, 10], [0, 1, 0], cl)), 0);
  return (
    <AbsoluteFill style={{ background: C.navyDeep, fontFamily: FONT, transform: `scale(${breathe})` }}>
      {BOOTHS.map((b, i) => {
        const t0 = boothIn(i);
        if (f < t0) return null; // hard-in: not mounted before its beat
        const k = f - t0;
        const x = (i % 3) * 360, y = Math.floor(i / 3) * 640;
        const center = i === 4;
        const s0 = center ? interpolate(k, [0, 4], [1.22, 1], { ...cl, easing: OUT }) : interpolate(k, [0, 3], [1.18, 1], cl);
        const s = center ? s0 * (1 + 2.06 * sw) : s0;
        const drift = interpolate(k, [0, 120], [1, 1.06], cl);
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: x, top: y, width: 360, height: 640, overflow: 'hidden', boxSizing: 'border-box',
              border: center ? `${8 * (1 - sw)}px solid ${C.sky}` : `4px solid ${C.navyDeep}`, zIndex: center ? 2 : 1,
              transform: `scale(${s})`, transformOrigin: '50% 50%',
              boxShadow: center ? `0 0 ${30 + 40 * beatPulse}px rgba(0,178,255,${0.7 * (1 - sw)})` : undefined,
              filter: k < 2 ? 'brightness(1.3)' : undefined,
            }}
          >
            <Img src={staticFile(center ? 'img/ph-9395-team.jpg' : b!.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: center ? undefined : `scale(${drift})` }} />
            {b ? (
              <div style={{ position: 'absolute', left: 16, bottom: 18, padding: '6px 16px 9px', borderRadius: 12, background: 'rgba(10,26,51,0.82)', color: '#fff', fontSize: 34, fontWeight: 800, whiteSpace: 'nowrap' }}>{b.tag}</div>
            ) : null}
          </div>
        );
      })}
      {/* what the wall is */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', zIndex: 3, opacity: capO }}>
        <div style={{ padding: '14px 30px 18px', borderRadius: 24, background: '#fff', color: C.navy, fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: 1.15, whiteSpace: 'pre-line', transform: `scale(${0.8 + 0.2 * capT})`, opacity: Math.min(1, capT * 1.5), boxShadow: '0 18px 44px rgba(0,0,0,0.45)' }}>
          {story ? 'Gian hàng nào cũng\nmang theo món ngon…' : 'Hàng loạt gian hàng\nẩm thực & thiết bị bếp…'}
        </div>
      </div>
      {/* the twist: one booth sells no dish */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1296, display: 'flex', justifyContent: 'center', zIndex: 3, opacity: kvO }}>
        <div style={{ padding: '14px 30px 18px', borderRadius: 24, background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`, color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: 1.15, whiteSpace: 'pre-line', transform: `scale(${0.75 + 0.25 * kvT})`, opacity: Math.min(1, kvT * 1.5), boxShadow: '0 18px 44px rgba(0,111,255,0.5)' }}>
          {story ? '…riêng KiotViet mang\nmột quầy thu ngân' : '…và một quầy không bán món nào:\nKiotViet mang quầy thu ngân'}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- overlays ----------
// ring on the "Thanh toán xuyên biên giới" standee in the set photo: it plants what the chefs talk about later
const StandeeRing: React.FC = () => {
  const f = useCurrentFrame();
  const t = prog(f, 4, 12, BACK);
  const beat = (x: number) => Math.max(0, 1 - Math.abs(x) / 6);
  const pulse = beat(f - (g(28) - g(27))) + beat(f - (g(29) - g(27)));
  return (
    <div
      style={{
        position: 'absolute', left: 196, top: 700, width: 420, height: 370, borderRadius: 48, border: `8px solid ${C.sky}`,
        boxShadow: `0 0 ${24 + 30 * pulse}px rgba(0,178,255,${0.5 + 0.4 * pulse}), inset 0 0 24px rgba(0,178,255,0.35)`,
        opacity: Math.min(1, t * 1.5), transform: `scale(${(0.85 + 0.15 * t) * (1 + 0.03 * pulse)})`,
      }}
    />
  );
};

// payoff of the hook: the chef laughing at the POS screen
const Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const story = useStory();
  const { durationInFrames: D } = useVideoConfig();
  const t = prog(f, 3, 12, BACK);
  const o = 1 - prog(f, D - 5, 5);
  return (
    <div style={{ position: 'absolute', left: 64, right: 124, top: 1230, display: 'flex', justifyContent: 'center', fontFamily: FONT, opacity: o }}>
      <div
        style={{
          textAlign: 'center', padding: '16px 34px 22px', borderRadius: 28, background: `linear-gradient(135deg, ${C.sky}, ${C.blue})`, color: '#fff', fontSize: 60,
          lineHeight: 1.15, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.75 + 0.25 * t})`, opacity: Math.min(1, t * 1.5), boxShadow: '0 22px 50px rgba(0,111,255,0.45)',
        }}
      >
        {story ? 'Khoảnh khắc' : 'Đây là thứ các bếp trưởng'}
        <br />
        {story ? 'ở đầu video!' : 'đã thử!'}
      </div>
    </div>
  );
};

// ---------- story cold open ----------
// 0–20f: the climax plays (thumbs-up rising) → freeze on 14.0 s (same frame as the extracted still) with a desaturated punch-in
// → "Vì sao?" → a 2-frame-per-image rewind through the day (VHS skew + scanlines + ⏪ badge) → step wipe to the hall at beat 8.
export const FREEZE = 20;
export const REWIND = { from: 104, step: 2 };
const RW = ['img/ph-1551-thumb.jpg', 'img/rw/r0.jpg', 'img/rw/r1.jpg', 'img/rw/r2.jpg', 'img/rw/r3.jpg', 'img/rw/r4.jpg', 'img/rw/r5.jpg', 'img/ph-9393-set.jpg', 'img/ph-9392-counter.jpg', 'img/rw/r6.jpg', 'img/ph-9395-team.jpg', 'img/bo-lau.jpg', 'img/ev-hall.jpg'];
const StoryHookPicture: React.FC<{ dur: number; music: boolean }> = ({ dur, music }) => {
  const f = useCurrentFrame();
  const k = Math.floor((f - REWIND.from) / REWIND.step);
  if (f >= REWIND.from) {
    const src = RW[Math.min(RW.length - 1, k)];
    const skew = ((k * 37) % 11) - 5;
    return (
      <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `translateX(${skew * 6}px) scale(1.06)`, filter: 'saturate(0.6) contrast(1.15) brightness(0.9)' }} />
        <AbsoluteFill style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 3px, transparent 3px 7px)', mixBlendMode: 'multiply' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 860 + ((k * 53) % 300), height: 26, background: 'rgba(255,255,255,0.18)', transform: `translateX(${skew * 14}px)` }} />
      </AbsoluteFill>
    );
  }
  if (f < FREEZE) {
    return (
      <AbsoluteFill>
        <OffthreadVideo src={staticFile('footage/IMG_1551.mp4')} startFrom={Math.round(13.35 * FPS)} volume={(x) => (music ? 0.5 : 0.9) * interpolate(x, [FREEZE - 5, FREEZE], [1, 0], cl)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
    );
  }
  const z = interpolate(f, [FREEZE, FREEZE + 6, REWIND.from], [1.0, 1.06, 1.1], { ...cl, easing: OUT });
  const flash = interpolate(f, [FREEZE, FREEZE + 4], [0.7, 0], cl);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img src={staticFile('img/ph-1551-thumb.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: '62% 38%', filter: 'saturate(0.55) contrast(1.08)' }} />
      <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />
    </AbsoluteFill>
  );
};

const StoryHookText: React.FC = () => {
  const f = useCurrentFrame();
  const a = prog(f, 2, 8);
  const b = prog(f, 8, 12, BACK);
  const c = prog(f, 20, 10);
  const why = prog(f, 36, 10, BACK);
  const rw = f >= REWIND.from;
  const outT = rw ? 1 : 0;
  const shake = f >= 12 && f < 20 ? Math.sin((f - 12) * 2.6) * (8 - (f - 12)) * 1.6 : 0;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <AbsoluteFill style={{ opacity: 1 - outT }}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,26,51,${0.85 * a}) 0%, rgba(10,26,51,${0.6 * a}) 36%, rgba(10,26,51,0) 58%)` }} />
        <div style={{ position: 'absolute', left: 64, right: 124, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <div style={{ fontSize: 54, whiteSpace: 'nowrap', fontWeight: 900, color: '#fff', opacity: a, transform: `translateY(${(1 - a) * 24}px)`, textShadow: '0 4px 18px rgba(0,0,0,0.4)' }}>Sắp mở quán? Xem trước đã:</div>
          <div style={{ display: 'inline-block', whiteSpace: 'nowrap', fontSize: 58, lineHeight: 1.08, fontWeight: 900, color: '#fff', letterSpacing: -1, background: C.orange, borderRadius: 22, padding: '4px 24px 10px', marginTop: 18, boxShadow: '0 14px 36px rgba(255,138,0,0.45)', opacity: Math.min(1, b * 1.6), transform: `translateX(${shake}px) scale(${0.7 + 0.3 * b}) rotate(${(1 - b) * -4}deg)`, transformOrigin: 'left center' }}>
            quầy duy nhất không bán món
          </div>
          <div style={{ marginTop: 22, fontSize: 58, lineHeight: 1.2, fontWeight: 900, color: '#fff', opacity: c, transform: `translateY(${(1 - c) * 24}px)`, textShadow: '0 4px 18px rgba(0,0,0,0.45)' }}>
            lại được bếp trưởng HPC
            <br />
            giơ ngón cái.
          </div>
          <div style={{ marginTop: 26, fontSize: 92, fontWeight: 900, color: C.sky, opacity: why, transform: `scale(${0.6 + 0.4 * why})`, transformOrigin: 'left center', textShadow: '0 6px 24px rgba(0,0,0,0.5)' }}>Vì sao?</div>
        </div>
      </AbsoluteFill>
      {rw ? (
        <div style={{ position: 'absolute', left: 64, top: 260, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 26px 14px', borderRadius: 16, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 52, fontWeight: 900, fontFamily: 'monospace, ' + FONT }}>
          <svg width="56" height="40" viewBox="0 0 28 20"><path d="M14 2 L2 10 L14 18 Z M27 2 L15 10 L27 18 Z" fill="#fff" /></svg>
          Tua lại sáng 17/12
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const HookText: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const CHIP = 6, SUB = 22;
  const a = prog(f, 0, 6);
  const b = prog(f, CHIP, 12, BACK);
  const c = prog(f, SUB, 12);
  const shake = f >= CHIP && f < CHIP + 8 ? Math.sin((f - CHIP) * 2.6) * (8 - (f - CHIP)) * 1.6 : 0;
  const bob = f > SUB + 16 ? Math.sin((f - SUB - 16) * 0.35) * 8 : 0;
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
          đừng mở quán mới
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
  const t = prog(f, 0, 10);
  const d = prog(f, 3, 10);
  const e = prog(f, 12, 10);
  const outT = prog(f, D - 8, 8, Easing.in(Easing.cubic));
  return (
    <div style={{ position: 'absolute', left: 64, right: 40, top: PROGRAM.top, fontFamily: FONT, opacity: 1 - outT }}>
      <div style={{ fontSize: 58, lineHeight: 1.12, fontWeight: 900, color: "#fff", whiteSpace: "nowrap", opacity: t, transform: `translateY(${(1 - t) * 20}px)` }}>
        Ngày hội Đầu bếp Hà Nội <span style={{ color: C.orange }}>lần 4</span>
      </div>
      <div style={{ marginTop: 10, fontSize: 48, fontWeight: 700, color: 'rgba(255,255,255,0.9)', opacity: d, transform: `translateY(${(1 - d) * 16}px)` }}>17/12/2026 · CTM Palace, Hà Nội</div>
      <div style={{ marginTop: 18, display: 'inline-block', padding: '8px 22px 12px', borderRadius: 16, background: 'rgba(0,178,255,0.22)', border: `2px solid ${C.sky}`, fontSize: 40, fontWeight: 800, color: '#fff', opacity: e, transform: `translateY(${(1 - e) * 16}px)` }}>
        Chủ đề: công nghệ quản lý bếp – nhà hàng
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
      <div style={{ padding: '14px 30px 18px', borderRadius: 24, background: C.orange, color: '#fff', fontSize: 60, lineHeight: 1.2, fontWeight: 900, textAlign: 'center', whiteSpace: 'pre-line', transform: `scale(${0.8 + 0.2 * t})`, opacity: Math.min(1, t * 1.5), boxShadow: '0 14px 36px rgba(255,138,0,0.4)' }}>
        {'Người ghé, người hỏi,\nngười thử'}
      </div>
    </div>
  );
};

const g = (beat: number) => beatF(beat);
// a caption runs until the next captioned cut (IMG_1787 spans two cuts under one line)
const vc = SHOTS.visit.cutsF;
const visitCaptions = vc
  .map((c, i) => ({ c, i }))
  .filter(({ c }) => c.caption)
  .map(({ c, i }) => {
    let j = i + 1;
    while (j < vc.length && !vc[j].caption && vc[j].src === c.src) j++;
    const end = j < vc.length ? vc[j].f : SHOTS.visit.dur;
    return { text: c.caption ?? '', from: c.f + (i === 0 ? 20 : 4), to: end - 2 };
  });
const PAYOFF = vc[vc.length - 1];

// ---------- main ----------
export const Main: React.FC<{ sfx?: boolean; music?: boolean; variant?: 'recap' | 'story' }> = ({ sfx = true, music = true, variant = 'recap' }) => {
  const f = useCurrentFrame();
  const leakF = leakPageFilter(f - g(32));
  const story = variant === 'story';
  const cues = story ? STORY_SFX : SFX;
  return (
    <Story.Provider value={story}>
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
          {story ? <StoryHookText /> : <HookText />}
        </Sequence>
        <Sequence from={g(8) + 12} durationInFrames={g(12) - g(8) - 12} name="program-info">
          <ProgramInfo />
        </Sequence>
        <Sequence from={g(20) + 26} durationInFrames={g(23) - g(20) - 28} name="team-caption">
          <Captions items={[{ text: SHOTS.setup.cutsF[0].caption ?? '', from: 0, to: 999 }]} />
        </Sequence>
        {/* the card lives over IMG_1313 + the counter photo and clears before the set photo, whose standee gets the ring */}
        <Sequence from={g(23)} durationInFrames={g(27) - g(23)} name="setup-card">
          <FeatureCard n={2} title={story ? 'Câu hỏi: liệu có\nbếp trưởng nào ghé?' : 'Một quầy thu ngân thật,\nchờ bếp trưởng thử'} top={318} delay={0}>
            <DeviceChips
              items={[
                { label: 'Máy POS D68', at: 10 },
                { label: 'Máy in hoá đơn KV804', at: 20 },
                { label: 'Màn hình QR & VietQR', at: 30 },
                { label: 'Két tiền', at: 40 },
              ]}
            />
          </FeatureCard>
        </Sequence>
        <Sequence from={SHOTS.visit.from} durationInFrames={SHOTS.visit.dur} name="visit-captions">
          <Captions items={story ? visitCaptions.map((c, i) => (i === 0 ? { ...c, text: 'Câu trả lời: có.\nHội trường kín người,\nbếp trưởng vẫn dừng lại' } : c)) : visitCaptions} />
        </Sequence>
        <Sequence from={SHOTS.visit.from + PAYOFF.f} durationInFrames={PAYOFF.d} name="payoff">
          <Payoff />
        </Sequence>
        <Sequence from={SHOTS.rush.from + 4} durationInFrames={SHOTS.rush.dur - 4} name="rush-caption">
          <RushCaption />
        </Sequence>
        <Sequence from={g(8)} durationInFrames={g(20) - g(8)} name="ch01">
          <ChapterLabel n={story ? "Sáng 17/12" : "01"} title={story ? "Ngày hội đầu bếp" : "Ngày hội"} reveal={STEP_A.end - STEP_A.lead - 2} demote={16} />
        </Sequence>
        <Sequence from={g(20)} durationInFrames={g(32) - g(20)} name="ch02">
          <ChapterLabel n={story ? "Trước giờ mở cửa" : "02"} title={story ? "Quầy không bán món" : "Chuẩn bị"} reveal={2} demote={20} cy={1090} />
        </Sequence>
        <Sequence from={g(32)} durationInFrames={g(60) - g(32)} name="ch03">
          <ChapterLabel n={story ? "Rồi khách tới" : "03"} title={story ? "Bếp trưởng ghé" : "Khách ghé thăm"} reveal={6} demote={28} cy={1090} />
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
        <Sequence from={MUSIC_IN} name="bgm">
          <Audio
            src={staticFile('audio/bgm.mp3')}
            volume={(x) => interpolate(x, [0, 6, TOTAL - MUSIC_IN - 45, TOTAL - MUSIC_IN - 1], [0, 0.34, 0.34, 0], cl)}
          />
        </Sequence>
      ) : null}
      {sfx
        ? cues.map((x, i) => (
            <Sequence key={i} from={x.from} durationInFrames={x.dur} name={`sfx:${x.note}`}>
              <Audio src={staticFile(`audio/sfx/${x.src}`)} volume={x.volume} />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
    </Story.Provider>
  );
};
