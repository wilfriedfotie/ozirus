'use client';

/**
 * Schéma du hero : le système complet du métier en un coup d'œil, 4 temps reliés
 * (vos clients → Ozia → c'est fait → vous pilotez), chacun avec ses outils et un exemple concret.
 * Tout est visible d'emblée (pas de lecture automatique), tout le texte est dans le HTML serveur.
 * Les détails de chaque étape restent dans la section « Comment ça marche » (AiArchitectureDiagram).
 */
import { motion } from 'framer-motion';
import { BarChart3, Check, MessageSquare } from 'lucide-react';
import type { ArchitectureStep } from '@/lib/sectors';
import s from './sectorExperience.module.css';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Le nom de la phase dit ce qui se passe pour le dirigeant, pas le jargon technique. */
const PHASE: Record<ArchitectureStep['phase'], { label: string; icon: typeof Check | null }> = {
  'Entrée': { label: 'Vos clients demandent', icon: MessageSquare },
  'Cerveau IA': { label: 'Ozia comprend', icon: null },
  'Exécution': { label: 'C’est fait', icon: Check },
  'Pilotage': { label: 'Vous voyez tout', icon: BarChart3 },
};

/** 1re étape dans les mots du métier : qui écrit, et pour quoi faire. */
const WHO: Record<string, string> = {
  commerce: 'Vos clients demandent',
  restaurant: 'Vos clients commandent',
  beaute: 'Vos clientes réservent',
  sante: 'Vos patients demandent',
  pharmacie: 'Vos patients envoient l’ordonnance',
  hotellerie: 'Les voyageurs demandent',
  immobilier: 'Les acheteurs se renseignent',
  btp: 'Le chantier et vos clients écrivent',
  formation: 'Les parents se renseignent',
  logistique: 'Les expéditeurs demandent',
  distribution: 'Vos revendeurs commandent',
  ecommerce: 'Vos clients achètent',
  agriculture: 'Le terrain fait remonter',
  garage: 'Vos clients déposent leur voiture',
  sport: 'Vos membres écrivent',
  evenementiel: 'Vos clients demandent',
  finance: 'Vos clients déposent leur dossier',
};

export default function HeroSchema({
  slug,
  steps,
  metrics,
}: {
  slug: string;
  steps: ArchitectureStep[];
  metrics: { value: string; label: string }[];
}) {
  return (
    <motion.figure
      className={s.schema}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
      aria-label="Comment l’IA s’intègre à votre activité, en 4 temps"
    >
      <ol className={s.schemaFlow}>
        {steps.map((st, i) => {
          const ph = PHASE[st.phase];
          const Icon = ph.icon;
          return (
            <motion.li
              key={st.id}
              className={s.schemaStep}
              data-brain={st.phase === 'Cerveau IA' ? '' : undefined}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.12, ease: EASE }}
            >
              <div className={s.schemaHead}>
                <span className={s.schemaIcon} aria-hidden>{Icon ? <Icon size={17} /> : <img src="/ozirus-mark.png" alt="" width={18} height={18} />}</span>
                <span className={s.schemaPhase}>{i + 1}. {st.phase === 'Entrée' ? WHO[slug] ?? ph.label : ph.label}</span>
              </div>
              <p className={s.schemaTitle}>{st.title}</p>
              <ul className={s.schemaTools}>
                {st.tools.map(t => <li key={t}>{t}</li>)}
              </ul>
              <div className={s.schemaSample}>
                <span>{st.liveSample.label}</span>
                {st.liveSample.content}
              </div>
            </motion.li>
          );
        })}
      </ol>
      <figcaption className={s.schemaMetrics}>
        {metrics.map(m => (
          <div key={m.label}>
            <strong>{m.value}</strong>
            <span>{m.label}</span>
          </div>
        ))}
      </figcaption>
    </motion.figure>
  );
}
