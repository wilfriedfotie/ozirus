import type { Metadata } from 'next';

const URL = 'https://ozia.ozirus.agency';
const TITLE = 'Ozia — l’IA qui travaille dans votre PME, même quand personne ne lui écrit';
const DESCRIPTION =
  'Ozia connaît votre entreprise, se branche sur vos outils (e-mail, agenda, Teams, Slack, CRM, facturation) et fait le travail répétitif à heure fixe : relances, devis, réponses, rapports. Rien ne part sans votre validation. Liste d’attente ouverte.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: 'Ozia travaille pour vous. Même quand personne ne lui écrit.',
    description: DESCRIPTION,
    url: URL,
    siteName: 'Ozirus Agency',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Ozia, l’IA d’Ozirus' }],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ozia travaille pour vous. Même quand personne ne lui écrit.',
    description: DESCRIPTION,
    images: ['/og-image.jpg'],
  },
};

export default function OziaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
