import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SEGS, SEG, TOTAL, FPS } from './timeline';
import { ensureFonts } from './theme';
import { FlashCut } from './lib/FlashCut';
import { SFX } from './sfx';
import { FeatureCard, Hook, LogoBadge, Outro, PaidBurst } from './Overlays';

ensureFonts();

// One source segment with a slow push-in (1.00 → 1.045) so handheld footage reads as a camera move.
const Footage: React.FC<{ srcIn: number; zoomTo?: number }> = ({ srcIn, zoomTo = 1.045 }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const s = interpolate(f, [0, D], [1, zoomTo]);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: '50% 45%' }}>
      <OffthreadVideo src={staticFile('footage/main.mp4')} startFrom={Math.round(srcIn * FPS)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </AbsoluteFill>
  );
};

export const CARDS: Record<string, { n: number; title: string; sub: string; top?: number }> = {
  dual: { n: 1, title: 'Hai màn hình tiện lợi', sub: 'Thu ngân thao tác, khách theo dõi đơn rõ ràng' },
  order: { n: 2, title: 'Gọi món chỉ một chạm', sub: 'Thực đơn hình ảnh – lên đơn nhanh, không nhầm món' },
  print: { n: 3, title: 'In phiếu tức thì', sub: 'Chốt đơn xong, máy in trả phiếu ngay – rõ nét' },
  qr: { n: 4, title: 'Thanh toán quét mã QR', sub: 'Mã QR hiện trên màn hình khách – quét là trả' },
  paid: { n: 5, title: 'Tiền về, báo ngay', sub: 'Máy bán hàng và điện thoại cùng báo thành công' },
  receipt: { n: 6, title: 'Hóa đơn chuyên nghiệp', sub: 'In tên quán, chi tiết từng món, gọn gàng' },
};

// Flash only at the two biggest tonal jumps: into payment, and into the end card's wide shot.
const FLASHES = [SEG.qr.from, SEG.outro.from];

export const Main: React.FC<{ sfx?: boolean }> = ({ sfx = true }) => {
  const outroCard = 34; // wide shot plays clean ≈1.1 s, then the end card builds
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {SEGS.map((s) => (
        <Sequence key={s.key} from={s.from} durationInFrames={s.dur} name={`shot:${s.key}`}>
          <Footage srcIn={s.srcIn} zoomTo={s.key === 'outro' ? 1.07 : 1.045} />
          {s.key === 'hook' ? <Hook /> : null}
          {CARDS[s.key] ? <FeatureCard {...CARDS[s.key]} /> : null}
          {s.key === 'paid' ? <PaidBurst at={8} /> : null}
          {s.key === 'outro' ? <Outro start={outroCard} /> : null}
        </Sequence>
      ))}
      <Sequence from={SEG.dual.from} durationInFrames={SEG.outro.from + 40 - SEG.dual.from} name="logo-badge">
        <LogoBadge hideAfter={SEG.outro.from + 24 - SEG.dual.from} />
      </Sequence>
      {FLASHES.map((f) => (
        <Sequence key={f} from={f - 5} durationInFrames={10} name="flash">
          <FlashCut />
        </Sequence>
      ))}
      <Audio
        src={staticFile('footage/audio.m4a')}
        volume={(f) => interpolate(f, [0, 6, TOTAL - 36, TOTAL - 1], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
      />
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
