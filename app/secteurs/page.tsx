import type { Metadata } from 'next';
import { ALL_SECTORS } from '@/lib/sectors';
import SectorsHub from '@/components/sectors/SectorsHub';
import { toCardData } from '@/components/sectors/SectorCard';

const SITE_URL = 'https://ozirus.agency';

export const metadata: Metadata = {
  title: 'IA par Secteur d’Activité (17 Métiers) : Avant/Après & Cas d’Usage | Ozirus Agency',
  description:
    'Explorez concrètement ce que l’intelligence artificielle transforme dans 17 secteurs d’activité : commerce, restauration, beauté, santé, pharmacie, hôtellerie, immobilier, BTP, écoles, logistique, distribution, e-commerce, agriculture, garages, sport, événementiel et services financiers.',
  alternates: {
    canonical: `${SITE_URL}/secteurs`,
  },
  openGraph: {
    title: 'Ce que l’IA change dans 17 métiers — Ozirus Agency',
    description:
      'Goulots d’étranglement des décideurs, comparatifs Avant/Après, schémas de flux IA et cas d’usage concrets pour 17 secteurs d’activité.',
    url: `${SITE_URL}/secteurs`,
    siteName: 'Ozirus Agency',
    type: 'website',
    locale: 'fr_FR',
  },
};

export default function SectorsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Solutions IA par secteur d’activité — Ozirus Agency',
    url: `${SITE_URL}/secteurs`,
    description:
      'Catalogue de 17 études sectorielles montrant les goulots d’étranglement des décideurs, les transformations Avant/Après et les architectures IA déployées par Ozirus Agency.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: ALL_SECTORS.map((sec, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: sec.name,
        url: `${SITE_URL}/secteurs/${sec.slug}`,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SectorsHub sectors={ALL_SECTORS.map(toCardData)} />
    </>
  );
}
