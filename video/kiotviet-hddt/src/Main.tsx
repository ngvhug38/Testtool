import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SEGS, SEG, TOTAL, FPS, phraseF } from './timeline';
import { ensureFonts } from './theme';
import { FlashCut } from './lib/FlashCut';
import { SFX } from './sfx';
import { FeatureCard, LogoBadge, Outro } from './Overlays';
import { Captions } from './Overlays2';
import { DoneBadge, HookHD, StepCard } from './Overlays3';
import { BlockWipeA, BlurDefs, FOCUS_OVERLAP, Fx, IRIS, IrisAnchor, IrisRing, STEP_A, WHIP, fxStyle, irisClip } from './Transitions';

// Privacy: everything personal in the source is pre-blurred (scripts/bake.py + keys.py → footage/src-priv.mp4):
// the standee name behind the phone (template-tracked), customer names, tax codes, addresses, contacts,
// the notification's staff name, the PDF file name and the invoice's seller/buyer blocks.
ensureFonts();

// One source cut, retimed (`rate`) to fit the VO, with a slow push-in so handheld footage reads as a camera
// move. The clip's own audio (another person's narration) is never played: muted, and the file has no track.
const Footage: React.FC<{ src: number; rate: number; zoomFrom?: number; zoomTo?: number }> = ({ src, rate, zoomFrom = 1, zoomTo = 1.05 }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const s = interpolate(f, [0, D], [zoomFrom, zoomFrom * zoomTo]);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: '50% 45%' }}>
      <OffthreadVideo src={staticFile('footage/src-priv.mp4')} startFrom={Math.round(src * FPS)} playbackRate={rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </AbsoluteFill>
  );
};

const P = (k: string, i: number) => phraseF(k, i);
const STEPS: Record<string, [number, string]> = {
  b1: [1, 'Lên đơn, chọn sản phẩm'],
  b2: [2, 'Chọn khách hàng xuất hóa đơn'],
  b3: [3, 'Thanh toán, tích ô Hóa đơn điện tử'],
  b4: [4, 'Nhiều hơn → Hóa đơn điện tử'],
  b5: [5, 'Tải PDF, gửi khách qua Zalo'],
};

const Overlay: React.FC<{ k: string }> = ({ k }) => {
  const s = SEG[k];
  if (STEPS[k]) return <StepCard n={STEPS[k][0]} title={STEPS[k][1]} />;
  switch (k) {
    case 'hook':
      return <HookHD cues={[P(k, 0), P(k, 1), P(k, 2)]} dur={s.dur} />;
    case 'intro':
      return <FeatureCard n={0} top={760} title="Em Hưng · KiotViet" sub={"Hướng dẫn xuất hóa đơn điện tử\nngay trên điện thoại"} />;
    case 'result':
      return <DoneBadge at={P(k, 1) - 4} />;
    case 'cta':
      return <Outro start={6} veilFrom0 />;
    default:
      return null;
  }
};

// One transition per seam (see Transitions.tsx): [in, out] per segment.
const FX: Record<string, [Fx, Fx]> = {
  hook: ['none', 'none'], // → intro: colour-block step wipe (overlay)
  intro: ['none', 'whipL'],
  b1: ['whipL', 'focus'],
  b2: ['focus', 'whipR'],
  b3: ['whipR', 'none'], // → b4: flash cut
  b4: ['none', 'whipL'],
  b5: ['whipL', 'focus'],
  result: ['focus', 'iris'],
  cta: ['iris', 'none'],
};
const EXTRA: Record<Fx, number> = { none: 0, whipL: WHIP, whipR: WHIP, focus: FOCUS_OVERLAP, iris: IRIS.grow };
const FLASHES = [SEG.b4.from];

const SegBody: React.FC<{ k: string; dur: number }> = ({ k, dur }) => {
  const f = useCurrentFrame();
  const s = SEG[k];
  const [inFx, outFx] = FX[k];
  return (
    <AbsoluteFill style={{ ...fxStyle(f, dur, inFx, outFx), clipPath: inFx === 'iris' ? irisClip(f) : undefined, overflow: 'hidden' }}>
      {s.cuts.map((c, i) => (
        <Sequence key={i} from={c.from} durationInFrames={c.dur + (i === s.cuts.length - 1 ? EXTRA[outFx] : 0)} name={`cut@${c.src}s`}>
          <Footage src={c.src} rate={c.rate} zoomFrom={c.zoom} zoomTo={k === 'result' ? 1.14 : k === 'cta' ? 1.08 : 1.05} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ opacity: outFx === 'iris' ? interpolate(f, [dur - IRIS.pulse - 8, dur - IRIS.pulse], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : outFx === 'focus' ? interpolate(f, [dur - 2, dur + 3], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1 }}>
        <Overlay k={k} />
      </AbsoluteFill>
      {k !== 'hook' && k !== 'cta' ? <Captions items={s.captions} top={k === 'intro' ? 1270 : 372} /> : null}
      {outFx === 'iris' ? (
        <Sequence from={dur - IRIS.pulse} durationInFrames={IRIS.pulse} name="iris-anchor">
          <IrisAnchor />
        </Sequence>
      ) : null}
      {inFx === 'iris' ? <IrisRing /> : null}
    </AbsoluteFill>
  );
};

// The music drops out under the spoken name ("em là Hưng") so it is never masked by the bed.
const NAME_AT: [string, number, number][] = [['intro', 1.32, 1.87], ['cta', 3.41, 3.99]]; // VO-file seconds
const nameDuck = (f: number) =>
  NAME_AT.reduce((v, [k, a, b]) => {
    const s = SEG[k];
    const lead = s.voFrom;
    const x0 = lead + Math.round(a * FPS), x1 = lead + Math.round(b * FPS);
    return v * interpolate(f, [x0 - 10, x0 - 2, x1 + 2, x1 + 10], [1, 0.08, 0.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  }, 1);

export const Main: React.FC<{ sfx?: boolean; music?: boolean }> = ({ sfx = true, music = true }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    <BlurDefs />
    {SEGS.map((s) => (
      <Sequence key={s.key} from={s.from} durationInFrames={s.dur + EXTRA[FX[s.key][1]]} name={`seg:${s.key}`}>
        <SegBody k={s.key} dur={s.dur} />
      </Sequence>
    ))}
    <Sequence from={SEG.intro.from} durationInFrames={SEG.intro.dur} name="logo-badge">
      <LogoBadge hideAfter={SEG.intro.dur - 10} />
    </Sequence>
    {FLASHES.map((x) => (
      <Sequence key={x} from={x - 5} durationInFrames={10} name="flash">
        <FlashCut />
      </Sequence>
    ))}
    <Sequence from={SEG.intro.from - STEP_A.lead} durationInFrames={STEP_A.end} name="step-wipe">
      <BlockWipeA />
    </Sequence>
    {/* new voiceover in em Hưng's name */}
    {SEGS.map((s) => (
      <Sequence key={`vo-${s.key}`} from={s.voFrom} name={`vo:${s.key}`}>
        <Audio src={staticFile(`audio/vo/${s.voFile}.mp3`)} volume={1} />
      </Sequence>
    ))}
    {music ? (
      <Audio
        src={staticFile('audio/bgm.mp3')}
        startFrom={233}
        volume={(f) => interpolate(f, [0, 10, TOTAL - 45, TOTAL - 1], [0, 0.075, 0.075, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * nameDuck(f)}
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
