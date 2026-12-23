'use client';

/**
 * Miniature de la vidéo de présentation (/mvp), volontairement légère : le SaaS et l'app mobile de la démo
 * (ShowcaseDevice), centrés, sans titre ni logo (le hero juste au-dessus dit déjà tout). Le bouton
 * lecture de VideoSection est au centre. Composée en pixels « design » (1600 × 900) puis mise à l'échelle.
 */
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { SHOWCASE_DESIGN, ShowcaseDevice } from './ProductExperience';

const W = 1600;
const H = 900;
const MAC_W = 1060;
const PHONE_H = 690;
/** Le téléphone déborde à droite du MacBook : l'ensemble est centré, pas le MacBook seul. */
const OVERHANG = 150;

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
  const macK = MAC_W / mac.w;
  const phoneK = PHONE_H / phone.h;
  const left = (W - MAC_W - OVERHANG) / 2;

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
            fontFamily: 'var(--font-sans-loaded), sans-serif',
          }}
        >
          <div style={{ position: 'absolute', left, top: (H - mac.h * macK) / 2, width: mac.w, height: mac.h, transform: `scale(${macK})`, transformOrigin: '0 0' }}>
            <ShowcaseDevice product="web" step={1} progress={progress} />
          </div>
          <div style={{ position: 'absolute', left: left + MAC_W + OVERHANG - phone.w * phoneK, top: 150, width: phone.w, height: phone.h, transform: `scale(${phoneK})`, transformOrigin: '0 0', filter: 'drop-shadow(0 40px 60px rgba(0,0,0,.6))' }}>
            <ShowcaseDevice product="mobile" step={2} progress={progress} />
          </div>
        </div>
      </motion.div>
      {/* voile : léger, pour que le bouton lecture ressorte sans cacher les produits */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,10,.22)' }} />
    </div>
  );
}
