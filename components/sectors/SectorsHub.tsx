'use client';

/**
 * Hub /secteurs : titre + recherche (insensible aux accents), grille de cartes. Texte et accroches
 * selon la région du visiteur (WhatsApp en Afrique, récap d'Ozia ailleurs), comme les pages secteur.
 */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useDetectedRegion } from '@/lib/currency';
import { localizeCard } from '@/lib/sectors/localize';
import SectorCard, { type SectorCardData } from './SectorCard';
import s from './sectorExperience.module.css';

const norm = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function SectorsHub({ sectors }: { sectors: SectorCardData[] }) {
  const [q, setQ] = useState('');
  const { region, ready } = useDetectedRegion();
  const africa = region === 'africa';
  const localized = useMemo(
    () => (africa ? sectors : sectors.map(localizeCard)),
    [africa, sectors],
  );
  const list = useMemo(() => {
    const n = norm(q.trim());
    return n ? localized.filter(x => norm(`${x.name} ${x.headline}`).includes(n)) : localized;
  }, [q, localized]);

  const openContactModal = () => window.dispatchEvent(new CustomEvent('ozirus:open-contact-modal'));

  return (
    <main className={s.page} data-region={region} style={{ opacity: ready ? 1 : 0, transition: 'opacity .25s ease' }}>
      <header className={s.hero}>
        <div className={s.container}>
          <nav className={s.crumbs} aria-label="Fil d’Ariane">
            <Link href="/">Accueil</Link>
            <span aria-hidden>/</span>
            <span aria-current="page">Secteurs</span>
          </nav>
          <div className={s.hubHead}>
            <div>
              <h1 className={s.h1}>Ce que l’IA change dans votre métier</h1>
              <p className={s.lead}>
                {africa
                  ? `${sectors.length} métiers racontés là où vos clients vous parlent déjà : sur WhatsApp. Une vraie conversation, une journée type avant et après, et les premiers chantiers à lancer.`
                  : `${sectors.length} métiers, et pour chacun : ce qu’Ozia a déjà réglé quand vous arrivez le matin, une journée type avant et après, et les premiers chantiers à lancer.`}
              </p>
            </div>
            <label className={s.search}>
              <Search size={16} color="#A1A1AA" aria-hidden />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher votre secteur…" aria-label="Rechercher votre secteur" />
            </label>
          </div>
        </div>
      </header>

      <section className={`${s.section} ${s.bgGrey}`} style={{ paddingTop: 0 }}>
        <div className={s.container}>
          <div className={s.hubGrid}>
            {list.map(sec => <SectorCard key={sec.slug} sector={sec} />)}
            {list.length === 0 && (
              <p className={s.empty}>
                Votre secteur n’est pas dans la liste ? <button type="button" onClick={openContactModal}>Parlons-en quand même</button>.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
