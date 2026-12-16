// Single source of truth for timing — v2: the picture is cut to a NEW voiceover in em Hưng's name.
// The clip's own sound (em Giang's narration) is not used at all: the voice is replaced, a music bed
// (bgm.mp3, from video/kiotviet-promo) sits under it.
// VO lines: public/audio/vo/l1..l7.mp3 (Edge TTS vi-VN-NamMinhNeural, +10%). `lead` = leading silence,
// `spans` = measured speech spans (silencedetect −40 dB / 0.15 s), merged to one span per caption phrase.
export const FPS = 30;
const PRE = 0.15; // speech starts this long after its segment starts
const TAIL = 0.4; // breath after the last word before the next segment

type Line = { file: string; lead: number; phrases: { text: string; a: number; b: number }[]; tail?: number };
const L: Record<string, Line> = {
  hook: {
    file: 'l1', lead: 0.233,
    phrases: [
      { text: 'Quán có khách nước ngoài,', a: 0.233, b: 1.105 },
      { text: 'mà nhân viên vẫn order nhầm món,', a: 1.377, b: 2.92 },
      { text: 'tính tiền sai?', a: 3.204, b: 3.764 },
      { text: 'Xem ngay bộ máy này!', a: 4.671, b: 5.739 },
    ],
  },
  intro: {
    file: 'l2', lead: 0.245,
    phrases: [
      { text: 'Xin chào cả nhà, em là Hưng,', a: 0.245, b: 1.783 },
      { text: 'phần mềm bán hàng\nKiotViet đây.', a: 2.082, b: 3.584 },
      { text: 'Hôm nay em lắp đặt\ntrọn bộ phần mềm và thiết bị', a: 4.483, b: 6.66 },
      { text: 'cho một nhà hàng Trung Quốc.', a: 6.66, b: 7.618 },
    ],
  },
  devices: {
    file: 'l3', lead: 0.298,
    phrases: [
      { text: 'Trọn bộ gồm:', a: 0.298, b: 0.88 },
      { text: 'máy POS hai màn hình,', a: 1.165, b: 2.069 },
      { text: 'máy hiển thị QR,', a: 2.368, b: 3.22 },
      { text: 'máy in hóa đơn,', a: 3.54, b: 4.375 },
      { text: 'và máy in tem nhãn.', a: 4.641, b: 5.724 },
    ],
  },
  menu: {
    file: 'l4', lead: 0.343,
    phrases: [
      { text: 'Menu hiển thị\nsong ngữ Trung – Việt.', a: 0.343, b: 2.265 },
      { text: 'Nhân viên chạm là lên món,', a: 3.179, b: 4.45 },
      { text: 'khách đọc là hiểu,', a: 4.726, b: 5.488 },
      { text: 'không còn lo\nbất đồng ngôn ngữ.', a: 5.775, b: 7.137 },
    ],
  },
  pay: {
    file: 'l5', lead: 0.352,
    phrases: [
      { text: 'Màn hình phụ hiện đơn hàng,', a: 0.352, b: 1.476 },
      { text: 'số tiền và mã QR.', a: 1.725, b: 2.891 },
      { text: 'Khách quét là trả,', a: 3.801, b: 4.681 },
      { text: 'tiền về,', a: 4.953, b: 5.329 },
      { text: 'phần mềm báo thành công ngay.', a: 5.625, b: 6.84 },
    ],
  },
  invoice: {
    file: 'l6', lead: 0.224, tail: 1.0,
    phrases: [
      { text: 'Thanh toán xong,', a: 0.224, b: 0.859 },
      { text: 'hóa đơn tự in ra,', a: 1.157, b: 2.101 },
      { text: 'giảm thiểu sai sót.', a: 2.37, b: 3.217 },
    ],
  },
  cta: {
    file: 'l7', lead: 0.259, tail: 3.4,
    phrases: [
      { text: 'Anh chị cần tư vấn,', a: 0.259, b: 1.133 },
      { text: 'liên hệ ngay em Hưng KiotViet:', a: 1.365, b: 3.099 },
      { text: '0327 012 877!', a: 3.423, b: 5.919 },
    ],
  },
};

// Picture: per segment, a list of source cuts. `at` = seconds into the segment where the cut starts
// (cuts land on phrase starts), `src` = source-clip second.
const CUTS: Record<string, { at: number; src: number }[]> = {
  hook: [{ at: 0, src: 11.0 }, { at: 1.4, src: 26.9 }, { at: 2.8, src: 40.3 }, { at: 4.15, src: 48.2 }],
  intro: [{ at: 0, src: 0.2 }, { at: 3.05, src: 3.6 }] /* skips the source's own zoom-blur at src 3.27–3.57 */,
  devices: [{ at: 0, src: 52.6 }, { at: 3.39, src: 24.4333 }] /* source's own cut (src 27.03) lands on the seam */,
  menu: [{ at: 0, src: 9.7 }],
  pay: [{ at: 0, src: 32.6 }, { at: 4.75, src: 40.12 }] /* source cut (src 40.8) lands on 'phần mềm báo…' */,
  invoice: [{ at: 0, src: 46.4 }] /* source cut (src 48.7) lands on 'giảm thiểu sai sót' */,
  cta: [{ at: 0, src: 52.0 }],
};

export type Seg = {
  key: string; from: number; dur: number; voFrom: number; voFile: string;
  cuts: { from: number; dur: number; src: number }[];
  captions: { text: string; from: number; to: number }[]; // frames, segment-local
};
const ORDER = ['hook', 'intro', 'devices', 'menu', 'pay', 'invoice', 'cta'];
const f = (s: number) => Math.round(s * FPS);
let t = 0;
export const SEGS: Seg[] = ORDER.map((key) => {
  const l = L[key];
  const lastB = l.phrases[l.phrases.length - 1].b;
  const durS = PRE + (lastB - l.lead) + (l.tail ?? TAIL);
  const from = f(t);
  const dur = f(t + durS) - from;
  const local = (x: number) => f(PRE + x - l.lead); // VO-file second → segment-local frame
  const cuts = CUTS[key].map((c, i, arr) => {
    const a = f(c.at);
    const b = i + 1 < arr.length ? f(arr[i + 1].at) : dur;
    return { from: a, dur: b - a, src: c.src };
  });
  const captions = l.phrases.map((p, i) => ({ text: p.text, from: local(p.a) - 2, to: i + 1 < l.phrases.length ? local(l.phrases[i + 1].a) - 2 : Math.min(dur, local(p.b) + 12) }));
  t += durS;
  return { key, from, dur, voFrom: from + f(PRE - l.lead), voFile: l.file, cuts, captions };
});
export const TOTAL = SEGS[SEGS.length - 1].from + SEGS[SEGS.length - 1].dur;
export const SEG = Object.fromEntries(SEGS.map((s) => [s.key, s])) as Record<string, Seg>;
/** segment-local frame of a phrase start (VO-file seconds) */
export const phraseF = (key: string, i: number) => SEG[key].captions[i].from + 2;
