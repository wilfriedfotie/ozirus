'use client';

/** Avant / Après (page sombre) : moments de la journée à gauche, les deux versions côte à côte à droite,
 *  puis le tableau comparatif (gardé en HTML pour le référencement). */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronDown, X } from 'lucide-react';
import type { BeforeAfterMoment, ComparisonRow } from '@/lib/sectors';
import s from './sectorExperience.module.css';

const COLS = ['Processus', 'Aujourd’hui', 'Avec l’IA', 'Ce que vous y gagnez'];

export default function BeforeAfterShowcase({
  subtitle,
  timeline,
  comparisonTable,
  afterLabel,
}: {
  subtitle: string;
  timeline: BeforeAfterMoment[];
  comparisonTable: ComparisonRow[];
  /** Titre de la carte « après » (selon la région du visiteur). */
  afterLabel: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <section id="avant-apres" className={`${s.section} ${s.bgDark}`}>
      <div className={s.container}>
        <div className={s.head}>
          <h2 className={s.h2}>
            Une journée type,
            <br />
            <span style={{ color: '#A99DFF' }}>avant et après.</span>
          </h2>
          <p className={s.lead}>{subtitle}</p>
        </div>

        <div className={s.baGrid}>
          <ul className={s.moments} role="tablist" aria-label="Moments de la journée">
            {timeline.map((t, i) => (
              <li key={t.time + t.label}>
                <button type="button" role="tab" aria-selected={i === active} className={s.momentBtn} onClick={() => setActive(i)}>
                  <span className={s.momentTime}>{t.time}</span>
                  <span className={s.momentLabel}>{t.label}</span>
                </button>
              </li>
            ))}
          </ul>

          {/* tous les moments restent dans le HTML (référencement) ; seul l'actif est affiché */}
          <div>
            {timeline.map((t, i) => (
              <motion.div
                key={t.time + t.label}
                className={s.baCompare}
                role="tabpanel"
                hidden={i !== active}
                initial={false}
                animate={i === active ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={`${s.baCard} ${s.baBefore}`}>
                  <span className={s.baLabel}>Aujourd’hui</span>
                  <div className={s.baOutcome}><X size={18} strokeWidth={2.6} aria-hidden /> {t.beforePain}</div>
                  <h3 className={s.baTitle}>{t.beforeTitle}</h3>
                  <p className={s.baText}>{t.beforeDesc}</p>
                </div>
                <div className={`${s.baCard} ${s.baAfter}`}>
                  <span className={s.baLabel}>{afterLabel}</span>
                  <div className={s.baOutcome}><Check size={18} strokeWidth={2.6} aria-hidden /> {t.afterGain}</div>
                  <h3 className={s.baTitle}>{t.afterTitle}</h3>
                  <p className={s.baText}>{t.afterDesc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <details className={`${s.more} ${s.moreDark}`}>
          <summary>Voir le comparatif complet, processus par processus <ChevronDown size={14} aria-hidden /></summary>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <caption>Le comparatif, processus par processus</caption>
            <thead>
              <tr>{COLS.map(c => <th key={c} scope="col">{c}</th>)}</tr>
            </thead>
            <tbody>
              {comparisonTable.map(r => (
                <tr key={r.process}>
                  <td>{r.process}</td>
                  <td data-label={COLS[1]}>{r.before}</td>
                  <td data-label={COLS[2]}>{r.after}</td>
                  <td data-label={COLS[3]}>{r.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </details>
      </div>
    </section>
  );
}
