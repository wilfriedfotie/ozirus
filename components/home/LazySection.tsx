'use client';

/**
 * Chargement par section de la home : seul le héros est dans le bundle de départ.
 *   - Le carrousel Secteurs et le stepper Ozirus OS sont des chunks séparés (next/dynamic, cf.
 *     app/page.tsx), préchargés quand le navigateur est inactif (jamais sur connexion lente) et
 *     montés quand leur section approche de l'écran (`NearView`).
 *   - En attendant, un squelette aux mêmes dimensions tient la place : aucun saut de mise en page,
 *     et le mode paginé (usePagedScroll) mesure des sections à leur taille finale.
 *   - Les sections hors écran ne sont pas dessinées (`content-visibility: auto`, globals.css).
 */
import { useEffect, useRef, useState } from 'react';
import { isSlowNetwork } from '@/app/mvp/scroll';

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/** Télécharge des modules pendant un temps mort du navigateur (pas en économie de données / 3G). */
export function useIdlePrefetch(loaders: (() => Promise<unknown>)[], key = '') {
  useEffect(() => {
    if (isSlowNetwork()) return;
    const run = () => loaders.forEach(load => load().catch(() => {}));
    const w = window as IdleWindow;
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 4000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(run, 2500);
    return () => window.clearTimeout(t);
    // les loaders sont des constantes du module appelant ; `key` change quand leur liste change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/** Monte `children` quand la zone arrive à moins d'un écran et demi ; avant, affiche `fallback`. */
export function NearView({ children, fallback, margin = '150% 0px' }: { children: React.ReactNode; fallback: React.ReactNode; margin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (!('IntersectionObserver' in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [near, margin]);
  return <div ref={ref}>{near ? children : fallback}</div>;
}

/** Réserve les deux colonnes de la section métiers. */
export function CarouselSkeleton() {
  return (
    <div className="ozh-skel-car" aria-hidden>
      <div className="ozh-skel ozh-skel-card" />
      <div className="ozh-skel ozh-skel-card" />
    </div>
  );
}

/** Place du stepper Ozirus OS : même grille, l'intro (texte réel, indexable) et 6 étapes grisées. */
export function StepperSkeleton({ intro }: { intro?: React.ReactNode }) {
  return (
    <div className="ozh-step" aria-busy>
      <div className="ozh-step-stage">
        <div className="ozh-skel ozh-skel-phone" aria-hidden />
      </div>
      <div className="ozh-step-side">
        {intro && <div className="ozh-step-intro">{intro}</div>}
        <div aria-hidden style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="ozh-skel" style={{ height: 22, width: `${78 - i * 5}%`, borderRadius: 8 }} />)}
        </div>
      </div>
    </div>
  );
}
