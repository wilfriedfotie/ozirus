// Accueil du hub de ressources (ressources.ozirus.agency) : liste les fichiers de
// content/ressources/ (voir lib/ressources.ts). Page statique, régénérée à chaque déploiement.
// Design = celui de la home : mêmes classes (.ozh-*) que app/page.tsx et HeroChoice.
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { HUB_ORIGIN, listRessources } from '@/lib/ressources';
import CookieSettingsLink from '@/components/CookieSettingsLink';
import HubLink from './HubLink';
import ContactButton from './ContactButton';
import './ressources.css';

export const dynamic = 'force-static';

const DESCRIPTION = 'Diagnostics, calculateurs et guides gratuits pour mettre l’IA au travail dans une PME.';

export const metadata: Metadata = {
  title: 'Ressources gratuites — Ozirus',
  description: DESCRIPTION,
  alternates: { canonical: HUB_ORIGIN },
  openGraph: {
    title: 'Ressources gratuites — Ozirus',
    description: DESCRIPTION,
    url: HUB_ORIGIN,
    siteName: 'Ozirus Agency',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Ozirus Agency' }],
    locale: 'fr_FR',
    type: 'website',
  },
};

export default function RessourcesHub() {
  const ressources = listRessources();
  return (
    <div className="ozr">
      {/* Gabarit du header du site (SharedNav) : 64 px, 1080 px / 24 px, logo 30 px, CTA pilule. */}
      <header className="ozr-bar">
        <div className="ozr-top">
          <a className="ozr-brand" href="https://ozirus.agency" aria-label="Ozirus — site principal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Ozirus" height={30} />
          </a>
          <div className="ozr-top-right">
            <span className="ozr-top-label">Ressources</span>
            <ContactButton className="ozr-cta">Diagnostic gratuit</ContactButton>
          </div>
        </div>
      </header>

      <main className="ozr-main ozh-container">
        <h1 className="ozh-h1 ozr-title">
          Des outils gratuits.
          <span>Pour mettre l’IA au travail.</span>
        </h1>
        <p className="ozh-lead ozr-lead">Diagnostics, calculateurs et guides pour les dirigeants de PME. Quelques minutes, sans inscription.</p>

        {ressources.length === 0 ? (
          <p className="ozr-empty">Les premières ressources arrivent bientôt.</p>
        ) : (
          <>
            <p className="ozh-choice-q">Par quoi commencer&nbsp;?</p>
            <ul className="ozr-grid">
              {ressources.map((r, index) => (
                <li key={r.slug}>
                  <HubLink slug={r.slug} className={`ozh-choice-card${index === 0 ? ' ozh-choice-dark' : ''}`}>
                    <span className="ozh-choice-t">{r.title}</span>
                    {r.description && <span className="ozh-choice-s">{r.description}</span>}
                    <ArrowRight size={18} className="ozh-choice-go" aria-hidden />
                  </HubLink>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>

      <footer className="ozr-foot ozh-container">
        <a href="https://ozirus.agency">ozirus.agency</a>
        <ContactButton className="ozr-foot-link">Nous contacter</ContactButton>
        <CookieSettingsLink />
      </footer>
    </div>
  );
}
