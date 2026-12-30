'use client';

// Hero de /mvp : la promesse (accompagnement technique) posée sur une règle des jours du projet.
// Le curseur parcourt le chantier à l'arrivée, le visiteur peut ensuite le promener (souris,
// doigt, flèches) et passer du Sprint (15 jours) au MVP complet (30 jours). Phases et cadence
// des versions = celles de la méthode (MethodScroll) ; pour le Sprint, la même méthode resserrée.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion';
import { ACCENT, ACCENT_INK, ACCENT_SOFT, DISPLAY, EASE, FAINT, INK, LINE, MUTED, OFFERS } from './theme';

type Phase = { from: number; to: number; verb: string; what: string };
type Plan = { days: number; phases: Phase[]; versions: number[] };

const PLANS: Record<15 | 30, Plan> = {
  30: {
    days: 30,
    phases: [
      { from: 1, to: 5, verb: 'Cadrer', what: 'Atelier produit, parcours, rôle des agents, maquettes validées' },
      { from: 6, to: 20, verb: 'Construire', what: 'Une version fonctionnelle tous les 2 jours, vous testez' },
      { from: 21, to: 26, verb: 'Tester', what: 'Recette, évals de l\'IA sur des cas réels, mise en production' },
      { from: 27, to: 30, verb: 'Livrer', what: 'Landing en ligne, vidéo livrée, premiers utilisateurs' },
    ],
    versions: [6, 8, 10, 12, 14, 16, 18, 20],
  },
  15: {
    days: 15,
    phases: [
      { from: 1, to: 3, verb: 'Cadrer', what: 'Le cœur du produit, les agents et les priorités' },
      { from: 4, to: 10, verb: 'Construire', what: 'Une version fonctionnelle tous les 2 jours, vous testez' },
      { from: 11, to: 13, verb: 'Tester', what: 'Recette, évals de l\'IA, télémétrie branchée' },
      { from: 14, to: 15, verb: 'Livrer', what: 'Entre les mains de vos premiers utilisateurs' },
    ],
    versions: [4, 6, 8, 10],
  },
};

function caption(plan: Plan, day: number) {
  if (day >= plan.days) return { title: 'En ligne', detail: 'Code source et accès remis à votre nom' };
  const v = plan.versions.indexOf(day);
  const phase = plan.phases.find(p => day >= p.from && day <= p.to) ?? plan.phases[0];
  if (v >= 0) return { title: `Version ${v + 1} livrée`, detail: 'Vous la testez, on ajuste dans la foulée' };
  return { title: phase.verb, detail: phase.what };
}

