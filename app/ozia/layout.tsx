import type { Metadata } from 'next';

const URL = 'https://ozia.ozirus.agency';
const TITLE = 'Ozia — votre entreprise mérite aussi son intelligence artificielle';
const DESCRIPTION =
  'Ozia connaît votre activité, utilise vos outils (e-mail, agenda, documents, CRM, facturation) et travaille à vos côtés : rendez-vous préparés, prospects suivis, devis relancés, point du matin. Rien ne part sans votre validation. Liste d’attente ouverte.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: 'Votre entreprise mérite aussi son intelligence artificielle.',
    description: DESCRIPTION,
    url: URL,
    siteName: 'Ozirus Agency',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Ozia, l’IA d’Ozirus' }],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Votre entreprise mérite aussi son intelligence artificielle.',
    description: DESCRIPTION,
    images: ['/og-image.jpg'],
  },
};

export default function OziaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
