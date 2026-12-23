'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import {
  ArrowRight, BriefcaseBusiness, Building2, CalendarCheck, Check,
  ClipboardList, GraduationCap, HardHat, Hotel, MessageCircle, Store, Stethoscope,
  Truck, Utensils, type LucideIcon,
} from 'lucide-react';
import { useCurrencyReady, useRegion } from '@/lib/currency';
import { Select } from '@/components/forms/Select';
import { CAROUSEL, FEATURED_SECTORS, carouselStory, kickerFor } from './sectorStory';
import { africaPhotos, sectorPhotos } from './sectorPhotos';
import { examplesFor } from './sectorExamples';
import styles from './SectorCarousel.module.css';

const shortcuts: Record<string, [string, LucideIcon]> = {
  commerce: ['Commerce', Store], restaurant: ['Restaurant', Utensils],
  immobilier: ['Immobilier', Building2], sante: ['Santé', Stethoscope],
  formation: ['Éducation', GraduationCap], logistique: ['Transport', Truck],
  hotellerie: ['Hôtellerie', Hotel], btp: ['BTP', HardHat], finance: ['Services aux entreprises', BriefcaseBusiness],
};
const icons = { chat: MessageCircle, file: ClipboardList, ticket: Utensils, agenda: CalendarCheck, route: Truck };

function DeliveryMap() {
  return (
    <svg className={styles.map} viewBox="0 0 260 76" aria-hidden="true">
      <path d="M0 12H260 M0 58H260 M45 0V76 M122 0V76 M194 0V76 M0 43L112 0 M140 76L260 31" stroke="#ffffff20" strokeWidth="6" />
      <path d="M18 58H94V28H164V12H242" stroke="#A99DFF" strokeWidth="4" fill="none" strokeLinejoin="round" />
      <circle cx="18" cy="58" r="5" fill="white" />
      <circle cx="242" cy="12" r="6" fill="white" />
      <circle className={styles.vehicle} r="6" fill="#7967FF" stroke="white" strokeWidth="3" />
    </svg>
  );
}

export default function SectorCarousel({ id, onChange }: { id: string; onChange: (id: string) => void }) {
  const region = useRegion();
  const ready = useCurrencyReady();
  const featured = FEATURED_SECTORS[region];
  const other = !featured.includes(id);
  const example = examplesFor(region)[id];
  const DemoIcon = icons[example.kind];
  const photo = (region === 'africa' && africaPhotos[id]) || sectorPhotos[id];
  const stage = useRef<HTMLDivElement>(null);
  const choices = useRef<HTMLDivElement>(null);
  const visible = useInView(stage, { amount: 0.35, once: true });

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

      <div className={styles.photo} ref={stage}>
        {ready && <Image key={photo.src} src={photo} alt="" fill placeholder="blur" loading="lazy"
          sizes="(max-width: 760px) 100vw, (max-width: 1080px) 46vw, 490px"
          style={{ objectFit: 'cover' }} />}
        <div className={styles.demo} data-kind={example.kind} data-play={visible} key={id + region}>
          <strong><DemoIcon size={17} aria-hidden />{example.heading}<small>Démo</small></strong>
          {example.kind === 'route' && <DeliveryMap />}
          <div className={styles.sequence}>
            {example.steps.slice(0, 2).map(line => <span key={line}>{line}</span>)}
          </div>
          <div className={styles.done}><Check size={16} aria-hidden />{example.steps[2]}</div>
        </div>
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
