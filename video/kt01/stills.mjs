import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const [out, ...frames] = process.argv.slice(2);
const B = process.env.B;
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id: 'Kt01', inputProps: { bgm: true }, browserExecutable: B });
for (const f of frames) {
  await renderStill({ composition: comp, serveUrl, output: `${out}/f${String(f).padStart(5, '0')}.jpg`, frame: +f, imageFormat: 'jpeg', jpegQuality: 70, browserExecutable: B, scale: 0.5, inputProps: { bgm: true } });
}
console.log('done', comp.durationInFrames);
