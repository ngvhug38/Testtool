// Single source of truth for timing (SPEC.md §6, approved storyboard).
// Every boundary is a beat of bgm-tech-house.mp3 played from 0 s:
// grid from video/kiotviet-promo analysis/grid.json — 123.995 BPM, T = 0.48389 s, beat 0 = 0.010 s
// (kick match 98.5 %). Measured loudness: 0–7.7 s quiet, 7.7 s build, 15.5 s (beat 32) drop.
export const FPS = 30;
export const T = 0.4838904794548185;
const T0 = 0.01;
/** frame of MUSIC beat n on the raw grid (fractional beats allowed) */
export const rawBeatF = (n: number) => Math.round((T0 + n * T) * FPS);
// v4 pacing (client: "hơi nhanh"; reviewer: captions had < half their reading time). The edit is still written in the
// v3 beat numbers below; SLOW maps each v3 beat to a later beat on the real grid (piecewise linear between knots, every
// cut boundary a knot, so cuts stay on beats). Sections get +2 hook, +2 program, +4 booths, +2 setup, +12 visit = 114 beats.
const SLOW: [number, number][] = [
  [0, 0], [8, 10], [12, 16], [12 + 7 / 3, 18 + 1 / 3], [15, 21], [16, 22], [17, 23], [18, 24], [20, 28],
  [23, 31], [25, 33], [27, 35], [28, 36], [29, 37], [30, 39], [32, 42],
  [36, 48], [40, 53], [46, 61], [50, 67], [53, 72], [56, 77], [60, 82], [64, 86], [92, 114],
];
export const slowBeat = (n: number) => {
  for (let i = 1; i < SLOW.length; i++) {
    const [a0, b0] = SLOW[i - 1], [a1, b1] = SLOW[i];
    if (n <= a1 || i === SLOW.length - 1) return b0 + ((n - a0) * (b1 - b0)) / (a1 - a0);
  }
  return n;
};
/** frame of (v3-numbered) beat n */
export const beatF = (n: number) => rawBeatF(slowBeat(n));
/** the music starts here so its beat-32 drop still lands on the first visit cut (v3 beat 32 → beat 42) */
export const MUSIC_IN = rawBeatF(slowBeat(32) - 32);

export type Cut = { src: string; at: number; from?: number; still?: boolean; caption?: string };
export type Shot = {
  key: string;
  beats: [number, number];
  cuts: Cut[]; // `at` = beat where the cut starts; `from` = source second (video) ; still = photo
};

const V = (name: string) => `footage/${name}.mp4`;
const I = (name: string) => `img/${name}.jpg`;

export const SHOT_LIST: Shot[] = [
  // hook opens on the chefs already at the POS screen (retention review: first frame must show the subject)
  { key: 'hook', beats: [0, 8], cuts: [{ src: V('IMG_1551'), at: 0, from: 2.6 }] },
  // chapter 01 (v3): the hall itself, then a 3×3 wall of the other booths whose centre cell is the KiotViet team
  { key: 'program', beats: [8, 12], cuts: [{ src: I('ev-hall'), at: 8, still: true }] },
  { key: 'booths', beats: [12, 20], cuts: [{ src: I('ph-9395-team'), at: 12, still: true }] },
  {
    key: 'setup',
    beats: [20, 32],
    cuts: [
      { src: I('ph-9395-team'), at: 20, still: true, caption: 'Đội KiotViet có mặt từ sớm' },
      { src: V('IMG_1313'), at: 23, from: 5.6 },
      { src: I('ph-9392-counter'), at: 25, still: true },
      { src: I('ph-9393-set'), at: 27, still: true },
      { src: I('ph-9394-drawer'), at: 30, still: true },
    ],
  },
  {
    key: 'visit',
    beats: [32, 64],
    cuts: [
      { src: V('IMG_1787'), at: 32, from: 1.0, caption: 'Hội trường kín người,\nbếp trưởng HPC vẫn dừng\nở quầy KiotViet' },
      { src: V('IMG_1787'), at: 36, from: 13.0, caption: 'Đọc kỹ từng trang\ngiới thiệu' },
      { src: V('IMG_1803'), at: 40, from: 3.0, caption: 'Trò chuyện về mở quán,\nvận hành và thanh toán\nxuyên biên giới' },
      { src: V('IMG_1723'), at: 46, from: 5.0, caption: 'Khách quốc tế cũng\ntự tay bấm thử POS D68' },
      { src: V('IMG_1764'), at: 50, from: 1.0, caption: 'Vài chạm: order xong,\nthanh toán xong' },
      { src: V('IMG_1774'), at: 53, from: 6.0, caption: 'Bấm là in:\nhoá đơn, phiếu bếp' },
      { src: V('IMG_1581'), at: 56, from: 2.0, caption: 'Em Hưng tư vấn\ncho từng chủ quán' },
      // payoff of the hook: the chef's thumbs-up at the POS (13.5–15 s); ends before the other brand's flyer (~15.5 s)
      { src: V('IMG_1551'), at: 60, from: 13.35 },
    ],
  },
  {
    // beat-cut-accelerando: intervals shrink 3 → 2 → 1 → ½ → ½ beats, then the final cut lands on the payoff photo
    key: 'rush',
    beats: [64, 71],
    cuts: [
      { src: V('IMG_1732'), at: 64, from: 2.2 },
      { src: V('IMG_1774'), at: 67, from: 1.0 },
      { src: I('ph-1799-brochure'), at: 69, still: true },
      { src: V('IMG_1581'), at: 70, from: 7.0 },
      { src: V('IMG_1803'), at: 70.5, from: 10.0 },
    ],
  },
  { key: 'thanks', beats: [71, 80], cuts: [{ src: I('ph-1813-handshake2'), at: 71, still: true }] },
  { key: 'cta', beats: [80, 92], cuts: [{ src: I('ph-1824-setup'), at: 80, still: true }] },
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
export const TOTAL = beatF(92);
/** shot-local frame of a beat */
export const local = (key: string, beat: number) => beatF(beat) - SHOTS[key].from;

// booth wall (Main.tsx BoothWall): cells hard-in on half-beats in a scattered order, the KiotViet centre (cell 4) on beat 16
const ORDER = [0, 8, 2, 6, 1, 7, 3, 5];
export const boothIn = (cell: number) => (cell === 4 ? beatF(15) : beatF(12 + ORDER.indexOf(cell) / 3)) - beatF(12);
export const SWALLOW = 14;
