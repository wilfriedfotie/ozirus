'use client';

/**
 * Récap du matin d'Ozia (visiteurs hors Afrique, pendant de WhatsAppStory) : une fenêtre où s'empilent
 * les demandes arrivées pendant l'absence du dirigeant (e-mail, site, appel, avis, paiement…) et ce
 * qu'Ozia en a fait. Les compteurs suivent les lignes affichées ; la dernière attend « Valider »,
 * pressé ensuite pour montrer que la décision reste au dirigeant. Démarre à l'écran seulement ;
 * mouvement réduit = récap complet, sans animation.
 */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  CalendarDays, Check, CreditCard, FileText, Globe, Mail, MessageSquareText, Package, PhoneIncoming, Star,
  type LucideIcon,
} from 'lucide-react';
import type { OpsChannel, OpsEvent, OpsStory } from '@/lib/sectors/ozia';
import s from './sectorExperience.module.css';

const CHANNEL: Record<OpsChannel, { icon: LucideIcon; label: string }> = {
  mail: { icon: Mail, label: 'E-mail' },
  site: { icon: Globe, label: 'Site' },
  appel: { icon: PhoneIncoming, label: 'Appel' },
  agenda: { icon: CalendarDays, label: 'Agenda' },
  avis: { icon: Star, label: 'Avis' },
  paiement: { icon: CreditCard, label: 'Paiement' },
  doc: { icon: FileText, label: 'Dossier' },
  stock: { icon: Package, label: 'Stock' },
  sms: { icon: MessageSquareText, label: 'SMS' },
};

const STEP = 1300;
const PRESS = 1800;
const PAUSE_END = 5000;
const eur = (v: number) => `${new Intl.NumberFormat('fr-FR').format(v).replace(/ /g, ' ')} €`;

export default function OziaRecap({ story }: { story: OpsStory }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduced = useReducedMotion();
  const total = story.events.length;
  // étapes : 0…total lignes affichées, puis total + 1 = validation pressée
  const [step, setStep] = useState(reduced ? total + 1 : 0);

  useEffect(() => {
    if (reduced) { setStep(total + 1); return; }
    if (!inView) return;
    const d = step === 0 ? 700 : step < total ? STEP : step === total ? PRESS : PAUSE_END;
    const id = window.setTimeout(() => setStep(n => (n > total ? 0 : n + 1)), d);
    return () => window.clearTimeout(id);
  }, [step, inView, reduced, total]);

  const shown = story.events.slice(0, Math.min(step, total));
  const validated = step > total;
  const pending = shown.filter(e => e.validate && !validated).length;
  const cashed = shown.reduce((sum, e) => sum + (e.validate ? 0 : e.amount ?? 0), 0);

  return (
    <div ref={ref} className={s.ozia} role="img" aria-label={`Exemple : le récap qu’Ozia présente à ${story.owner}, ${story.business}`}>
      <div className={s.oziaBar}>
        <img src="/ozirus-mark.png" alt="" width={18} height={18} />
        <strong>Ozia</strong>
        <span className={s.oziaBiz}>{story.business}</span>
      </div>

      <div className={s.oziaHead}>
        <p className={s.oziaHello}>Bonjour {story.owner}.</p>
        <p className={s.oziaSince}>{story.since}, voici ce que j’ai fait.</p>
        <div className={s.oziaCounts}>
          <span><b>{shown.filter(e => !e.validate || validated).length}</b> traitées</span>
          <span><b>{eur(cashed)}</b> encaissés</span>
          <span className={pending ? s.oziaPending : undefined}><b>{pending}</b> à valider</span>
        </div>
      </div>

      <ul className={s.oziaList}>
        <AnimatePresence initial={false}>
          {shown.map(e => <Row key={e.at + e.title} e={e} validated={validated} />)}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function Row({ e, validated }: { e: OpsEvent; validated: boolean }) {
  const { icon: Icon, label } = CHANNEL[e.channel];
  const asks = !!e.validate;
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`${s.oziaRow}${asks ? ` ${s.oziaAsk}` : ''}`}
    >
      <span className={s.oziaIco} aria-hidden><Icon size={15} strokeWidth={1.9} /></span>
      <div className={s.oziaTxt}>
        <span className={s.oziaMeta}>{label} · {e.at}</span>
        <span className={s.oziaTitle}>{e.title}</span>
        <span className={s.oziaDid}>{e.did}</span>
        {asks && (
          <span className={s.oziaActions}>
            {validated ? (
              <span className={s.oziaDone}><Check size={14} strokeWidth={2.4} /> Validé par vous</span>
            ) : (
              <>
                <span className={s.oziaBtn}>{e.validate}</span>
                <span className={`${s.oziaBtn} ${s.oziaGhost}`}>Modifier</span>
              </>
            )}
          </span>
        )}
      </div>
      {e.amount != null && !asks && <span className={s.oziaAmt}>+{eur(e.amount)}</span>}
    </motion.li>
  );
}
