import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import type { Region } from '@/lib/currency';
import { CAROUSEL, FEATURED_SECTORS, kickerFor } from './sectorStory';
import { africaPhotos, sectorPhotos } from './sectorPhotos';
import styles from './SectorGains.module.css';

const gains: Record<string, [string, string]> = {
  commerce: ['Plus de ventes', 'Retrouvez les clients qui attendaient le retour d’un article.'],
  restaurant: ['Moins de tables vides', 'Proposez une table libérée au bon groupe sur liste d’attente.'],
  immobilier: ['Des visites mieux ciblées', 'Repérez les acheteurs dont le budget correspond au nouveau bien.'],
  sante: ['Moins de créneaux perdus', 'Repérez les patients disponibles quand un rendez-vous se libère.'],
  formation: ['Plus d’inscriptions', 'Relancez chaque famille sur la pièce qui manque à son dossier.'],
  logistique: ['Moins d’appels de suivi', 'Prévenez vos clients dès qu’un colis risque de prendre du retard.'],
  hotellerie: ['Plus de séjours en direct', 'Proposez une autre chambre si celle demandée est déjà prise.'],
  btp: ['Des marges préservées', 'Repérez les écarts entre devis et achats avant la facture finale.'],
  finance: ['Moins de dossiers en retard', 'Identifiez les justificatifs manquants avant chaque échéance.'],
  pharmacie: ['Moins de trajets inutiles', 'Confirmez la disponibilité du produit avant le déplacement du client.'],
  beaute: ['Un agenda mieux rempli', 'Proposez les heures creuses aux clients qui préfèrent ces horaires.'],
  ecommerce: ['Plus de paniers finalisés', 'Adaptez la relance au frein rencontré au moment de commander.'],
  distribution: ['Moins de commandes annulées', 'Vérifiez le stock mobilisable avant de confirmer la livraison.'],
  agriculture: ['Moins de récoltes perdues', 'Retrouvez les acheteurs qui cherchent les volumes disponibles.'],
  garage: ['Des véhicules rendus plus tôt', 'Identifiez les pièces et les accords qui bloquent les réparations.'],
  sport: ['Plus d’abonnés fidèles', 'Repérez les adhérents qui viennent moins souvent et reprenez contact.'],
  evenementiel: ['Des devis plus rapides', 'Triez les demandes prêtes à chiffrer selon la date, le lieu et les invités.'],
};

// Hypothèses de simulation mensuelle, jamais des performances mesurées.
const scenarios: Record<string, [number, string, string]> = {
  commerce: [200, 'demandes de retour en stock', 'ventes récupérées'],
  restaurant: [80, 'tables annulées', 'tables réattribuées'],
  immobilier: [100, 'anciens contacts', 'visites organisées'],
  sante: [60, 'rendez-vous annulés', 'créneaux réattribués'],
  formation: [120, 'dossiers incomplets', 'inscriptions finalisées'],
  logistique: [400, 'appels de suivi', 'appels évités'],
  hotellerie: [160, 'demandes de disponibilité', 'réservations directes'],
  btp: [40, 'écarts de facturation', 'écarts corrigés à temps'],
  finance: [100, 'dossiers en attente', 'dossiers débloqués'],
  pharmacie: [80, 'demandes de produits en rupture', 'trajets évités'],
  beaute: [60, 'créneaux libres', 'créneaux réservés'],
  ecommerce: [500, 'paniers abandonnés', 'commandes récupérées'],
  distribution: [40, 'commandes à risque', 'annulations évitées'],
  agriculture: [800, 'kg de récolte sans acheteur', 'kg vendus'],
  garage: [40, 'véhicules en attente', 'véhicules livrés plus tôt'],
  sport: [120, 'abonnés en perte de motivation', 'abonnements renouvelés'],
  evenementiel: [60, 'demandes de devis', 'devis prêts le jour même'],
};

type Props = { region: Region; onPick: (id: string) => void; onContact: (id: string, message: string) => void };

