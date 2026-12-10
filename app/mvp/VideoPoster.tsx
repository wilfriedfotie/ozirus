'use client';

/**
 * Miniature de la vidéo de présentation (/mvp), dans l'ADN Ozirus : fond #0A0A0A (pages sombres de la home),
 * titre en Clash Display, accent #A99DFF, vrai logo, et les vrais appareils / écrans de la démo /mvp
 * (ShowcaseDevice) — pas d'image générée. Composée en pixels « design » (1600 × 900) puis mise à l'échelle
 * de la scène vidéo, pour garder la même composition à toutes les tailles (la vidéo grandit au scroll).
 * Le bouton lecture de VideoSection se place sur les appareils (POSTER_PLAY_X), pas sur le titre.
 */
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { SHOWCASE_DESIGN, ShowcaseDevice } from './ProductExperience';
import { DISPLAY, OFFERS } from './theme';

const W = 1600;
const H = 900;
/** Abscisse du bouton lecture sur la miniature (centre des appareils), en % de la largeur. */
export const POSTER_PLAY_X = '66%';

export default function VideoPoster() {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setK(Math.max(el.clientWidth / W, el.clientHeight / H));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // écrans de la démo figés sur leur état final
  const progress = useMotionValue(1);
  const mac = SHOWCASE_DESIGN.web;
  const phone = SHOWCASE_DESIGN.mobile;
  const macK = 1000 / mac.w;
  const phoneK = 660 / phone.h;
  const [fast, slow] = [OFFERS[0].days, OFFERS[OFFERS.length - 1].days];

  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0A0A0A' }}>
      <motion.div
        variants={{ rest: { scale: 1 }, hover: { scale: 1.02 } }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <div
          style={{
            position: 'absolute', left: '50%', top: '50%', width: W, height: H,
            marginLeft: -W / 2, marginTop: -H / 2, transform: `scale(${k})`, visibility: k ? 'visible' : 'hidden',
            color: '#fff', fontFamily: 'var(--font-sans-loaded), sans-serif',
          }}
        >
          {/* appareils réels de la démo : MacBook (SaaS) et iPhone (app mobile) devant */}
          <div style={{ position: 'absolute', left: 700, top: 150, width: mac.w, height: mac.h, transform: `scale(${macK})`, transformOrigin: '0 0' }}>
            <ShowcaseDevice product="web" step={1} progress={progress} />
          </div>
          <div style={{ position: 'absolute', left: 1270, top: 250, width: phone.w, height: phone.h, transform: `scale(${phoneK})`, transformOrigin: '0 0', filter: 'drop-shadow(0 40px 60px rgba(0,0,0,.6))' }}>
            <ShowcaseDevice product="mobile" step={2} progress={progress} />
          </div>

          {/* logo */}
          <img src="/logo.png" alt="" style={{ position: 'absolute', left: 96, top: 84, height: 44, filter: 'brightness(0) invert(1)' }} />

          {/* titre */}
          <p style={{ position: 'absolute', left: 96, top: 270, margin: 0, fontFamily: DISPLAY, fontWeight: 600, fontSize: 104, lineHeight: 0.98, letterSpacing: '-0.035em' }}>
            Votre produit IA
            <br />
            en ligne en
            <br />
            <span style={{ color: '#A99DFF' }}>{fast} ou {slow} jours.</span>
          </p>

          {/* signature */}
          <div style={{ position: 'absolute', left: 96, bottom: 84, display: 'flex', alignItems: 'center', gap: 18 }}>
            <span style={{ width: 64, height: 64, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#7967FF', fontSize: 22, fontWeight: 700 }}>1:10</span>
            <span>
              <span style={{ display: 'block', fontSize: 26, fontWeight: 600 }}>Nouvelle génération ou classique</span>
              <span style={{ display: 'block', fontSize: 20, color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>Agents IA, MCP, télémétrie · avec un CTO partenaire</span>
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
