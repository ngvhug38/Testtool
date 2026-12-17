// Single source of truth for timing (SPEC.md §6, approved storyboard).
// Every boundary is a beat of bgm-tech-house.mp3 played from 0 s:
// grid from video/kiotviet-promo analysis/grid.json — 123.995 BPM, T = 0.48389 s, beat 0 = 0.010 s
// (kick match 98.5 %). Measured loudness: 0–7.7 s quiet, 7.7 s build, 15.5 s (beat 32) drop.
export const FPS = 30;
export const T = 0.4838904794548185;
const T0 = 0.01;
/** frame of beat n (fractional beats allowed) */
export const beatF = (n: number) => Math.round((T0 + n * T) * FPS);

export type Cut = { src: string; at: number; from?: number; still?: boolean; caption?: string };
export type Shot = {
  key: string;
  beats: [number, number];
  cuts: Cut[]; // `at` = beat where the cut starts; `from` = source second (video) ; still = photo
};

const V = (name: string) => `footage/${name}.mp4`;
const I = (name: string) => `img/${name}.jpg`;

export const SHOT_LIST: Shot[] = [
  { key: 'hook', beats: [0, 8], cuts: [{ src: V('IMG_1551'), at: 0, from: 0.3 }] },
  { key: 'program', beats: [8, 16], cuts: [{ src: I('poster-speakers'), at: 8, still: true }] },
  { key: 'sponsor', beats: [16, 24], cuts: [{ src: I('poster-sponsors'), at: 16, still: true }] },
  {
    key: 'setup',
    beats: [24, 32],
    cuts: [
      { src: V('IMG_1313'), at: 24, from: 5.6 },
      { src: I('ph-9392-counter'), at: 26, still: true },
      { src: I('ph-9393-set'), at: 28, still: true },
      { src: I('ph-9394-drawer'), at: 30, still: true },
    ],
  },
  {
    key: 'visit',
    beats: [32, 64],
    cuts: [
      { src: V('IMG_1787'), at: 32, from: 2.0, caption: 'Các bếp trưởng IIPC ghé thăm' },
      { src: V('IMG_1803'), at: 40, from: 3.0, caption: 'Trò chuyện chuyện mở quán,\nvận hành bếp' },
      { src: V('IMG_1723'), at: 46, from: 5.0, caption: 'Trải nghiệm tận tay\nmáy bán hàng KiotViet' },
      { src: V('IMG_1764'), at: 52, from: 1.0, caption: 'Order, thanh toán vài chạm' },
      { src: V('IMG_1774'), at: 56, from: 6.0, caption: 'Hoá đơn, phiếu bếp in ngay' },
      { src: V('IMG_1581'), at: 60, from: 2.0, caption: 'Tư vấn cho từng chủ quán' },
    ],
  },
  {
    // beat-cut-accelerando: intervals shrink 3 → 2 → 1 → ½ → ½ beats, then the final cut lands on the payoff
    key: 'rush',
    beats: [64, 71],
    cuts: [
      { src: V('IMG_1732'), at: 64, from: 2.2 },
      { src: I('ph-1824-setup'), at: 67, still: true },
      { src: I('ph-1799-brochure'), at: 69, still: true },
      { src: I('ph-1815-handshake'), at: 70, still: true },
      { src: V('IMG_1551'), at: 70.5, from: 10.5 },
    ],
  },
  { key: 'thanks', beats: [71, 80], cuts: [{ src: I('ph-1813-handshake2'), at: 71, still: true }] },
  { key: 'cta', beats: [80, 100], cuts: [{ src: I('ph-1824-setup'), at: 80, still: true }] },
];

export type ShotT = Shot & { from: number; dur: number; cutsF: (Cut & { f: number; d: number })[] };
export const SHOTS: Record<string, ShotT> = Object.fromEntries(
  SHOT_LIST.map((s) => {
    const from = beatF(s.beats[0]);
    const to = beatF(s.beats[1]);
    const cutsF = s.cuts.map((c, i) => {
      const a = beatF(c.at) - from;
      const b = i + 1 < s.cuts.length ? beatF(s.cuts[i + 1].at) - from : to - from;
      return { ...c, f: a, d: b - a };
    });
    return [s.key, { ...s, from, dur: to - from, cutsF }];
  }),
);
export const TOTAL = beatF(100);
/** shot-local frame of a beat */
export const local = (key: string, beat: number) => beatF(beat) - SHOTS[key].from;