export default function SectorGains({ region, onPick, onContact }: Props) {
  const [rates, setRates] = useState<Record<string, number>>({});
  const scene = useRef<HTMLDivElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);
  const [position, setPosition] = useState(0);
  const ids = [...new Set([...FEATURED_SECTORS[region], ...CAROUSEL.map(c => c.id)])];
  const count = ids.length;
  const index = ((position % count) + count) % count;
  const stopped = paused ?? reduced;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    if (scene.current) observer.observe(scene.current);
    return () => {
      media.removeEventListener('change', update);
      observer.disconnect();
    };
  }, []);

  function move(delta: number) {
    setPosition(current => current + delta);
  }

  return (
    <div className={styles.scene} ref={scene} role="region" aria-roledescription="carrousel"
      aria-label="Les gains de l’IA par métier">
      <div className="ozh-container">
        <h2 className="ozh-h2">Ce que l’IA peut vous faire gagner<br /><span>dans votre métier</span></h2>
      </div>
      <div className={styles.arc}
        onTouchStart={e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
        onTouchEnd={e => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current[0];
          const dy = e.changedTouches[0].clientY - touch.current[1];
          touch.current = null;
          if (Math.abs(dx) > Math.max(35, Math.abs(dy))) {
            move(dx < 0 ? 1 : -1);
          }
        }}>
        {[-3,-2,-1,0,1,2,3].map(offset => {
          const slot = (index + offset + count) % count;
          const id = ids[slot];
          const active = offset === 0;
          const distance = Math.abs(offset);
          const photo = (region === 'africa' && africaPhotos[id]) || sectorPhotos[id];
          const sector = kickerFor(id, region);
          const [volume, base, result] = scenarios[id];
          const rate = rates[id] ?? 20;
          const total = volume * rate / 100;
          return (
            <div key={id} className={styles.spoke} data-active={active}
              style={{ transform: 'rotate(' + offset * 13 + 'deg)', zIndex: 5 - distance, opacity: distance > 2 ? 0 : 1 }}>
              <article className={styles.card} aria-label={sector} onClickCapture={() => setPaused(true)}
                style={{ transform: active ? 'none' : 'perspective(1100px) translateZ(-210px) rotateY(' + -Math.sign(offset) * 32 + 'deg)' }}>
                <div className={styles.photo}>
                  <Image src={photo} alt="" fill sizes="(max-width: 700px) 84vw, 370px" />
                  <span className={styles.label}>{sector}</span>
                  {active && <div className={styles.metric} aria-live="polite">
                    <span>Simulation mensuelle</span>
                    <strong>{rate}<small> %</small></strong>
                    <b>{total} {result}</b>
                  </div>}
                </div>
                {active ? (
                  <div className={styles.copy}>
                    <h3>{gains[id][0]}</h3>
                    <p>{gains[id][1]}</p>
                    <div className={styles.sim}>
                      <span>Sur {volume} {base} par mois, quel taux viser ?</span>
                      <div role="group" aria-label="Hypothèse de simulation">
                        {[10, 20, 30].map(value => (
                          <button key={value} type="button" aria-pressed={value === rate}
                            onClick={() => setRates(current => ({ ...current, [id]: value }))}>
                            {value} %
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className={styles.actions}>
                      <button type="button" onClick={() => {
                        onContact(id, `Bonjour Ozirus, mon secteur est « ${sector} ». Je souhaite étudier avec vous cet objectif : ${gains[id][0].toLowerCase()}. Votre simulation de ${rate} % (${total} ${result} sur ${volume} ${base} par mois) m’intéresse. Quel serait le potentiel avec mes propres chiffres ?`);
                      }}>Estimer mon gain <ArrowUpRight size={17} /></button>
                      <button type="button" onClick={() => onPick(id)}>Voir la démo</button>
                    </div>
                  </div>
                ) : distance <= 2 && (
                  <button type="button" tabIndex={-1} className={styles.preview} aria-label={'Afficher ' + sector} onClick={() => move(offset)} />
                )}
              </article>
            </div>
          );
        })}
      </div>
      <div className={styles.controls}>
        <button type="button" aria-label="Métier précédent" onClick={() => { setPaused(true); move(-1); }}><ArrowLeft /></button>
        <span aria-live={stopped ? 'polite' : 'off'} aria-atomic="true">
          <span className={styles.sr}>{kickerFor(ids[index], region)} · </span>
          {String(index + 1).padStart(2, '0')} / {count}
        </span>
        <button type="button" className={styles.toggle} aria-label={stopped ? 'Lancer le défilement' : 'Suspendre le défilement'} onClick={() => setPaused(!stopped)}>
          <svg viewBox="0 0 44 44" aria-hidden="true">
            <circle key={position} className={styles.timer} cx="22" cy="22" r="20" pathLength="1"
              fill="none" stroke="currentColor" strokeWidth="2"
              style={{ animationPlayState: visible && !stopped ? 'running' : 'paused' }}
              onAnimationEnd={() => move(1)} />
          </svg>
          {stopped ? <Play /> : <Pause />}
        </button>
        <button type="button" aria-label="Métier suivant" onClick={() => { setPaused(true); move(1); }}><ArrowRight /></button>
      </div>
    </div>
  );
}
