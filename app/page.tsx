import type { Metadata } from 'next';
import HomePage from '@/components/home/HomePage';

// Une seule version pour les moteurs (serveur, statique) : neutre, Europe en premier.
const title = 'Ozirus, agence IA pour PME : votre IA vous appartient | Europe • Afrique';
const description =
  'Ozirus automatise les tâches des PME et développe des applications IA. La mémoire, les règles et le code restent chez vous, et le modèle (Claude, GPT, Gemini, Mistral) se remplace.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: 'https://ozirus.agency' },
  openGraph: {
    title, description, url: 'https://ozirus.agency', siteName: 'Ozirus Agency', locale: 'fr_FR', type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Ozirus Agency' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.jpg'] },
};

export default function Page() {
  return <HomePage />;
}
