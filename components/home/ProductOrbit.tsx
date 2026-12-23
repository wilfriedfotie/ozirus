'use client';

/**
 * Section « Projet IA » de la home : quatre cartes (mobile, SaaS, automatisation, desktop)
 * disposées sur un cercle en 3D, qui tournent et passent les unes devant les autres. Au premier plan,
 * l'appareil est montré seul ; en arrière-plan il est posé dans un conteneur (`BOX`), avec un écran de la démo de la landing /mvp (ShowcaseDevice),
 * ou le workflow d'AutomationFlow pour l'automatisation. L'écran de la
 * carte au premier plan se joue (progress 0 → 1) à chaque fois qu'elle arrive devant.
 * Pause au survol, hors écran et en mouvement réduit (cartes figées, écrans à leur état final).
 */
import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { SHOWCASE_DESIGN, ShowcaseDevice, type ShowcaseProduct } from '@/app/mvp/ProductExperience';
import AutomationFlow, { AUTOMATION_H, AUTOMATION_W } from './AutomationFlow';

type CardDef = { visual: ShowcaseProduct | 'automation'; step: number; title: string; tab: string; hold?: number };
const CARDS: CardDef[] = [
  // Onboarding complet (splash + 3 pages) : ~2 s par page, un peu plus vif que la démo /mvp.
  { visual: 'mobile', step: 0, title: 'Application mobile iOS et Android', tab: 'App mobile', hold: 7800 },
  { visual: 'web', step: 0, title: 'Application web avec une IA entraînée sur vos données', tab: 'Web' },
  { visual: 'automation', step: 0, title: 'Automatisation : une commande traitée de bout en bout', tab: 'Automatisation' },
  { visual: 'desktop', step: 2, title: 'Application desktop, même hors ligne', tab: 'App desktop' },
];
const N = CARDS.length;
const STEP_DEG = 360 / N;
const HOLD = 4200; // temps passé par une carte au premier plan, en ms (sauf `hold` propre à la carte)
const holdOf = (i: number) => CARDS[i].hold ?? HOLD;

// Conteneur des visuels en arrière-plan (style ici plutôt qu'en CSS global : suit la carte).
const BOX: React.CSSProperties = {
  position: 'absolute', inset: 0, borderRadius: 28, background: '#F4F3FA', border: '1px solid #E4E1F2',
  boxShadow: '0 0 0 4px #fff, 0 24px 50px -24px rgba(30,20,90,.4)',
};
const PAD = 16; // marge du visuel dans son conteneur

// Le visuel de devant occupe toute la scène ; ceux de derrière sont nettement plus petits et pâles.
function Card({ i, rot, progress, active, W, H }: { i: number; rot: MotionValue<number>; progress: MotionValue<number>; active: boolean; W: number; H: number }) {
  const c = CARDS[i];
  // Position sur le cercle : angle 0 = devant. Profondeur → échelle, flou, opacité, z-index.
  const angle = useTransform(rot, r => ((i * STEP_DEG + r) * Math.PI) / 180);
  const x = useTransform(angle, a => Math.sin(a) * W * 0.4);
  const depth = useTransform(angle, a => (Math.cos(a) + 1) / 2); // 1 = devant, 0 = derrière
  const y = useTransform(depth, d => (1 - d) * -H * 0.06);
  const scale = useTransform(depth, d => 0.4 + d * d * 0.6);
  const rotateY = useTransform(angle, a => Math.sin(a) * -24);
  const zIndex = useTransform(depth, d => Math.round(d * 100));
  const filter = useTransform(depth, d => `blur(${((1 - d) * 3).toFixed(2)}px)`);
  const opacity = useTransform(depth, d => 0.5 + d * 0.5);
  // Conteneur (carte claire) : visible dès que le visuel quitte le premier plan, absent devant.
  const boxOpacity = useTransform(depth, d => Math.min(1, Math.max(0, (0.97 - d) * 4)));

  const { w, h } = c.visual === 'automation' ? { w: AUTOMATION_W, h: AUTOMATION_H } : SHOWCASE_DESIGN[c.visual];
  const fit = Math.min((W - 2 * PAD) / w, (H - 2 * PAD) / h);
  return (
    <motion.div className="ozh-orbit-card" style={{ width: W, height: H, x, y, scale, rotateY, zIndex, filter, opacity }} aria-hidden={!active} aria-label={c.title}>
      <motion.div aria-hidden style={{ ...BOX, opacity: boxOpacity }} />
      {/* l'appareil seul, centré et mis à l'échelle de la zone */}
      <div style={{ width: w, height: h, transform: `scale(${fit})`, transformOrigin: '50% 50%', position: 'absolute', left: '50%', top: '50%', marginLeft: -w / 2, marginTop: -h / 2 }}>
        {c.visual === 'automation'
          ? <AutomationFlow progress={progress} />
          : <ShowcaseDevice product={c.visual} step={c.step} progress={progress} />}
      </div>
    </motion.div>
  );
}

