// Accueil du hub de ressources (ressources.ozirus.agency) : liste les fichiers de
// content/ressources/ (voir lib/ressources.ts). Page statique, régénérée à chaque déploiement.
// Design = celui de la home : mêmes classes (.ozh-*) que app/page.tsx et HeroChoice.
import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { ArrowRight, Globe, Linkedin, Mail } from 'lucide-react';
import { HUB_ORIGIN, listRessources, ogVersion } from '@/lib/ressources';
import CookieSettingsLink from '@/components/CookieSettingsLink';
import HubLink from './HubLink';
import ContactButton from './ContactButton';
import './ressources.css';

export const dynamic = 'force-static';

// Photo : déposer public/ressources/wilfried.jpg (carrée) ; sans fichier, monogramme « WF ».
// (La photo LinkedIn de components/Team.tsx n'est plus servie : 403.)
const WILFRIED = {
  email: 'wilfried@ozirus.agency',
  linkedin: 'https://www.linkedin.com/in/wilfried-fotie/',
  photo: fs.existsSync(path.join(process.cwd(), 'public/ressources/wilfried.jpg')) ? '/ressources/wilfried.jpg' : null,
};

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
              {ressources.map((r) => (
                <li key={r.slug}>
                  <HubLink slug={r.slug} className="ozr-card">
                    <span className="ozr-card-media">
                      {/* Vignette : `cover` de la fiche (aperçu du résultat), sinon l'image d'aperçu LinkedIn. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.cover || `/ressources/${r.slug}/og/${ogVersion(r)}.png`} alt="" width={1200} height={630} loading="lazy" />
                    </span>
                    <span className="ozr-card-body">
                      <span className="ozr-card-t">{r.title}</span>
                      {r.description && <span className="ozr-card-s">{r.description}</span>}
                      <span className="ozr-card-foot">
                        <span className="ozr-card-btn">
                          {r.cta}
                          <ArrowRight size={16} aria-hidden />
                        </span>
                      </span>
                    </span>
                  </HubLink>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>

      {/* Signature, comme en bas d'un e-mail : la personne derrière les ressources. */}
      <section className="ozr-sign ozh-container" aria-label="Qui est derrière ces ressources">
        <div className="ozr-sign-card">
          {WILFRIED.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="ozr-sign-photo" src={WILFRIED.photo} alt="Wilfried Fotie" width={88} height={88} />
          ) : (
            <span className="ozr-sign-photo ozr-sign-mono" aria-hidden>WF</span>
          )}
          <div className="ozr-sign-body">
            <p className="ozr-sign-name">Wilfried Fotie</p>
            <p className="ozr-sign-role">Fondateur &amp; CTO · <span>Ozirus Agency</span></p>
            <p className="ozr-sign-note">
              Je prépare ces outils pour les dirigeants qui veulent avancer vite avec l’IA. Une question sur ton résultat&nbsp;? Écris-moi, je réponds moi-même.
            </p>
            <ul className="ozr-sign-links">
              <li><a href={`mailto:${WILFRIED.email}`}><Mail size={15} aria-hidden />{WILFRIED.email}</a></li>
              <li><a href="https://ozirus.agency" target="_blank" rel="noopener"><Globe size={15} aria-hidden />ozirus.agency</a></li>
              <li><a href={WILFRIED.linkedin} target="_blank" rel="noopener"><Linkedin size={15} aria-hidden />LinkedIn</a></li>
            </ul>
          </div>
          <ContactButton className="ozr-sign-cta">Diagnostic gratuit</ContactButton>
        </div>
      </section>

      <footer className="ozr-foot ozh-container">
        <a href="https://ozirus.agency">ozirus.agency</a>
        <ContactButton className="ozr-foot-link">Nous contacter</ContactButton>
        <CookieSettingsLink />
      </footer>
    </div>
  );
}