export default function HeroBuild({ ready, cta, price, onPrice }: {
  ready: boolean;
  cta: React.ReactNode;
  price: (offer: (typeof OFFERS)[number], promo?: boolean) => string;
  onPrice: () => void;
}) {
  const [format, setFormat] = useState<15 | 30>(30);
  const plan = PLANS[format];
  const offer = OFFERS.find(o => o.days === format) ?? OFFERS[OFFERS.length - 1];

  // Jour courant en continu (le curseur glisse), arrondi pour les textes.
  const pos = useMotionValue(plan.days);
  const [day, setDay] = useState(plan.days);
  useMotionValueEvent(pos, 'change', v => setDay(Math.max(1, Math.min(plan.days, Math.round(v)))));
  const daysRef = useRef(plan.days);
  const left = useTransform(pos, v => {
    const n = daysRef.current;
    return `${((Math.max(1, Math.min(n, v)) - 0.5) / n) * 100}%`;
  });

  const anim = useRef<ReturnType<typeof animate> | null>(null);
  const run = (to: number, opts: { from?: number; duration?: number } = {}) => {
    anim.current?.stop();
    if (opts.from !== undefined) pos.set(opts.from);
    anim.current = animate(pos, to, { duration: opts.duration ?? 0.6, ease: EASE });
  };

  // Parcours d'arrivée, une fois le loader parti.
  const played = useRef(false);
  useEffect(() => {
    if (!ready || played.current) return;
    played.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    run(plan.days, { from: 1, duration: 2.6 });
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const switchTo = (f: 15 | 30) => {
    if (f === format) return;
    daysRef.current = PLANS[f].days;
    setFormat(f);
    pos.set(1);
    setDay(1);
    requestAnimationFrame(() => run(PLANS[f].days, { duration: 1.4 }));
  };

  const ruler = useRef<HTMLDivElement>(null);
  const dayAt = (clientX: number) => {
    const r = ruler.current?.getBoundingClientRect();
    if (!r) return plan.days;
    return Math.max(1, Math.min(plan.days, Math.ceil(((clientX - r.left) / r.width) * plan.days)));
  };
  const scrubbing = useRef(false);
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (e.key === 'Home') { e.preventDefault(); run(1, { duration: 0.4 }); return; }
    if (e.key === 'End') { e.preventDefault(); run(plan.days, { duration: 0.4 }); return; }
    if (!step) return;
    e.preventDefault();
    run(Math.max(1, Math.min(plan.days, day + step)), { duration: 0.25 });
  };

  const cap = caption(plan, day);
  const ticks = useMemo(() => Array.from({ length: plan.days }, (_, i) => i + 1), [plan.days]);
  const labelled = (d: number) => d === 1 || d % 5 === 0 || d === plan.days;
  const done = day >= plan.days;

  return (
    <div className="hb">
      <div className="hb-top">
        <h1 className="hb-title" style={{ fontFamily: DISPLAY }}>
          <span className="hb-line hb-lead" style={{ animationDelay: '.05s' }}>Vous avez une idée d’appli.</span>
          <span className="hb-line" style={{ animationDelay: '.13s' }}>On gère</span>
          <span className="hb-line" style={{ animationDelay: '.21s' }}>
            <span style={{ color: ACCENT_INK }}>la technique.</span>
          </span>
        </h1>

        <div className="hb-side mvp-rise" style={{ animationDelay: '.45s' }}>
          <p style={{ fontSize: 'clamp(16px, 1.6vw, 18px)', lineHeight: 1.6, color: MUTED, margin: 0 }}>
            Dans <strong style={{ color: INK }}>{format} jours</strong>, vos premiers utilisateurs pourront {format === 15 ? 'tester la fonction clé de votre application' : 'utiliser votre SaaS ou votre application mobile en ligne'}.
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.5, margin: 0 }}>
            Un seul interlocuteur pilote le projet avec vous. On fixe le prix et le périmètre avant de commencer. Pendant le développement, vous testez une nouvelle version tous les deux jours.
          </p>
          <div className="hb-cta">
            {cta}
            <button type="button" onClick={onPrice} className="hb-price" aria-label={`Voir l'offre ${offer.name}`}>
              <span style={{ fontSize: 13, color: MUTED }}>{offer.name}</span>
              <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', color: INK }}>{price(offer)}&nbsp;HT</span>
                {price(offer) !== price(offer, false) && <s style={{ fontSize: 14, color: FAINT }}>{price(offer, false)}</s>}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="hb-board mvp-rise" style={{ animationDelay: '.6s' }}>
        <div className="hb-head">
          <div role="radiogroup" aria-label="Durée du projet" className="hb-seg">
            {([15, 30] as const).map(f => (
              <button key={f} type="button" role="radio" aria-checked={format === f} onClick={() => switchTo(f)} className={format === f ? 'on' : ''}>
                {f} jours
              </button>
            ))}
          </div>
          <div aria-live="polite" className="hb-cap">
            <span style={{ fontWeight: 600, color: INK, fontVariantNumeric: 'tabular-nums' }}>Jour {day}</span>
            <span aria-hidden style={{ color: FAINT }}>·</span>
            <span style={{ fontWeight: 600, color: done ? ACCENT_INK : INK }}>{cap.title}</span>
            <span className="hb-cap-detail" style={{ color: MUTED }}>{cap.detail}</span>
          </div>
        </div>

        <div
          ref={ruler}
          className="hb-ruler"
          role="slider"
          tabIndex={0}
          aria-label="Jour du projet"
          aria-valuemin={1}
          aria-valuemax={plan.days}
          aria-valuenow={day}
          aria-valuetext={`Jour ${day} : ${cap.title}`}
          onKeyDown={onKey}
          onPointerDown={e => { scrubbing.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); run(dayAt(e.clientX), { duration: 0.25 }); }}
          onPointerMove={e => { if (scrubbing.current || e.pointerType === 'mouse') run(dayAt(e.clientX), { duration: 0.25 }); }}
          onPointerUp={() => { scrubbing.current = false; }}
          onPointerLeave={e => { if (e.pointerType === 'mouse') run(plan.days, { duration: 0.9 }); }}
          style={{ gridTemplateColumns: `repeat(${plan.days}, 1fr)` }}
        >
          {/* versions livrées */}
          {ticks.map(d => {
            const v = plan.versions.includes(d);
            return (
              <span key={`v${d}`} className="hb-ver" style={{ gridColumn: d, gridRow: 1 }}>
                {v && <span className="hb-dot" style={{ background: d <= day ? ACCENT : '#fff', borderColor: d <= day ? ACCENT : '#D4D4DA' }} />}
                {d === plan.days && <span className="hb-flag" style={{ background: done ? ACCENT : '#fff', color: done ? '#fff' : MUTED, borderColor: done ? ACCENT : LINE }}>En ligne</span>}
              </span>
            );
          })}
          {/* graduations */}
          {ticks.map(d => (
            <span key={`t${d}`} className="hb-tick" style={{ gridColumn: d, gridRow: 2 }}>
              <span style={{ height: labelled(d) ? 18 : 9, background: d <= day ? INK : '#D4D4DA' }} />
              {labelled(d) && <em style={{ color: d <= day ? INK : FAINT }}>{d}</em>}
            </span>
          ))}
          {/* phases */}
          {plan.phases.map(p => {
            const active = day >= p.from && day <= p.to;
            return (
              <span key={p.verb} className="hb-phase" style={{ gridColumn: `${p.from} / ${p.to + 1}`, gridRow: 3, background: active ? ACCENT_SOFT : '#F2F2F4', color: active ? ACCENT_INK : MUTED }}>
                <span>{p.verb}</span>
              </span>
            );
          })}
          <motion.span aria-hidden className="hb-cursor" style={{ left }} />
        </div>
        <p className="hb-legend">
          <span className="hb-dot" style={{ position: 'static', background: ACCENT, borderColor: ACCENT }} /> une version à tester tous les 2 jours
          <span className="hb-hint">Glissez sur la règle pour suivre le projet</span>
        </p>
      </div>
    </div>
  );
}

