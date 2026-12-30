import type { Metadata } from 'next';

const title = 'Ozirus CDC — Contenu, stratégie, croissance';
const description = 'Photos, vidéos, réseaux sociaux et WhatsApp pour votre entreprise au Cameroun. Trois formules dès 75 000 FCFA par mois avec un engagement de 3 mois.';
const url = 'https://cdc.ozirus.agency';
const image = url + '/cdc-share.jpg';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url,
    siteName: 'Ozirus Agency',
    images: [{ url: image, width: 1200, height: 630, alt: 'Ozirus CDC' }],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

export default function CdcLayout({ children }: { children: React.ReactNode }) {
  return children;
}
