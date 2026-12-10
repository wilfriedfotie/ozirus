import React, { createContext, useContext } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ACCENT_INK, ACCENT_SOFT, DISPLAY, FPS, INK, LINE, prog, SANS, mix } from './theme';

// Temps absolu de la vidéo (en secondes) : les scènes se calent directement sur les mots de la voix off.
// Les minutages sont ceux de la première prise (« temps script ») ; la phrase « nouvelle génération » a
// été régénérée et insérée (voiceover-v2.mp3), plus longue : warp() convertit script → réel, unwarp()
// l'inverse. Entre CUT_A et CUT_B (script), le temps réel s'étire sur NEW_LEN secondes.
export const CUT_A = 27.8;
export const CUT_B = 31.12;
export const NEW_LEN = 5.35; // phrase régénérée (5,25 s) + 0,1 s de respiration
const SHIFT = NEW_LEN - (CUT_B - CUT_A);
export const warp = (s: number) => (s <= CUT_A ? s : s >= CUT_B ? s + SHIFT : CUT_A + ((s - CUT_A) * NEW_LEN) / (CUT_B - CUT_A));
export const unwarp = (r: number) => (r <= CUT_A ? r : r >= CUT_B + SHIFT ? r - SHIFT : CUT_A + ((r - CUT_A) * (CUT_B - CUT_A)) / NEW_LEN);
// Instant d'un mot de la phrase régénérée (temps dans le clip) exprimé en temps script.
export const ngAt = (clipTime: number) => unwarp(CUT_A + clipTime);
export const TOTAL = warp(68.5);

const TimeCtx = createContext(0);
export const useT = () => useContext(TimeCtx);

function SceneBody({ from, bg, children, enter }: { from: number; bg: string; children: React.ReactNode; enter: 'zoom' | 'cut' | 'wipe' }) {
  const frame = useCurrentFrame();
  const T = unwarp(warp(from) + frame / FPS);
  const p = enter === 'cut' ? 1 : prog(T, from, 0.45);
  const style: React.CSSProperties =
    enter === 'wipe'
      ? { clipPath: `inset(0 0 ${mix(p, 100, 0)}% 0)` }
      : { transform: `scale(${mix(p, 1.06, 1)})`, filter: `blur(${mix(p, 10, 0)}px)`, opacity: mix(p, 0, 1) };
  return (
    <TimeCtx.Provider value={T}>
      <AbsoluteFill style={{ background: bg, fontFamily: SANS, color: INK, overflow: 'hidden', ...style }}>{children}</AbsoluteFill>
    </TimeCtx.Provider>
  );
}

export function Scene({ from, to, bg, children, enter = 'zoom' }: { from: number; to: number; bg: string; children: React.ReactNode; enter?: 'zoom' | 'cut' | 'wipe' }) {
  return (
    <Sequence from={Math.round(warp(from) * FPS)} durationInFrames={Math.round(warp(to) * FPS) - Math.round(warp(from) * FPS)}>
      <SceneBody from={from} bg={bg} enter={enter}>{children}</SceneBody>
    </Sequence>
  );
}

export type W = { text: string; at: number; color?: string; pill?: boolean; br?: boolean; strike?: number };

// Titre cinétique : chaque mot remonte derrière un masque à l'instant où la voix le prononce.
export function Kinetic({ words, size = 120, weight = 600, color = INK, align = 'center', lineHeight = 1.02, style }: {
  words: W[]; size?: number; weight?: number; color?: string; align?: 'center' | 'left'; lineHeight?: number; style?: React.CSSProperties;
}) {
  const T = useT();
  return (
    <div style={{ fontFamily: DISPLAY, fontWeight: weight, fontSize: size, lineHeight, letterSpacing: '-0.02em', wordSpacing: '0.08em', color, textAlign: align, ...style }}>
      {words.map((w, i) => {
        const p = prog(T, w.at, 0.55);
        const strike = w.strike !== undefined ? prog(T, w.strike, 0.4) : 0;
        const inner = (
          <span style={{ display: 'inline-block', transform: `translateY(${mix(p, 105, 0)}%)`, opacity: p > 0 ? 1 : 0, color: w.color, position: 'relative' }}>
            {w.text}
            {w.strike !== undefined && (
              <span style={{ position: 'absolute', left: -6, right: -6, top: '54%', height: size * 0.07, background: '#EF4444', transform: `scaleX(${strike})`, transformOrigin: 'left', borderRadius: 99 }} />
            )}
          </span>
        );
        return (
          <React.Fragment key={i}>
            <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0.06em 0 0.14em', margin: '-0.06em 0 -0.14em' }}>
              {w.pill ? (
                <span style={{ display: 'inline-block', padding: '0 0.22em 0.04em', borderRadius: '0.26em', background: ACCENT_SOFT, color: ACCENT_INK, transform: `scale(${mix(prog(T, w.at, 0.5), 0.8, 1)})` }}>{inner}</span>
              ) : inner}
            </span>
            {w.br ? <br /> : <span style={{ display: 'inline-block', width: '0.26em' }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// Carte blanche de l'UI Ozirus.
export function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 28, boxShadow: '0 2px 4px rgba(16,16,20,0.04), 0 30px 80px rgba(16,16,20,0.12)', ...style }}>
      {children}
    </div>
  );
}

// Grain léger sur toute l'image (texture « film », jamais de dégradé décoratif).
export function Grain({ opacity = 0.06 }: { opacity?: number }) {
  const frame = useCurrentFrame();
  const seed = frame % 4;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity, mixBlendMode: 'multiply' }}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
}

// Petit libellé en capitales (numéro de question, rubrique).
export function Label({ children, at, color = '#9A9AA5', style }: { children: React.ReactNode; at: number; color?: string; style?: React.CSSProperties }) {
  const T = useT();
  const p = prog(T, at, 0.4);
  return (
    <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color, opacity: p, transform: `translateY(${mix(p, 14, 0)}px)`, ...style }}>
      {children}
    </div>
  );
}
