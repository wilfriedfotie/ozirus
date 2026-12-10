import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SectorExperience } from '@/lib/sectors';
import s from './sectorExperience.module.css';

/** Ce qu'il faut pour afficher une carte (projection légère, pour ne pas envoyer toutes les données au client). */
export type SectorCardData = { slug: string; name: string; accent: string; heroImage: string; headline: string };
export const toCardData = (sec: SectorExperience): SectorCardData => ({
  slug: sec.slug, name: sec.name, accent: sec.accent, heroImage: sec.heroImage, headline: sec.hero.headline,
});

/** Carte d'un secteur : photo, nom (point à la couleur du secteur), promesse, lien. */
export default function SectorCard({ sector }: { sector: SectorCardData }) {
  return (
    <Link href={`/secteurs/${sector.slug}`} className={s.card} style={{ ['--sec-accent' as string]: sector.accent }}>
      <div className={s.cardImg}>
        <img src={sector.heroImage} alt="" loading="lazy" />
      </div>
      <div className={s.cardBody}>
        <span className={s.cardName}>
          <span className={s.sectorDot} aria-hidden /> {sector.name}
        </span>
        <h3 className={s.cardTitle}>{sector.headline}</h3>
        <span className={s.cardLink}>
          Voir le secteur <span className={s.cardLinkDot}><ArrowRight size={11} /></span>
        </span>
      </div>
    </Link>
  );
}
