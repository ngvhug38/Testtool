import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SEGS, SEG, TOTAL, FPS, phraseF } from './timeline';
import { ensureFonts } from './theme';
import { FlashCut } from './lib/FlashCut';
import { SFX } from './sfx';
import { FeatureCard, LogoBadge, Outro, PaidBurst } from './Overlays';
import { Captions, DeviceChips, HookV2 } from './Overlays2';
import { BlockWipeA, BlurDefs, FOCUS_OVERLAP, Fx, IRIS, IrisAnchor, IrisRing, STEP_A, WHIP, fxStyle, irisClip } from './Transitions';

// Privacy: the customer's phone shows the payee's name and bank account during the transfer. The footage
// is pre-processed (scratch privblur.py → footage/main-priv.mp4): the phone screen is keyed per frame by
// its own pixels, unioned with the tracked box (data-phone.json), feathered and defocused, so it reads as
// shallow depth of field instead of a pasted patch.
ensureFonts();

// One source cut with a slow push-in so handheld footage reads as a camera move. The clip's own
// audio (em Giang's narration) is never played: OffthreadVideo is muted and the footage file has no track.
const Footage: React.FC<{ src: number; zoomTo?: number }> = ({ src, zoomTo = 1.05 }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const s = interpolate(f, [0, D], [1, zoomTo]);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: '50% 45%' }}>
      <OffthreadVideo src={staticFile('footage/main-priv.mp4')} startFrom={Math.round(src * FPS)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </AbsoluteFill>
  );
};

const P = (k: string, i: number) => phraseF(k, i);

const Overlay: React.FC<{ k: string }> = ({ k }) => {
  const s = SEG[k];
  switch (k) {
    case 'hook':
      return <HookV2 cues={[P(k, 0), P(k, 1), P(k, 2), P(k, 3)]} dur={s.dur} />;
    case 'intro':
      return <FeatureCard n={0} title="Em Hưng · KiotViet" sub="Lắp đặt trọn bộ phần mềm & thiết bị cho nhà hàng Trung Quốc" />;
    case 'devices':
      return (
        <FeatureCard n={1} title="Trọn bộ thiết bị" delay={2}>
          <DeviceChips
            items={[
              { label: 'Máy POS 2 màn hình', at: P(k, 1) },
              { label: 'Máy hiển thị QR', at: P(k, 2) },
              { label: 'Máy in hóa đơn', at: P(k, 3) },
              { label: 'Máy in tem nhãn', at: P(k, 4) },
            ]}
          />
        </FeatureCard>
      );
    case 'menu':
      return <FeatureCard n={2} title="Menu 2 ngôn ngữ" sub="Song ngữ Trung – Việt: nhân viên chạm là lên món, khách đọc là hiểu" />;
    case 'pay':
      return (
        <>
          <FeatureCard n={3} title="Quét QR, báo tiền ngay" sub={"Màn hình phụ hiện\nđơn hàng, số tiền và mã QR"} />
          <PaidBurst at={P(k, 3)} />
        </>
      );
    case 'invoice':
      return <FeatureCard n={4} title="Thanh toán tự ra hóa đơn" sub="Giảm thiểu sai sót khi tính tiền" />;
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
  devices: ['whipL', 'focus'],
  menu: ['focus', 'whipR'],
  pay: ['whipR', 'none'], // → invoice: flash cut
  invoice: ['none', 'iris'],
  cta: ['iris', 'none'],
};
const EXTRA: Record<Fx, number> = { none: 0, whipL: WHIP, whipR: WHIP, focus: FOCUS_OVERLAP, iris: IRIS.grow };
const FLASHES = [SEG.invoice.from];

const SegBody: React.FC<{ k: string; dur: number }> = ({ k, dur }) => {
  const f = useCurrentFrame();
  const s = SEG[k];
  const [inFx, outFx] = FX[k];
  return (
    <AbsoluteFill style={{ ...fxStyle(f, dur, inFx, outFx), clipPath: inFx === 'iris' ? irisClip(f) : undefined, overflow: 'hidden' }}>
      {s.cuts.map((c, i) => (
        <Sequence key={i} from={c.from} durationInFrames={c.dur + (i === s.cuts.length - 1 ? EXTRA[outFx] : 0)} name={`cut@${c.src}s`}>
          <Footage src={c.src} zoomTo={k === 'cta' ? 1.07 : 1.05} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ opacity: outFx === 'iris' ? interpolate(f, [dur - IRIS.pulse - 8, dur - IRIS.pulse], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : outFx === 'focus' ? interpolate(f, [dur - 2, dur + 3], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1 }}>
        <Overlay k={k} />
      </AbsoluteFill>
      {k !== 'hook' && k !== 'cta' ? <Captions items={s.captions} /> : null}
      {outFx === 'iris' ? (
        <Sequence from={dur - IRIS.pulse} durationInFrames={IRIS.pulse} name="iris-anchor">
          <IrisAnchor />
        </Sequence>
      ) : null}
      {inFx === 'iris' ? <IrisRing /> : null}
    </AbsoluteFill>
  );
};

export const Main: React.FC<{ sfx?: boolean; music?: boolean }> = ({ sfx = true, music = true }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    <BlurDefs />
    {SEGS.map((s) => (
      <Sequence key={s.key} from={s.from} durationInFrames={s.dur + EXTRA[FX[s.key][1]]} name={`seg:${s.key}`}>
        <SegBody k={s.key} dur={s.dur} />
      </Sequence>
    ))}
    <Sequence from={SEG.intro.from} durationInFrames={SEG.cta.from + 20 - SEG.intro.from} name="logo-badge">
      <LogoBadge hideAfter={SEG.cta.from + 6 - SEG.intro.from} />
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
        volume={(f) => interpolate(f, [0, 10, TOTAL - 45, TOTAL - 1], [0, 0.13, 0.13, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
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
