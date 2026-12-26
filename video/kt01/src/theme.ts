import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/be-vietnam-pro/800.css';
import '@fontsource/be-vietnam-pro/900.css';

// Design tokens lifted from the eTax Mobile UI (deep red chrome, white cards) + gold accent.
export const C = {
  red: '#A50E14',
  redDeep: '#6E060C',
  redMid: '#C2151D',
  gold: '#F5B700',
  goldSoft: '#FFE7A3',
  cream: '#FFF7EE',
  ink: '#2B1B17',
  grey: '#7A6560',
  white: '#FFFFFF',
};
export const FONT = "'Be Vietnam Pro', 'DejaVu Sans', sans-serif";
export const CHANNEL = 'Sếp Hưng Trùm Kiotviet';
export const W = 1080;
export const H = 1920;
export const FPS = 30;
// Motion tokens — "Professional & trustworthy" preset nudged toward friendly (pipeline stage 1 table)
export const EASE_IN = [0.25, 0.46, 0.45, 0.94] as const; // entrance
export const DUR = 22; // main entrance frames
