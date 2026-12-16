import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SEGS, SEG, TOTAL, FPS, phraseF } from './timeline';
import { ensureFonts } from './theme';
import { FlashCut } from './lib/FlashCut';
import { SFX } from './sfx';
import { FeatureCard, LogoBadge, Outro, PaidBurst } from './Overlays';
import { Captions, DeviceChips, HookV2 } from './Overlays2';
import PHONE from './data-phone.json';

// Privacy: the customer's phone shows the payee's name and bank account during the transfer.
// Its screen is tracked per source frame (bright lavender region, smoothed, padded) and frosted out.
const PHONE_BOX = PHONE as unknown as Record<string, [number, number, number, number]>;
const PhoneBlur: React.FC<{ srcFrame: number }> = ({ srcFrame }) => {
  const b = PHONE_BOX[String(srcFrame)];
  if (!b) return null;
  // backdrop blur fades out at frame edges, so a translucent patch lets text ghost through:
  // overrun the frame where the phone touches an edge and make the frosting nearly opaque.
  // the track is smoothed over ±6 frames, so it lags fast moves: pad generously, most on top
  const x0 = b[0] - 50, y0 = b[1] - 150, x1r = b[2] + 40, y1r = b[3] + 60;
  const x1 = x1r >= 1040 ? 1200 : x1r;
  const y1 = y1r >= 1880 ? 2100 : y1r;
  return (
    <div
      style={{
        position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: 48,
        backdropFilter: 'blur(30px) saturate(0.9)', background: 'rgba(232,228,244,0.9)',
      }}
    />
  );
};

ensureFonts();

// One source cut with a slow push-in so handheld footage reads as a camera move. The clip's own
// audio (em Giang's narration) is never played: OffthreadVideo is muted and the footage file has no track.
const Footage: React.FC<{ src: number; zoomTo?: number }> = ({ src, zoomTo = 1.05 }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const s = interpolate(f, [0, D], [1, zoomTo]);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: '50% 45%' }}>
      <OffthreadVideo src={staticFile('footage/main.mp4')} startFrom={Math.round(src * FPS)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <PhoneBlur srcFrame={Math.round(src * FPS) + f} />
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
          <FeatureCard n={3} title="Quét QR, báo tiền ngay" sub="Màn hình phụ hiện đơn hàng, số tiền và mã QR" />
          <PaidBurst at={P(k, 3)} />
        </>
      );
    case 'invoice':
      return <FeatureCard n={4} title="Thanh toán tự ra hóa đơn" sub="Giảm thiểu sai sót khi tính tiền" />;
    case 'cta':
      return <Outro start={6} />;
    default:
      return null;
  }
};

// Flash only at the two biggest tonal jumps: out of the dark hook, and into the end card.
const FLASHES = [SEG.intro.from, SEG.cta.from];

export const Main: React.FC<{ sfx?: boolean; music?: boolean }> = ({ sfx = true, music = true }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    {SEGS.map((s) => (
      <Sequence key={s.key} from={s.from} durationInFrames={s.dur} name={`seg:${s.key}`}>
        {s.cuts.map((c, i) => (
          <Sequence key={i} from={c.from} durationInFrames={c.dur} name={`cut@${c.src}s`}>
            <Footage src={c.src} zoomTo={s.key === 'cta' ? 1.07 : 1.05} />
          </Sequence>
        ))}
        <Overlay k={s.key} />
        {s.key !== 'hook' && s.key !== 'cta' ? <Captions items={s.captions} /> : null}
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
