// Single source of truth for timing — e-invoice-on-mobile tutorial, cut to a NEW voiceover in em Hưng's name.
// The source clip's narration (another person) is never used; a music bed sits under the VO.
// VO lines: public/audio/vo/l1..l9.mp3 (Edge TTS vi-VN-NamMinhNeural, +10%; l9 +5%). The brand is written
// "Kiốt Việt" in the TTS text, and the phone number as digit words ("không ba hai bảy, không một hai, tám bảy bảy")
// so every group is read digit by digit, so it is read the Vietnamese way (Ki-ốt Việt), not as English "Kiô-vic". `lead` = leading silence,
// phrases = measured speech spans (silencedetect −40 dB / 0.15 s), one per caption phrase.
export const FPS = 30;
const PRE = 0.15; // speech starts this long after its segment starts
const TAIL = 0.4; // breath after the last word before the next segment

type Line = { file: string; lead: number; phrases: { text: string; a: number; b: number }[]; tail?: number };
const L: Record<string, Line> = {
  hook: { file: 'l1', lead: 0.255, tail: 0.5, phrases: [
    { text: 'Khách cần hóa đơn điện tử ngay tại quầy?', a: 0.255, b: 2.037 },
    { text: 'Xuất ngay trên điện thoại,', a: 2.939, b: 3.961 },
    { text: 'chỉ vài chạm!', a: 4.237, b: 4.876 } ] },
  intro: { file: 'l2', lead: 0.244, phrases: [
    { text: 'Xin chào cả nhà,\nem là Hưng, KiotViet đây.', a: 0.244, b: 2.878 },
    { text: 'Hôm nay em hướng dẫn\nxuất hóa đơn điện tử', a: 3.794, b: 5.58 },
    { text: 'ngay trên app KiotViet.', a: 5.66, b: 6.77 } ] },
  b1: { file: 'l3', lead: 0.235, phrases: [
    { text: 'Bước 1: vào Bán hàng,', a: 0.235, b: 1.483 },
    { text: 'chọn sản phẩm lên đơn\nnhư bình thường.', a: 1.808, b: 3.393 } ] },
  b2: { file: 'l4', lead: 0.236, tail: 0.5, phrases: [
    { text: 'Bước 2: chọn khách hàng\ncần xuất hóa đơn.', a: 0.236, b: 2.381 } ] },
  b3: { file: 'l5', lead: 0.233, tail: 0.5, phrases: [
    { text: 'Bước 3: bấm Thanh toán,', a: 0.233, b: 1.503 },
    { text: 'tích ô Hóa đơn điện tử,', a: 1.795, b: 3.013 },
    { text: 'rồi Hoàn thành để phát hành.', a: 3.297, b: 4.366 } ] },
  b4: { file: 'l6', lead: 0.236, phrases: [
    { text: 'Bước 4: vào mục Nhiều hơn,', a: 0.236, b: 1.72 },
    { text: 'chọn Hóa đơn điện tử.', a: 2.038, b: 3.178 },
    { text: 'Hóa đơn vừa phát hành\nhiện ngay đầu danh sách.', a: 4.096, b: 5.909 } ] },
  b5: { file: 'l7', lead: 0.233, tail: 0.8, phrases: [
    { text: 'Bước 5: chọn hóa đơn,', a: 0.233, b: 1.593 },
    { text: 'bấm Tải PDF,', a: 1.825, b: 2.722 },
    { text: 'rồi gửi cho khách qua Zalo.', a: 3.028, b: 4.47 } ] },
  result: { file: 'l8', lead: 0.227, tail: 0.7, phrases: [
    { text: 'Rất đơn giản!', a: 0.227, b: 0.961 },
    { text: 'Khách nhận ngay\nhóa đơn điện tử đầy đủ.', a: 1.877, b: 3.748 } ] },
  cta: { file: 'l9', lead: 0.249, tail: 2.0, phrases: [
    { text: 'Anh chị cần hỗ trợ,', a: 0.249, b: 1.198 },
    { text: 'cứ liên hệ em nhé.', a: 1.521, b: 2.47 },
    { text: 'Em là Hưng, KiotViet.', a: 3.407, b: 4.836 },
    { text: 'Số điện thoại: 0327 012 877!', a: 5.8, b: 9.33 } ] },
};

// Picture: per segment, source cuts. `at` = seconds into the segment, `src` = source second (privacy-baked
// footage/src-priv.mp4), `rate` = playback speed (retimed to fit the VO; < 0.1 = held frame with a push-in).
type Cut = { at: number; src: number; rate?: number; zoom?: number };
const CUTS: Record<string, Cut[]> = {
  hook: [{ at: 0, src: 12.2 }, { at: 2.83, src: 26.6 }, { at: 4.13, src: 20.6 }],
  intro: [{ at: 0, src: 0.0, rate: 0.27 }, { at: 3.61, src: 36.35, rate: 0.3 }] /* dashboard (ends before the tap into Bán hàng), then the finished invoice as the promise */,
  b1: [{ at: 0, src: 0.95, rate: 1.6 }],
  b2: [{ at: 0, src: 7.3, rate: 1.2, zoom: 1.1 }] /* source has a black band at the top here */,
  b3: [{ at: 0, src: 10.6, rate: 1.1 }],
  b4: [{ at: 0, src: 16.12, rate: 1.17 }],
  b5: [{ at: 0, src: 23.0, rate: 2.2 }, { at: 2.85, src: 29.95, rate: 1.48 }],
  result: [{ at: 0, src: 36.7, rate: 0.04 }],
  cta: [{ at: 0, src: 0.45, rate: 0.02 }],
};

export type Seg = {
  key: string; from: number; dur: number; voFrom: number; voFile: string;
  cuts: { from: number; dur: number; src: number; rate: number; zoom: number }[];
  captions: { text: string; from: number; to: number }[]; // frames, segment-local
};
const ORDER = ['hook', 'intro', 'b1', 'b2', 'b3', 'b4', 'b5', 'result', 'cta'];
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
    return { from: a, dur: b - a, src: c.src, rate: c.rate ?? 1, zoom: c.zoom ?? 1 };
  });
  const captions = l.phrases.map((p, i) => ({ text: p.text, from: local(p.a) - 2, to: i + 1 < l.phrases.length ? local(l.phrases[i + 1].a) - 2 : Math.min(dur, local(p.b) + 12) }));
  t += durS;
  return { key, from, dur, voFrom: from + f(PRE - l.lead), voFile: l.file, cuts, captions };
});
export const TOTAL = SEGS[SEGS.length - 1].from + SEGS[SEGS.length - 1].dur;
export const SEG = Object.fromEntries(SEGS.map((s) => [s.key, s])) as Record<string, Seg>;
/** segment-local frame of a phrase start (VO-file seconds) */
export const phraseF = (key: string, i: number) => SEG[key].captions[i].from + 2;
