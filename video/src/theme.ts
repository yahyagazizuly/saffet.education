import { Easing } from 'remotion';
import { loadFont as loadSpace } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as loadManrope } from '@remotion/google-fonts/Manrope';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';

// Fonts mirror the site: Space Grotesk for Latin headings, Manrope for Cyrillic
// headings (Space Grotesk has no Cyrillic), Inter for body copy.
const space = loadSpace('normal', { weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext'] });
const manrope = loadManrope('normal', { weights: ['600', '700', '800'], subsets: ['cyrillic', 'latin'] });
const inter = loadInter('normal', { weights: ['400', '500', '600'], subsets: ['latin', 'latin-ext', 'cyrillic'] });

export const DISPLAY = `${space.fontFamily}, ${manrope.fontFamily}, sans-serif`;
export const SANS = `${inter.fontFamily}, sans-serif`;
export const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

// Site tokens (globals.css, data-brand="sky")
export const C = {
  brand: '#0a79c2',
  brandDark: '#0868a7',
  brandDeep: '#075a90',
  brandSoft: '#eaf6fe',
  glow: '#3aa6ee',
  night: '#06426b',
  ink: '#0b1630',
  muted: '#5d6470',
  line: '#e7e9ed',
  surface: '#f4f5f7',
  sun: '#ff9e1b',
  success: '#12895a',
  wa: '#25d366',
};

// Motion personality: "calm care" (education) nudged toward "friendly":
// ~30f main moves, soft ease-out, tiny overshoot only on landings.
export const EASE_OUT = Easing.bezier(0.22, 0.8, 0.3, 1);
export const EASE_INOUT = Easing.bezier(0.55, 0, 0.18, 1);
export const EASE_LAND = Easing.bezier(0.34, 1.32, 0.64, 1);

// 122 BPM grid measured on bgm.mp3 (phase 0.05s). One beat = 14.754f @30fps.
export const beatF = (n: number) => Math.round(1.5 + n * 14.754);
