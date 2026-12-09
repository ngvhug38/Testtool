import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { SHOTS, TOTAL, LEAD, shot } from './timeline';
import { CreamBG, Footer, Header, RedBG, clamp } from './parts';
import { OutroScene, OUTRO_LOCK } from './Scenes';
import { HookScene, CtxScene, CaseScene, DocsScene, WarnScene, HeadScene, ColsScene, FootScene, hookFrames, caseLandF, cueF, warnSlamF, formTapFrames, odoLockF } from './Tndn';

const RED_SCENES = ['hook', 'warn', 'outro'];

// ── SFX pin table: every `from` is relative to a shot
type Sfx = { from: number; src: string; volume: number; dur?: number; note: string };
const sfxTable = (): Sfx[] => {
  const t: Sfx[] = [];
  const hook = shot('hook');
  hookFrames().forEach((fr, i) => i > 0 && t.push({ from: hook.from + fr + 2, src: i === 2 ? 'impact-cine-big' : 'bass-hit-short', volume: i === 2 ? 0.7 : 0.26, dur: 40, note: `stomp ${i + 1}` }));
  t.push({ from: hook.from + cueF('hook', 4), src: 'whoosh-fast', volume: 0.4, note: 'paper rises' });
  for (const s of SHOTS) {
    if (s.id === 'hook' || s.id === 'outro') continue;
    t.push({ from: s.from, src: 'swoosh-quick', volume: 0.3, note: `enter ${s.id}` });
  }
  [0, 1, 2, 3, 4].forEach((n) => t.push({ from: shot(`c${n + 1}`).from + caseLandF(n) + 2, src: 'bass-hit-short', volume: 0.3, dur: 30, note: `case ${n + 1} lands` }));
  const docs = shot('docs');
  [1, 3].forEach((i) => t.push({ from: docs.from + cueF('docs', i), src: 'paper-slide', volume: 0.4, dur: 24, note: `doc card ${i}` }));
  t.push({ from: docs.from + cueF('docs', 8), src: 'bass-hit-short', volume: 0.3, dur: 30, note: 'one more condition' });
  const warn = shot('warn');
  warnSlamF().forEach((fr, i) => t.push({ from: warn.from + fr + (i ? 2 : -18), src: i ? 'impact-zoom-quick' : 'bass-hit-short', volume: i ? 0.5 : 0.35, dur: 30, note: `warn slam ${i + 1}` }));
  odoLockF().forEach((fr, i) => t.push({ from: warn.from + fr, src: i ? 'hit-fast-exciting' : 'switch-click-quick', volume: i ? 0.4 : 0.5, dur: 20, note: `odometer lock ${i + 1}` }));
  t.push({ from: shot('head').from + 12, src: 'riser-cine', volume: 0.12, dur: 40, note: 'scan sweep' });
  for (const id of ['head', 'cols', 'foot']) {
    const s = shot(id);
    t.push({ from: s.from + 4, src: 'paper-slide', volume: 0.3, dur: 20, note: `form ${id}` });
    if (id === 'cols') formTapFrames(id).forEach((fr) => t.push({ from: s.from + fr - 4, src: 'switch-tap', volume: 0.14, dur: 15, note: `tap ${id}` }));
  }
  const outro = shot('outro');
  t.push({ from: outro.from - 20, src: 'riser-cine', volume: 0.3, dur: 44, note: 'riser into lockup' });
  t.push({ from: outro.from + OUTRO_LOCK, src: 'impact-cine-big', volume: 0.85, dur: 90, note: 'lockup lands' });
  t.push({ from: outro.from + OUTRO_LOCK + 20, src: 'shimmer-sparkle-sweep', volume: 0.4, dur: 60, note: 'sparkle tail' });
  return t;
};
export const SFX = sfxTable();

const sceneFor = (s: (typeof SHOTS)[number]) => {
  if (s.id === 'hook') return <HookScene s={s} />;
  if (s.id === 'ctx') return <CtxScene s={s} />;
  if (/^c\d$/.test(s.id)) return <CaseScene s={s} n={Number(s.id[1]) - 1} />;
  if (s.id === 'docs') return <DocsScene s={s} />;
  if (s.id === 'warn') return <WarnScene s={s} />;
  if (s.id === 'head') return <HeadScene s={s} />;
  if (s.id === 'cols') return <ColsScene s={s} />;
  if (s.id === 'foot') return <FootScene s={s} />;
  return <OutroScene s={s} />;
};

export const Promo: React.FC<{ bgm: boolean }> = ({ bgm }) => {
  const f = useCurrentFrame();
  const cur = SHOTS.find((s) => f >= s.from && f < s.from + s.dur) ?? SHOTS[SHOTS.length - 1];
  const red = RED_SCENES.includes(cur.id);
  const i = SHOTS.indexOf(cur);
  const prev = SHOTS[i - 1];
  const prevRed = prev ? RED_SCENES.includes(prev.id) : red;
  const mix = prev && prevRed !== red ? interpolate(f - cur.from, [0, 10], [0, 1], clamp) : 1;
  const redOp = red ? mix : 1 - mix;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <CreamBG />
      <AbsoluteFill style={{ opacity: redOp }}><RedBG /></AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - redOp }}>
        <Header progress={i / (SHOTS.length - 1)} />
        <Footer />
      </AbsoluteFill>
      {SHOTS.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          {sceneFor(s)}
          <Sequence from={LEAD} name={`vo-${s.id}`}><Audio src={staticFile(`vo/${s.id}.mp3`)} volume={1} /></Sequence>
        </Sequence>
      ))}
      {SFX.map((x, k) => (
        <Sequence key={k} from={Math.max(0, x.from)} durationInFrames={x.dur ?? 45} name={`sfx ${x.note}`}>
          <Audio src={staticFile(`sfx/${x.src}.mp3`)} volume={(fr) => x.volume * interpolate(fr, [(x.dur ?? 45) - 10, (x.dur ?? 45)], [1, 0], clamp)} />
        </Sequence>
      ))}
      {bgm ? (
        <Audio src={staticFile('bgm/house-vibez.mp3')} loop
          volume={(fr) => interpolate(fr, [0, 20, TOTAL - 60, TOTAL], [0, 0.065, 0.065, 0], clamp)} />
      ) : null}
    </AbsoluteFill>
  );
};
