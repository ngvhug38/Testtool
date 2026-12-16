import React from 'react';
import { Composition } from 'remotion';
import { Main } from './Main';
import { TOTAL, FPS } from './timeline';

export const Root: React.FC = () => (
  <Composition id="KiotVietPremium" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{ sfx: true, music: true }} />
);
