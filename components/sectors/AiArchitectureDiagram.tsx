'use client';

/** Schéma du flux IA : 4 étapes numérotées sur un filet (même grammaire que le stepper de la home),
 *  pilotées par le visiteur — pas de lecture automatique. Le détail montre un exemple concret. */
import { useState } from 'react';
import { motion } from 'framer-motion';
import type { ArchitectureStep } from '@/lib/sectors';
import s from './sectorExperience.module.css';

export default function AiArchitectureDiagram({ title, subtitle, steps }: { title: string; subtitle: string; steps: ArchitectureStep[] }) {
  const [active, setActive] = useState(0);

  return (
    <section id="schema-ia" className={`${s.section} ${s.bgWhite}`}>
      <div className={s.container}>
        <div className={s.head}>
          <h2 className={s.h2}>{title}</h2>
          <p className={s.lead}>{subtitle}</p>
        </div>

        <ol
          className={s.flow}
          role="tablist"
          aria-label="Étapes du flux"
          onKeyDown={e => {
            if (e.key === 'ArrowRight') setActive(a => Math.min(a + 1, steps.length - 1));
            if (e.key === 'ArrowLeft') setActive(a => Math.max(a - 1, 0));
          }}
        >
          {steps.map((st, i) => (
            <li key={st.id}>
              <button
                type="button"
                role="tab"
                aria-selected={i === active}
                data-done={i < active ? '' : undefined}
                className={s.flowBtn}
                onClick={() => setActive(i)}
              >
                <span className={s.flowN}>{i + 1}</span>
                <span className={s.flowPhase}>{st.phase}</span>
                <span className={s.flowTitle}>{st.title}</span>
              </button>
            </li>
          ))}
        </ol>

        {/* toutes les étapes restent dans le HTML (référencement) ; seule l'active est affichée */}
        {steps.map((cur, i) => (
          <motion.div
            key={cur.id}
            role="tabpanel"
            className={s.flowDetail}
            hidden={i !== active}
            initial={false}
            animate={i === active ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.22 }}
          >
            <div>
              <p>{cur.description}</p>
              <div className={s.tools}>
                {cur.tools.map(t => <span key={t} className={s.tool}>{t}</span>)}
              </div>
            </div>
            <div className={s.sample}>
              <div className={s.sampleLabel}>{cur.liveSample.label}</div>
              <p>{cur.liveSample.content}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
