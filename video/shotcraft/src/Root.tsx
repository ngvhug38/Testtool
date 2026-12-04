import { Composition } from 'remotion';
import { Promo } from './Promo';
import { HkdPromo, HTOTAL } from './hkd/Hkd';
import { TOTAL } from './timeline';
import { W, H, FPS } from './theme';

export const Root: React.FC = () => (
  <>
  <Composition id="Promo" component={Promo} durationInFrames={TOTAL} fps={FPS} width={W} height={H}
    defaultProps={{ bgm: true }} />
  <Composition id="HkdPromo" component={HkdPromo} durationInFrames={HTOTAL} fps={FPS} width={W} height={H}
    defaultProps={{ bgm: true }} />
  </>
);