export const HERO_BUILD_CSS = `
  .hb { max-width: 1120px; margin: 0 auto; }
  .hb-top { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 56px; align-items: end; }
  .hb-title { font-weight: 600; font-size: clamp(min(12vw, 3.2rem), 6.6vw, 5.8rem); line-height: .94; letter-spacing: -0.045em; color: ${INK}; margin: 0; }
  .hb-line { display: block; animation: mvp-rise .9s cubic-bezier(.22,1,.36,1) backwards; }
  .hb-lead { font-size: .34em; line-height: 1.15; letter-spacing: -0.03em; margin-bottom: .28em; white-space: nowrap; }
  .hb-line:last-child { white-space: nowrap; }
  .hb-side { display: flex; flex-direction: column; gap: 18px; padding-bottom: 6px; }
  .hb-cta { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 24px; }
  .hb-price { display: inline-flex; flex-direction: column; align-items: flex-start; gap: 2px; background: none; border: none; padding: 0 0 0 20px; border-left: 1px solid ${LINE}; cursor: pointer; transition: opacity .2s; text-align: left; }
  .hb-price:hover { opacity: .7; }
  .hb-board { margin-top: 56px; padding: 22px 24px 18px; border-radius: 22px; background: #fff; border: 1px solid ${LINE}; box-shadow: 0 1px 2px rgba(16,16,20,.04), 0 24px 60px rgba(16,16,20,.06); }
  .hb-head { display: flex; align-items: center; gap: 20px; margin-bottom: 26px; min-height: 36px; }
  .hb-seg { display: inline-flex; padding: 3px; border-radius: 11px; background: #F2F2F4; flex-shrink: 0; }
  .hb-seg button { border: none; background: none; padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; color: ${MUTED}; cursor: pointer; transition: background .2s, color .2s, box-shadow .2s; }
  .hb-seg button.on { background: #fff; color: ${INK}; box-shadow: 0 1px 3px rgba(16,16,20,.1); }
  .hb-cap { display: flex; align-items: baseline; gap: 8px; font-size: 14px; min-width: 0; white-space: nowrap; overflow: hidden; }
  .hb-cap-detail { overflow: hidden; text-overflow: ellipsis; }
  .hb-ruler { position: relative; display: grid; grid-template-rows: 22px 40px 34px; row-gap: 6px; cursor: ew-resize; touch-action: pan-y; outline: none; border-radius: 10px; user-select: none; }
  .hb-ruler:focus-visible { box-shadow: 0 0 0 3px ${ACCENT_SOFT}; }
  .hb-ver { position: relative; display: flex; justify-content: center; align-items: center; }
  .hb-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; border: 1.5px solid; transition: background .25s, border-color .25s; }
  .hb-flag { position: absolute; right: calc(50% + 7px); bottom: 0; padding: 3px 9px; border-radius: 7px; border: 1px solid; font-size: 11px; font-weight: 600; white-space: nowrap; transition: background .3s, color .3s, border-color .3s; }
  .hb-tick { display: flex; flex-direction: column; align-items: center; gap: 5px; }
  .hb-tick > span { width: 1.5px; border-radius: 1px; transition: background .2s; }
  .hb-tick em { font-style: normal; font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums; transition: color .2s; }
  .hb-phase { display: flex; align-items: center; margin: 0 2px; padding: 0 10px; border-radius: 8px; font-size: 12.5px; font-weight: 600; overflow: hidden; white-space: nowrap; transition: background .3s, color .3s; }
  .hb-phase span { overflow: hidden; text-overflow: ellipsis; }
  .hb-cursor { position: absolute; top: -4px; bottom: -4px; width: 2px; margin-left: -1px; border-radius: 2px; background: ${ACCENT}; pointer-events: none; box-shadow: 0 0 0 3px rgba(121,103,255,.15); }
  .hb-legend { display: flex; align-items: center; gap: 8px; margin: 16px 0 0; font-size: 12.5px; color: ${MUTED}; }
  .hb-hint { margin-left: auto; color: ${FAINT}; }
  @media (max-width: 900px) {
    .hb-top { grid-template-columns: 1fr; gap: 28px; }
    .hb-board { margin-top: 40px; padding: 18px 16px 14px; }
    .hb-head { flex-direction: column; align-items: flex-start; gap: 12px; }
    .hb-cap { flex-wrap: wrap; white-space: normal; }
    .hb-cap-detail { flex-basis: 100%; }
    .hb-hint { display: none; }
    .hb-phase { padding: 0 6px; font-size: 11px; }
  }
  @media (max-width: 520px) { .hb-price { padding-left: 0; border-left: none; } .hb-tick em { font-size: 10px; } }
  @media (prefers-reduced-motion: reduce) { .hb-line { animation: none; } }
`;
