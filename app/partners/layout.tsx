import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ozirus Partners — Qualification de Leads & Setters',
  description:
    'Espace de qualification commerciale Ozirus : import Excel avec épuration automatique, attribution aux setters et workflow Email + Cold Call.',
  alternates: { canonical: 'https://partners.ozirus.agency' },
  robots: { index: false, follow: false },
};

export default function PartnersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
