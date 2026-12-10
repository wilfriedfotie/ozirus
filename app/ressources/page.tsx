// Accueil du hub de ressources (ressources.ozirus.agency) : liste les fichiers de
// content/ressources/ (voir lib/ressources.ts). Page statique, régénérée à chaque déploiement.
import type { Metadata } from 'next';
import { HUB_ORIGIN, listRessources } from '@/lib/ressources';
import CookieSettingsLink from '@/components/CookieSettingsLink';
import HubLink from './HubLink';
import './ressources.css';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Ressources gratuites — Ozirus',
  description: 'Diagnostics, calculateurs et guides gratuits pour mettre l’IA au travail dans une PME.',
  alternates: { canonical: HUB_ORIGIN },
  openGraph: {
    title: 'Ressources gratuites — Ozirus',
    description: 'Diagnostics, calculateurs et guides gratuits pour mettre l’IA au travail dans une PME.',
    url: HUB_ORIGIN,
    siteName: 'Ozirus Agency',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Ozirus Agency' }],
    locale: 'fr_FR',
    type: 'website',
  },
};

const fmtDate = (date: string) => {
  const time = Date.parse(`${date}T12:00:00Z`);
  return Number.isNaN(time) ? '' : new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(time);
};

export default function RessourcesHub() {
  const ressources = listRessources();
  return (
    <div className="ozr">
      <header className="ozr-top">
        {/* Même gabarit que le header du site (SharedNav) : 64 px, logo officiel de 30 px. */}
        <a className="ozr-brand" href="https://ozirus.agency" aria-label="Ozirus — site principal">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Ozirus" height={30} />
        </a>
        <span className="ozr-top-label">Ressources</span>
      </header>
      <main className="ozr-main">
        <h1>Des outils gratuits pour mettre l’IA au travail dans votre PME.</h1>
        <p className="ozr-lead">Diagnostics, calculateurs et guides pratiques. Sans inscription.</p>
        {ressources.length === 0 ? (
          <p className="ozr-empty">Les premières ressources arrivent bientôt.</p>
        ) : (
          <ul className="ozr-list">
            {ressources.map(r => (
              <li key={r.slug}>
                <HubLink slug={r.slug} className="ozr-item">
                  <span className="ozr-item-text">
                    <strong>{r.title}</strong>
                    {r.description && <span>{r.description}</span>}
                  </span>
                  <span className="ozr-item-side">
                    {r.date && <small>{fmtDate(r.date)}</small>}
                    <span className="ozr-open" aria-hidden>Ouvrir →</span>
                  </span>
                </HubLink>
              </li>
            ))}
          </ul>
        )}
      </main>
      <footer className="ozr-foot">
        <a href="https://ozirus.agency">ozirus.agency</a>
        <a href="mailto:wilfried@ozirus.agency">wilfried@ozirus.agency</a>
        <CookieSettingsLink />
      </footer>
    </div>
  );
}
