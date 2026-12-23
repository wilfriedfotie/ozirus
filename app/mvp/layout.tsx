import type { Metadata } from 'next';
import localFont from 'next/font/local';

// SF Pro (Apple), réservée à l'écran iPhone de la Product Experience : sous-ensemble latin variable
// (graisses 400 → 800, taille optique 17 → 28 : le navigateur bascule seul de SF Pro Text à Display
// à partir de 20 px, comme iOS). Pas de préchargement : le téléphone est sous la ligne de flottaison.
const sfPro = localFont({
  src: './fonts/SFPro-latin.woff2',
  weight: '400 800',
  display: 'swap',
  preload: false,
  variable: '--font-sf-pro',
});

// SF Mono pour les libellés techniques de la maquette (références, colonnes de billet).
const sfMono = localFont({
  src: [
    { path: './fonts/SFMono-Regular-latin.woff2', weight: '400' },
    { path: './fonts/SFMono-Medium-latin.woff2', weight: '500' },
  ],
  display: 'swap',
  preload: false,
  variable: '--font-sf-mono',
});

export const metadata: Metadata = {
  title: 'Votre produit IA-native (SaaS ou app mobile) en 15 ou 30 jours — -30 % : à partir de 2 100 € HT | Ozirus',
  description:
    'Votre SaaS ou app mobile IA-native avec un CTO expérimenté : agents IA, serveur MCP, télémétrie dès la v1. -30 % en ce moment : 15 jours à partir de 2 100 € HT (au lieu de 3 000 €) ou 30 jours à 3 500 € HT (au lieu de 5 000 €). Une version testable tous les 2 jours, prix fixe, code à votre nom.',
  alternates: { canonical: 'https://mvp.ozirus.agency' },
  openGraph: {
    title: 'Votre produit IA-native en 15 ou 30 jours, avec un CTO expérimenté',
    description:
      'Agents IA, serveur MCP et télémétrie dès la v1 : un produit cadré, construit et mis en ligne. Une version testable tous les 2 jours, ajustements inclus jusqu\'à la mise en ligne. -30 % : 15 jours à 2 100 € HT ou 30 jours à 3 500 € HT.',
    url: 'https://mvp.ozirus.agency',
    siteName: 'Ozirus Agency',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Ozirus — produit IA-native en 15 ou 30 jours' }],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Votre produit IA-native en 15 ou 30 jours, avec un CTO expérimenté',
    description: 'Agents IA, MCP, télémétrie. Deux formats, prix fixe, une version testable tous les 2 jours et code à votre nom.',
    images: ['/og-image.jpg'],
  },
};

export default function MvpLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${sfPro.variable} ${sfMono.variable}`} style={{ display: 'contents' }}>{children}</div>;
}
