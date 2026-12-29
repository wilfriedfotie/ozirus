'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, BriefcaseBusiness, Building2, Check, Car, ShoppingCart, Dumbbell, PartyPopper, Wheat, Package, Scissors, Pill,
  GraduationCap, HardHat, Hotel, Store, Stethoscope,
  Truck, Utensils, type LucideIcon,
} from 'lucide-react';
import { useCurrencyReady, useRegion } from '@/lib/currency';
import { Select } from '@/components/forms/Select';
import { CAROUSEL, FEATURED_SECTORS, carouselStory, kickerFor } from './sectorStory';
import { africaPhotos, sectorPhotos } from './sectorPhotos';
import { examplesFor, type Example } from './sectorExamples';
import styles from './SectorCarousel.module.css';

const shortcuts: Record<string, [string, LucideIcon]> = {
  commerce: ['Commerce', Store], restaurant: ['Restaurant', Utensils],
  immobilier: ['Immobilier', Building2], sante: ['Santé', Stethoscope],
  formation: ['Éducation', GraduationCap], logistique: ['Transport', Truck],
  hotellerie: ['Hôtellerie', Hotel], btp: ['BTP', HardHat], finance: ['Services aux entreprises', BriefcaseBusiness],
};
const otherIcons: Record<string, LucideIcon> = {
  pharmacie: Pill, beaute: Scissors, ecommerce: ShoppingCart, distribution: Package,
  agriculture: Wheat, garage: Car, sport: Dumbbell, evenementiel: PartyPopper,
};

export default function SectorCarousel({ id, onChange }: { id: string; onChange: (id: string) => void }) {
  const region = useRegion();
  const ready = useCurrencyReady();
  const featured = FEATURED_SECTORS[region];
  const other = !featured.includes(id);
  const example = examplesFor(region)[id];
  const DemoIcon = shortcuts[id]?.[1] ?? otherIcons[id];
  const photo = (region === 'africa' && africaPhotos[id]) || sectorPhotos[id];
  const choices = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = choices.current;
    const item = row?.querySelector<HTMLElement>('[aria-pressed="true"], [data-active="true"]');
    if (row && item) row.scrollLeft = item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2;
  }, [id, region]);

  return (
    <div className={styles.layout}>
      <div className={styles.heading}>
        <h2 className="ozh-h2">Ce que l’IA change <br /><span>dans votre métier</span></h2>
        <div className={styles.choices} ref={choices} role="group" aria-label="Choisir un métier">
          {featured.map(key => {
            const [label, Icon] = shortcuts[key];
            return (
              <button type="button" key={key} aria-pressed={id === key} onClick={() => onChange(key)}>
                <Icon size={16} aria-hidden />{label}
              </button>
            );
          })}
          <div className={styles.more} data-active={other}>
            <Select
              className={styles.moreButton}
              aria-label={other ? `Autres métiers : ${kickerFor(id, region)}` : 'Autres métiers'}
              placeholder="Autres métiers"
              minListWidth={270}
              value={other ? id : ''}
              onChange={onChange}
              options={CAROUSEL.filter(c => !featured.includes(c.id)).map(c => ({
                value: c.id, label: kickerFor(c.id, region), dot: carouselStory(c.id).glow,
              }))}
            />
          </div>
        </div>
      </div>

      <div className={styles.photo}>
        {ready && <Image key={photo.src} src={photo} alt="" fill placeholder="blur" loading="lazy"
          sizes="(max-width: 760px) 100vw, (max-width: 1080px) 46vw, 490px"
          style={{ objectFit: 'cover' }} />}
        <ScenarioPreview key={id + region} example={example} Icon={DemoIcon} />
      </div>

      <div className={styles.copy}>
        <div aria-live="polite" aria-atomic="true">
          <h3>{example.title}</h3>
          <ul>{example.benefits.map(line => <li key={line}><Check size={17} aria-hidden />{line}</li>)}</ul>
        </div>
        <div className={styles.actions}>
          <Link href={`/secteurs/${id}`} className="ozh-pill-btn ozh-pill-dark">Découvrir la solution <ArrowRight size={16} /></Link>
          <Link href="/secteurs">Voir tous les métiers</Link>
        </div>
      </div>
    </div>
  );
}

function ScenarioPreview({ example, Icon }: { example: Example; Icon: LucideIcon }) {
  const [selected, setSelected] = useState(0);
  const [, message, context, reason] = example.scenarios[selected];
  return (
    <div className={styles.visit}>
      <div className={styles.visitLabel}><Icon size={15} aria-hidden /> {example.heading} <span>Démo</span></div>
      <div aria-live="polite" aria-atomic="true">
        <p>« {message} »</p>
        <div className={styles.visitStatus}>{context}<br />{reason}</div>
      </div>
      <div className={styles.slots} role="group" aria-label={`Comparer les scénarios · ${example.heading}`}>
        {example.scenarios.map(([label], i) => (
          <button key={label} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
