import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { SHOTS, TOTAL, LEAD, shot } from './timeline';
import { CreamBG, Footer, Header, RedBG, clamp } from './parts';
import { StepScene, focusFrame, CRASH_STEPS } from './StepScene';
import { HookScene, IntroScene, WarnScene, OutroScene, Confetti, hookWordFrame, HOOK_WORDS, warnSlamFrames, WARN_TIP_AT, OUTRO_LOCK, HOOK_END } from './Scenes';
import { FPS, W } from './theme';

const RED_SCENES = ['hook', 'intro', 'outro'];

// ── SFX pin table: every `from` is relative to a shot (no bare frame numbers)
type Sfx = { from: number; src: string; volume: number; dur?: number; note: string };
const sfxTable = (): Sfx[] => {
  const t: Sfx[] = [];
  const hook = shot('hook');
  HOOK_WORDS.forEach((w, i) => i > 0 && t.push({ from: hook.from + hookWordFrame(i) + 2, src: w.last ? 'impact-cine-big' : 'bass-hit-short', volume: w.last ? 0.75 : 0.26, dur: 40, note: `stomp ${i + 1}` }));
  t.push({ from: hook.from + LEAD + Math.round((HOOK_END + 0.1) * FPS), src: 'whoosh-fast', volume: 0.4, note: 'proof phone rises' });
  for (const s of SHOTS) {
    if (s.id === 'hook') continue;
    if (s.id !== 'outro') t.push({ from: s.from, src: 'swoosh-quick', volume: 0.22, note: `enter ${s.id}` });
    if (s.k) {
      const ff = s.from + focusFrame(s);
      if (CRASH_STEPS.includes(s.k)) {
        t.push({ from: ff - 2, src: 'impact-zoom-quick', volume: 0.5, dur: 30, note: `crash zoom step ${s.k}` });
        t.push({ from: ff + 6, src: 'hit-fast-exciting', volume: 0.42, dur: 30, note: `impact stop step ${s.k}` });
      }
      (s.rings ?? []).slice(1).forEach(([at]) => t.push({ from: s.from + LEAD + Math.round(at * FPS), src: 'switch-click-quick', volume: 0.18, dur: 12, note: `ring move ${s.id}` }));
      if (s.ov) t.push({ from: s.from + LEAD + Math.round(s.ov[0] * FPS), src: 'paper-slide', volume: 0.3, dur: 20, note: `callout ${s.id}` });
      if (!CRASH_STEPS.includes(s.k)) {
        t.push({ from: ff, src: 'air-woosh-quick', volume: 0.22, dur: 24, note: `push-in step ${s.k}` });
        t.push({ from: ff + 14, src: 'switch-tap', volume: 0.22, dur: 15, note: `tap target step ${s.k}` });
      }
    }
  }
  const warn = shot('warn');
  warnSlamFrames().forEach((fr, i) => t.push({ from: warn.from + fr + 2, src: 'bass-hit-short', volume: 0.3, dur: 30, note: `slam card ${i + 1}` }));
  t.push({ from: warn.from + LEAD + Math.round(WARN_TIP_AT * FPS), src: 'paper-slide', volume: 0.4, dur: 20, note: 'tip card' });
  const s15 = shot('a22');
  t.push({ from: s15.from + LEAD + Math.round(0.4 * FPS), src: 'sparkle-poof-hit', volume: 0.55, dur: 45, note: 'confetti burst' });
  const outro = shot('outro');
  t.push({ from: outro.from - 40, src: 'riser-cine', volume: 0.32, dur: 44, note: 'riser into lockup' });
  t.push({ from: outro.from + OUTRO_LOCK, src: 'impact-cine-big', volume: 0.9, dur: 60, note: 'lockup lands (peak)' });
  t.push({ from: outro.from + OUTRO_LOCK + 20, src: 'shimmer-sparkle-sweep', volume: 0.4, dur: 60, note: 'sparkle tail' });
  return t;
};
export const SFX = sfxTable();

export const Promo: React.FC<{ bgm: boolean }> = ({ bgm }) => {
  const f = useCurrentFrame();
  const cur = SHOTS.find((s) => f >= s.from && f < s.from + s.dur) ?? SHOTS[SHOTS.length - 1];
  const red = RED_SCENES.includes(cur.id);
  // background crossfade between red and cream families (8f)
  const prev = SHOTS[SHOTS.indexOf(cur) - 1];
  const prevRed = prev ? RED_SCENES.includes(prev.id) : red;
  const mix = prev && prevRed !== red ? interpolate(f - cur.from, [0, 10], [0, 1], clamp) : 1;
  const redOp = red ? mix : 1 - mix;
  const stepIdx = cur.k ?? (cur.id === 'warn' ? 15.5 : cur.id === 'outro' ? 23 : 0);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <CreamBG />
      <AbsoluteFill style={{ opacity: redOp }}><RedBG /></AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - redOp }}>
        <Header progress={stepIdx / 23} />
        <Footer />
      </AbsoluteFill>
      {SHOTS.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          {s.id === 'hook' ? <HookScene s={s} /> : s.id === 'intro' ? <IntroScene s={s} /> : s.id === 'warn' ? <WarnScene s={s} />
            : s.id === 'outro' ? <OutroScene s={s} /> : <StepScene s={s} />}
          {s.id === 'a22' ? <ConfettiLayer at={LEAD + Math.round(0.4 * FPS)} /> : null}
          <Sequence from={LEAD} name={`vo-${s.id}`}><Audio src={staticFile(`vo/${s.id}.mp3`)} volume={1} /></Sequence>
        </Sequence>
      ))}
      {SFX.map((x, i) => (
        <Sequence key={i} from={Math.max(0, x.from)} durationInFrames={x.dur ?? 45} name={`sfx ${x.note}`}>
          <Audio src={staticFile(`sfx/${x.src}.mp3`)} volume={(fr) => x.volume * interpolate(fr, [(x.dur ?? 45) - 10, x.dur ?? 45], [1, 0], clamp)} />
        </Sequence>
      ))}
      {bgm ? (
        <Audio src={staticFile('bgm/house-vibez-loop.mp3')} loop
          volume={(fr) => interpolate(fr, [0, 20, TOTAL - 60, TOTAL], [0, 0.065, 0.065, 0], clamp)} />
      ) : null}
    </AbsoluteFill>
  );
};

const ConfettiLayer: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: 'none' }}><Confetti f={f} at={at} cx={W / 2} cy={980} /></AbsoluteFill>;
};
