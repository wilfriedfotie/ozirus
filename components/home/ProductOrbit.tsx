'use client';

/**
 * Section « Projet IA » de la home : quatre produits (mobile, SaaS, automatisation, desktop) sur une
 * orbite. Celui de devant est grand et se joue (progress 0 → 1) à chaque arrivée ; ses deux voisins
 * restent nets et entiers, posés derrière lui (au-dessus d'un écran large, de part et d'autre du
 * téléphone) ; le quatrième est caché. Ni conteneur, ni flou. Écrans de la démo /mvp (ShowcaseDevice),
 * ou workflow d'AutomationFlow. Pause au survol, hors écran et en mouvement réduit.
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

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const depthAt = (i: number, rot: number) => (Math.cos(((i * STEP_DEG + rot) * Math.PI) / 180) + 1) / 2; // 1 = devant, .5 = côté, 0 = derrière
const frontness = (i: number, rot: number) => clamp01((depthAt(i, rot) - 0.5) * 2);

const designOf = (i: number) => {
  const v = CARDS[i].visual;
  return v === 'automation' ? { w: AUTOMATION_W, h: AUTOMATION_H } : SHOWCASE_DESIGN[v];
};
const isTall = (i: number) => designOf(i).h > designOf(i).w;

const TUCK = 0.24; // part d'un voisin cachée derrière l'écran de devant

/** Échelle d'un visuel en position de voisin. */
const sideScale = (i: number, W: number, H: number) => {
  const { w, h } = designOf(i);
  return Math.min((W * 0.46) / w, Math.min(H * 0.42, W * 0.48) / h);
};

/** Tailles et positions de repos d'un visuel, devant et en voisin, pour une scène W × H. */
function layout(i: number, W: number, H: number) {
  const { w, h } = designOf(i);
  const side = sideScale(i, W, H);
  // Hauteur réservée au-dessus d'un écran large : celle de son voisin le plus haut.
  const rise = (1 - TUCK) * Math.max(...[(i + 1) % N, (i + N - 1) % N].map(j => designOf(j).h * sideScale(j, W, H)));
  // Le téléphone laisse voir ses deux voisins de chaque côté.
  const front = isTall(i) ? Math.min(H / h, (W * 0.5) / w) : Math.min(W / w, (H - rise) / h);
  return { side, front, frontY: isTall(i) ? 0 : rise / 2, frontTop: rise / 2 - (h * front) / 2, sideH: h * side, sideW: w * side };
}

function Card({ i, rot, progress, active, W, H }: { i: number; rot: MotionValue<number>; progress: MotionValue<number>; active: boolean; W: number; H: number }) {
  const c = CARDS[i];
  const { w, h } = designOf(i);
  const me = layout(i, W, H);

  const x = useTransform(rot, r => Math.sin(((i * STEP_DEG + r) * Math.PI) / 180) * (W - me.sideW) / 2);
  const y = useTransform(rot, r => {
    // Hauteur des voisins : elle dépend de ce qui est devant (écran large ou téléphone), en fondu.
    let sum = 0, acc = 0;
    for (let j = 0; j < N; j++) {
      const k = frontness(j, r);
      if (!k) continue;
      const l = layout(j, W, H);
      sum += k;
      acc += k * (isTall(j) ? -H * 0.06 : l.frontTop - me.sideH * (0.5 - TUCK));
    }
    return mix(sum ? acc / sum : 0, me.frontY, frontness(i, r));
  });
  const scale = useTransform(rot, r => mix(me.side, me.front, frontness(i, r)) * mix(0.8, 1, clamp01(depthAt(i, r) * 2)));
  // Léger pivot pendant le passage seulement : à l'arrêt, tout est de face.
  const rotateY = useTransform(rot, r => Math.sin(((i * STEP_DEG + r) * Math.PI) / 90) * -14);
  const zIndex = useTransform(rot, r => Math.round(depthAt(i, r) * 100));
  const opacity = useTransform(rot, r => clamp01((depthAt(i, r) - 0.15) / 0.3));

  return (
    <motion.div
      className="ozh-orbit-card"
      data-visual={c.visual}
      style={{ width: w, height: h, left: '50%', top: '50%', marginLeft: -w / 2, marginTop: -h / 2, willChange: 'auto', x, y, scale, rotateY, zIndex, opacity }}
      aria-hidden={!active}
      aria-label={c.title}
    >
      {c.visual === 'automation'
        ? <AutomationFlow progress={progress} />
        : <ShowcaseDevice product={c.visual} step={c.step} progress={progress} />}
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
    // En partant, l'écran file à son état final : un voisin n'est jamais figé en plein fondu.
    return () => { ctl.stop(); animate(p, 1, { duration: 0.45, ease: 'easeOut' }); };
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
      <div ref={stageRef} className="ozh-orbit-stage" style={{ height: 'min(620px, calc(100vh - 210px), 118vw)', transform: 'none' }}>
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
