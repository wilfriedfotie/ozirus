import type { Metadata } from 'next';
import { Great_Vibes } from 'next/font/google';

// Calligraphie « à l'ancienne » (Great Vibes) réservée au nom « IA Leverage » du header ; chargée sur cette landing seulement.
const brand = Great_Vibes({ weight: '400', subsets: ['latin'], display: 'swap', variable: '--font-brand-loaded' });

// Servie sur formation.ozirus.agency (voir lib/subdomains.ts) : l'URL canonique est le sous-domaine.
// IA LEVERAGE : aucune promesse de revenu ; accès immédiat aux vidéos, ni date ni promo.
const TITLE = 'IA LEVERAGE — Tes compétences. La puissance de l’IA. De nouvelles opportunités.';
const DESCRIPTION =
  'Formation IA en vidéo (7 jours, à ton rythme, mises à jour pendant 1 an) avec skills réutilisables : construis ton système IA personnel (contexte, instructions, skills, vérification) et ta première offre de service. Accès après paiement, inscription gratuite.';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Ozirus` },
  description: DESCRIPTION,
  keywords: ['formation IA', 'intelligence artificielle', 'skills IA', 'assistant IA personnel', 'harness engineering', 'compétences IA', 'Afrique francophone', 'Cameroun', 'FCFA'],
  alternates: { canonical: 'https://formation.ozirus.agency' },
  openGraph: {
    title: TITLE,
    description: 'Apprends à faire de l’IA un levier pour monter en compétence, mieux travailler et créer des services que tu peux vendre. 7 jours, accès après paiement.',
    url: 'https://formation.ozirus.agency',
    siteName: 'Ozirus Agency',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'IA LEVERAGE — formation IA par Ozirus' }],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: 'Formation IA en 7 jours : ton système IA personnel et ta première offre de service. Accès après paiement, inscription gratuite.',
    images: ['/og-image.jpg'],
  },
};

export default function FormationLayout({ children }: { children: React.ReactNode }) {
  return <div className={brand.variable}>{children}</div>;
}
