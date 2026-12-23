'use client';

/**
 * Hero de la home : le visiteur dit ce qui l'amène, sans fenêtre bloquante (le contenu reste visible et
 * lisible par les moteurs). Deux choix : « l'IA dans mon entreprise » → son métier (1 clic) → la page se
 * reconfigure (carrousel ouvert sur son secteur, démo Ozirus OS de son métier, messages de contact
 * pré-remplis) ; « faire développer mon application » → landing /mvp. Choix mémorisé (PROFILE_KEY), « Changer » pour revenir.
 * Sans choix, la home reste complète. Région : sélecteur du header (RegionSwitch), jamais demandée ici.
 */
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Building2, Rocket } from 'lucide-react';
import { track } from '@vercel/analytics';
import { useRegion } from '@/lib/currency';
import { CAROUSEL, carouselStory, kickerFor } from './sectorStory';

export const PROFILE_KEY = 'ozirus_home_profile';

export function readProfile(): string | null {
  try {
    const id = localStorage.getItem(PROFILE_KEY);
    return id && CAROUSEL.some(c => c.id === id) ? id : null;
  } catch { return null; }
}
export function saveProfile(id: string | null) {
  try { if (id) localStorage.setItem(PROFILE_KEY, id); else localStorage.removeItem(PROFILE_KEY); } catch { /* navigation privée */ }
}

/** Message pré-rempli du contact (modale, WhatsApp) quand le visiteur a donné son métier. */
export function sectorMessage(label: string | null) {
  return label
    ? `Bonjour Ozirus, je travaille dans le secteur « ${label} » et j’aimerais voir ce que l’IA peut changer pour mon activité.`
    : 'Bonjour Ozirus, je souhaiterais discuter d’un projet IA pour mon entreprise.';
}

/** Libellé du métier dans la région du visiteur (ex. finance : « Courtage » en Europe). */
export function useSectorLabel() {
  const region = useRegion();
  return (id: string) => kickerFor(id, region);
}

const EASE = [0.22, 1, 0.36, 1] as const;
const swap = {
  initial: false as const,
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

export default function HeroChoice({
  profile,
  onPick,
  onClear,
  onContact,
  onExplore,
  onGains,
}: {
  profile: string | null;
  onPick: (id: string) => void;
  onClear: () => void;
  onContact: (label: string) => void;
  onExplore: () => void;
  /** Afrique : mène à la page « Vos gains » (le marché découvre l'IA, on commence par l'argent). */
  onGains?: () => void;
}) {
  const [step, setStep] = useState<'ask' | 'sector'>('ask');
  const label = useSectorLabel();

  return (
    <div className="ozh-choice-wrap">
      <AnimatePresence mode="wait" initial={false}>
        {profile ? (
          <motion.div key="done" {...swap} className="ozh-choice-done">
            <p>
              Page adaptée à votre métier : <strong>{label(profile)}</strong>{' '}
              <button type="button" onClick={() => { onClear(); setStep('sector'); }}>Changer</button>
            </p>
            <div className="ozh-choice-actions">
              <button type="button" onClick={() => onContact(label(profile))} className="ozh-pill-btn ozh-pill-dark">
                Mon diagnostic gratuit <ArrowRight size={15} />
              </button>
              <button type="button" onClick={onExplore} className="ozh-pill-btn ozh-pill-light">
                Ce que l’IA change pour moi
              </button>
            </div>
          </motion.div>
        ) : step === 'ask' ? (
          <motion.div key="ask" {...swap}>
            <p className="ozh-choice-q">Qu’est-ce qui vous amène&nbsp;?</p>
            <div className="ozh-choice">
              <button
                type="button"
                className="ozh-choice-card ozh-choice-dark"
                onClick={() => { setStep('sector'); track('home_path', { path: 'business' }); }}
              >
                <Building2 size={20} aria-hidden />
                <span className="ozh-choice-t">Mettre l’IA dans mon entreprise</span>
                <span className="ozh-choice-s">Automatisations, assistants, gestion : adapté à votre métier</span>
                <ArrowRight size={18} className="ozh-choice-go" aria-hidden />
              </button>
              <Link href="/mvp" className="ozh-choice-card" onClick={() => track('home_path', { path: 'product' })}>
                <Rocket size={20} aria-hidden />
                <span className="ozh-choice-t">Faire développer mon application</span>
                <span className="ozh-choice-s">Mobile, web ou outil sur mesure : en ligne en 15 ou 30 jours, avec un expert technique à vos côtés</span>
                <ArrowRight size={18} className="ozh-choice-go" aria-hidden />
              </Link>
            </div>
            <button type="button" className="ozh-choice-skip" onClick={onGains ?? onExplore}>{onGains ? 'Combien l’IA peut me faire gagner ?' : 'Je préfère découvrir d’abord'}</button>
          </motion.div>
        ) : (
          <motion.div key="sector" {...swap}>
            <p className="ozh-choice-q">
              <button type="button" className="ozh-choice-back" onClick={() => setStep('ask')} aria-label="Retour"><ArrowLeft size={15} /></button>
              Votre métier&nbsp;?
            </p>
            <div className="ozh-chips-sector" role="list">
              {CAROUSEL.map((c, i) => (
                <motion.button
                  key={c.id}
                  type="button"
                  role="listitem"
                  initial={false}
                  animate={{ opacity: 1, y: 0, transition: { delay: i * 0.02, duration: 0.3, ease: EASE } }}
                  onClick={() => { onPick(c.id); setStep('ask'); }}
                >
                  <span style={{ background: carouselStory(c.id).glow }} aria-hidden />
                  {label(c.id)}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
