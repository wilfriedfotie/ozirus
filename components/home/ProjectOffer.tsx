'use client';

/**
 * Section « Projet IA » de la home, colonne de texte : le visiteur choisit 15 ou 30 jours, le prix et le
 * calendrier des versions suivent (un trait par jour, un trait violet = une version à tester).
 * Prix et promo : OFFERS / PROMO de app/mvp/theme.ts, source unique partagée avec /mvp.
 */
import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { OFFERS, PROMO, formatOfferPrice, offerPrice, promoPrice } from '@/app/mvp/theme';
import { useCurrency } from '@/lib/currency';
import styles from './ProjectOffer.module.css';

export default function ProjectOffer() {
  const cur = useCurrency();
  const [picked, setPicked] = useState(0);
  const { days } = OFFERS[picked];

  return (
    <div className={styles.root}>
      <h2 className={`ozh-h2 ${styles.title}`}>
        Vous avez une idée&nbsp;?
        <br />
        <span>On la met en ligne.</span>
      </h2>
      <p className={styles.lead}>La première version de votre application, à prix fixe. Vous choisissez le délai.</p>

      <fieldset className={styles.offers}>
        <legend>Délai de lancement</legend>
        {OFFERS.map((o, i) => {
          const full = offerPrice(o, cur);
          return (
            <label key={o.days} className={styles.offer}>
              <input type="radio" name="projet-delai" checked={picked === i} onChange={() => setPicked(i)} />
              <span className={styles.days}><b>{o.days}</b> jours</span>
              <span className={styles.label}>{o.label}</span>
              <span className={styles.price}>
                {PROMO.percent > 0 && <s aria-label={`Prix habituel ${formatOfferPrice(full, cur)}`}>{formatOfferPrice(full, cur)}</s>}
                <strong>{formatOfferPrice(promoPrice(full), cur)} <small>HT</small></strong>
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className={styles.plan}>
        <div key={days} className={styles.track} aria-hidden="true">
          {Array.from({ length: days }, (_, d) => (
            <i key={d} data-version={d % 2 === 1 || undefined} data-live={d === days - 1 || undefined} style={{ '--d': d / days } as CSSProperties} />
          ))}
        </div>
        <p><span>Une version tous les 2 jours</span><b>En ligne au jour {days}</b></p>
      </div>

      <div className={styles.end}>
        <Link href="/mvp#offre" className="ozh-pill-btn ozh-pill-dark">
          Voir l’offre {days} jours <ArrowRight size={15} aria-hidden />
        </Link>
        <p>Un expert technique à vos côtés. Le code et les comptes restent à vous.</p>
      </div>
    </div>
  );
}
