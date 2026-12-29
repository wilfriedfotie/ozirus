'use client';

/**
 * Miniature de la vidéo de présentation (/mvp), dans l'ADN Ozirus : fond #0A0A0A (pages sombres de la home),
 * et les vrais appareils / écrans de la démo /mvp (ShowcaseDevice) — pas d'image générée, aucun texte ajouté
 * (choix explicite). Composée en pixels « design » (1600 × 900) puis mise à l'échelle
 * de la scène vidéo, pour garder la même composition à toutes les tailles (la vidéo grandit au scroll).
 * Appareils et bouton lecture de VideoSection centrés.
 */
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { SHOWCASE_DESIGN, ShowcaseDevice } from './ProductExperience';

const W = 1600;
const H = 900;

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
  const macK = 1120 / mac.w;
  const phoneK = 660 / phone.h;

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
          <div style={{ position: 'absolute', left: 200, top: (H - mac.h * macK) / 2, width: mac.w, height: mac.h, transform: `scale(${macK})`, transformOrigin: '0 0' }}>
            <ShowcaseDevice product="web" step={1} progress={progress} />
          </div>
          <div style={{ position: 'absolute', left: 1090, top: 170, width: phone.w, height: phone.h, transform: `scale(${phoneK})`, transformOrigin: '0 0', filter: 'drop-shadow(0 40px 60px rgba(0,0,0,.6))' }}>
            <ShowcaseDevice product="mobile" step={2} progress={progress} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