export default function ProductOrbit() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  // Taille de la scène (largeur de la colonne × hauteur dispo) : le visuel de devant la remplit.
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ W: 0, H: 0 });
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ W: e.contentRect.width, H: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const rot = useMotionValue(0);
  const [front, setFront] = useState(0);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(false);
  // Un progress par carte : seul celui de la carte de devant se joue.
  const p0 = useMotionValue(1), p1 = useMotionValue(1), p2 = useMotionValue(1), p3 = useMotionValue(1);
  const progress = [p0, p1, p2, p3]; // une entrée par carte de CARDS

  // Angle visé, tenu à part : la carte `i` est devant quand l'angle vaut -i × STEP_DEG (à 360° près).
  // On part toujours de la cible précédente, jamais de rot.get() : un clic pendant que le cercle
  // tourne encore décalerait sinon le cercle d'un cran (la carte affichée ne serait plus l'onglet).
  const target = useRef(0);
  const spinTo = (i: number, dir: 1 | -1) => {
    const cur = target.current;
    const base = -i * STEP_DEG;
    // plus proche angle équivalent à `base` dans le sens demandé
    let next = base + Math.round((cur - base) / 360) * 360;
    if (dir < 0 && next >= cur) next -= 360;
    if (dir > 0 && next <= cur) next += 360;
    if (Math.abs(next - cur) > 360) next += dir < 0 ? 360 : -360;
    target.current = next;
    animate(rot, next, { type: 'spring', stiffness: 70, damping: 16, mass: 1 });
    setFront(i);
  };

  useEffect(() => { setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);

  // Écran de la carte de devant : rejoué à chaque arrivée.
  useEffect(() => {
    if (reduced || !inView) return;
    const p = progress[front];
    p.set(0);
    const ctl = animate(p, 1, { duration: (holdOf(front) - 600) / 1000, ease: 'linear' });
    return () => ctl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [front, inView, reduced]);

  // Rotation : une carte avance d'un cran toutes les HOLD ms.
  useEffect(() => {
    if (reduced || !inView || hover) return;
    const id = setTimeout(() => spinTo((front + 1) % N, -1), holdOf(front));
    return () => clearTimeout(id);
  }, [front, inView, hover, reduced, rot]);

  // Clic sur un onglet : chemin le plus court vers la carte demandée.
  const goTo = (i: number) => {
    if (i === front) return;
    const diff = (i - front + N) % N; // crans vers l'avant
    spinTo(i, diff <= N / 2 ? -1 : 1);
  };

  return (
    <div ref={ref} className="ozh-orbit" style={{ height: 'auto' }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div ref={stageRef} className="ozh-orbit-stage" style={{ height: 'min(620px, calc(100vh - 210px))', transform: 'none' }}>
        {size.W > 0 && CARDS.map((_, i) => <Card key={i} i={i} rot={rot} progress={progress[i]} active={i === front} W={size.W} H={size.H} />)}
      </div>
      <div className="ozh-orbit-tabs" role="tablist" aria-label="Types de produit">
        {CARDS.map((c, i) => (
          <button key={c.title} role="tab" aria-selected={i === front} onClick={() => goTo(i)}>
            {c.tab}
          </button>
        ))}
      </div>
    </div>
  );
}
