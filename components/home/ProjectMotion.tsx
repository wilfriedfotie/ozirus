import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { Region } from '@/lib/currency';
import { EndArt, projectArt } from './projectArt';
import styles from './ProjectMotion.module.css';

/**
 * Mini motion muet d'un chantier, 100 % code : quatre plans illustrés (projectArt.tsx) sur les faces d'un volume 3D qui fait un tour
 * complet (4 × 90° = 360°) et s'arrête sur l'appel à l'action. L'histoire se lit sans son.
 * Sans animation (mouvement réduit), les plans se parcourent avec les barres du haut.
 */
const LINES: Record<string, string[]> = {
  YAKA: ['Le téléphone sonne. Personne ne décroche.', 'Avec YAKA, le client écrit.', 'Il paie dans la conversation.', 'La cuisine reçoit une commande claire.'],
  Hazinance: ['Votre argent est éparpillé.', 'Hazinance réunit tout.', 'L’agent repère le bon moment.', 'Vous dites oui. Votre projet avance.'],
  Ozia: ['Le soir, une demande arrive.', 'Ozia retrouve le dossier et vos tarifs.', 'Le devis s’écrit pendant la nuit.', 'Le matin, vous relisez et vous envoyez.'],
  'Ozirus OS': ['Internet coupe.', 'Vous continuez à vendre.', 'Le stock se met à jour.', 'L’IA vous prévient avant la rupture.'],
};

type Props = { name: string; surface: string; accent: string; region: Region; onClose: () => void; onContact: () => void };

export default function ProjectMotion({ name, surface, accent, region, onClose, onContact }: Props) {
  const closer = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const list = LINES[name];
  const art = useMemo(() => projectArt(name, region), [name, region]);
  const ended = step === list.length;

  useEffect(() => { closer.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const go = (index: number) => { setPaused(false); setStep(index); };

  return (
    <div className={styles.motion} role="group" aria-label={`${name} expliqué en 15 secondes, sans son`}
      data-paused={paused ? '' : undefined} style={{ '--surface': surface, '--step': step } as CSSProperties}>
      <div className={styles.world}>
        {list.map((line, i) => {
          // au bout du tour, la première face revient de face avec l'appel à l'action
          const last = ended && i === 0;
          const front = last || step === i;
          return (
            <div key={i} className={styles.face} data-play={front ? '' : undefined} inert={!front} style={{ '--face': i } as CSSProperties}>
              <svg key={last ? 'end' : 'shot'} className={styles.art} viewBox="0 0 400 260" aria-hidden>{last ? <EndArt accent={accent} /> : art[i]}</svg>
              <div className={styles.text}>
                <p aria-live="polite">{last ? 'Et si on faisait le vôtre ?' : line}</p>
                {last && (
                  <div className={styles.actions}>
                    <button type="button" className={styles.cta} onClick={onContact}>Parler de mon projet <ArrowUpRight size={17} aria-hidden /></button>
                    <button type="button" className={styles.again} onClick={() => go(0)}><RotateCcw size={16} aria-hidden /> Revoir</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.top}>
        {list.map((line, i) => (
          <button type="button" key={line} className={styles.segment} aria-label={`Plan ${i + 1} sur ${list.length}`}
            aria-current={step === i ? 'step' : undefined} onClick={() => go(i)}>
            <span data-state={i < step ? 'done' : i === step ? 'now' : undefined}>
              <i key={step} onAnimationEnd={() => setStep(i + 1)} />
            </span>
          </button>
        ))}
        {!ended && (
          <button type="button" className={`${styles.round} ${styles.pause}`} onClick={() => setPaused(p => !p)} aria-label={paused ? 'Reprendre' : 'Mettre en pause'}>
            {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
          </button>
        )}
        <button type="button" ref={closer} className={styles.round} onClick={onClose} aria-label="Fermer l’explication"><X size={18} aria-hidden /></button>
      </div>
    </div>
  );
}
