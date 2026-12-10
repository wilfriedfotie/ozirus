import { continueRender, delayRender, Easing, interpolate, spring, staticFile } from 'remotion';
import { loadFont } from '@remotion/google-fonts/DMSans';

// Charte Ozirus (identique au site : app/mvp/theme.ts).
export const FPS = 30;
export const INK = '#0E0E10';
export const BG = '#F4F4F5';
export const PAPER = '#FCFCFC';
export const MUTED = '#62626D';
export const FAINT = '#9A9AA5';
export const LINE = '#E4E4E8';
export const ACCENT = '#7967FF';
export const ACCENT_INK = '#5B47F5';
export const ACCENT_SOFT = '#EFECFF';
export const GREEN = '#22C55E';
export const RED = '#EF4444';
export const AMBER = '#F59E0B';
export const SKY = '#38BDF8';
export const NIGHT = '#0B0B0F';

const dm = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext'] });
export const SANS = `${dm.fontFamily}, sans-serif`;
export const DISPLAY = '"Clash Display", sans-serif';
export const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

// Clash Display (fichiers du site, copiés dans public/fonts).
const handle = delayRender('Clash Display');
Promise.all(
  [['ClashDisplay-Medium.woff2', '500'], ['ClashDisplay-Semibold.woff2', '600']].map(([file, weight]) => {
    const face = new FontFace('Clash Display', `url(${staticFile(`fonts/${file}`)}) format('woff2')`, { weight });
    return face.load().then(f => document.fonts.add(f));
  }),
).then(() => continueRender(handle)).catch(() => continueRender(handle));

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IN = Easing.bezier(0.64, 0, 0.78, 0);

// Progression 0 → 1 entre deux instants (secondes), avec la courbe de la marque.
export const prog = (t: number, from: number, dur = 0.5, easing = EASE) =>
  interpolate(t, [from, from + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

// Ressort (rebond léger) déclenché à `at` secondes.
export const pop = (t: number, at: number, stiffness = 180, damping = 16) =>
  spring({ frame: Math.max(0, (t - at) * FPS), fps: FPS, config: { stiffness, damping, mass: 0.8 } }) * (t >= at ? 1 : 0);

export const mix = (p: number, a: number, b: number) => a + (b - a) * p;
