'use client';

import CookieSettingsLink from '@/components/CookieSettingsLink';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Mail,
  MessageCircle,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { CarouselSkeleton, NearView, StepperSkeleton, useIdlePrefetch } from '@/components/home/LazySection';
import { usePagedScroll } from '@/components/home/usePagedScroll';
import { CAROUSEL, FEATURED_SECTORS } from '@/components/home/sectorStory';
import HeroChoice, { readProfile, saveProfile, sectorMessage, useSectorLabel } from '@/components/home/HeroChoice';
import { track } from '@vercel/analytics';
import type { NavTheme } from '@/components/SharedNav';
import { OFFERS, promoPrice, offerPrice, formatOfferPrice } from '@/app/mvp/theme';
import { CurrencyProvider, useCurrency, useRegion, type Region } from '@/lib/currency';
import { EXAMPLE, PROJECTS, TEAM, projectsFor } from '@/lib/sectors/proof';
import AfricaGains from '@/components/home/AfricaGains';
import OwnYourAI from '@/components/home/OwnYourAI';
import { homeFaq } from '@/components/home/homeFaq';

// Sections lourdes en chunks séparés : préchargées au repos, montées à l'approche (LazySection.tsx).
const loadCarousel = () => import('@/components/home/SectorCarousel');
const loadStepper = () => import('@/components/home/OsStepper');
const SectorCarousel = dynamic(loadCarousel, { ssr: false, loading: () => <CarouselSkeleton /> });
const OsStepper = dynamic(loadStepper, { ssr: false, loading: () => <StepperSkeleton intro={STEPPER_INTRO} /> });
const ProductOrbit = dynamic(() => import('@/components/home/ProductOrbit'), { ssr: false, loading: () => <div className="ozh-orbit" aria-hidden /> });

/** Présentation d'Ozirus OS ; hors Afrique, le contact passe par le formulaire (jamais WhatsApp). */
function StepperIntro() {
  const africa = useRegion() === 'africa';
  const message = 'Bonjour Ozirus, je voudrais une démo et le tarif d’Ozirus OS pour mon commerce.';
  return (
    <>
      <h2 className="ozh-h2" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)' }}>Ozirus OS</h2>
      <p className="ozh-lead" style={{ margin: 0 }}>Notre outil de gestion : ventes, stock, finance, clients, équipe et IA, au même endroit.</p>
      <p className="ozh-os-note">
        Marche sans internet, installé sur votre PC et vos terminaux.{' '}
        {africa
          ? <a href={`https://wa.me/237694086571?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">Démo et tarif sur WhatsApp</a>
          : <button type="button" onClick={() => openContactModal(message)}>Demander une démo et le tarif</button>}
      </p>
    </>
  );
}
const STEPPER_INTRO = <StepperIntro />;

const openContactModal = (message?: string) =>
  window.dispatchEvent(new CustomEvent('ozirus:open-contact-modal', { detail: message ? { message } : null }));
/** Saut vers une page de la home : animé en mode paginé (la home annule l'événement), natif sinon. */
const jumpTo = (id: string) => {
  if (window.dispatchEvent(new CustomEvent('ozirus:goto-anchor', { detail: id, cancelable: true }))) {
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
};


/* Pages de la home : fond (fondu au changement de page) et thème du texte. */
/* `nav` : thème transmis au header fixe (SharedNav), qui prend la couleur de la page affichée. */
/* `only` : page montrée dans une seule région (calculateur de gains = Afrique). */
type Page = { id: string; label: string; bg: string; dark: boolean; nav: NavTheme; only?: Region };
const PAGES: Page[] = [
  { id: 'accueil', label: 'Accueil', bg: '#FFFFFF', dark: false, nav: { dark: false, bg: 'rgba(255,255,255,0.86)' } },
  { id: 'gains', label: 'Vos gains', only: 'africa', bg: '#F4F4F5', dark: false, nav: { dark: false, bg: 'rgba(244,244,245,0.86)' } },
  { id: 'votre-ia', label: 'Votre IA', bg: '#0A0A0A', dark: true, nav: { dark: true, bg: 'rgba(10,10,10,0.86)' } },
  { id: 'secteurs', label: 'Secteurs', bg: '#F4F4F5', dark: false, nav: { dark: false, bg: 'rgba(244,244,245,0.86)' } },
  { id: 'services', label: 'Services', bg: '#0A0A0A', dark: true, nav: { dark: true, bg: 'rgba(10,10,10,0.86)' } },
  { id: 'produits', label: 'Produits', bg: '#FFFFFF', dark: false, nav: { dark: false, bg: 'rgba(255,255,255,0.86)' } },
  { id: 'projet-ia', label: 'Projet IA', bg: '#FFFFFF', dark: false, nav: { dark: false, bg: 'rgba(255,255,255,0.86)' } },
  { id: 'realisations', label: 'Résultats', bg: '#F4F4F5', dark: false, nav: { dark: false, bg: 'rgba(244,244,245,0.86)' } },
  { id: 'equipe', label: 'Équipe', bg: '#FFFFFF', dark: false, nav: { dark: false, bg: 'rgba(255,255,255,0.86)' } },
  { id: 'questions', label: 'Questions', bg: '#F4F4F5', dark: false, nav: { dark: false, bg: 'rgba(244,244,245,0.86)' } },
  { id: 'contact', label: 'Contact', bg: '#7967FF', dark: true, nav: { dark: true, bg: 'rgba(121,103,255,0.9)', ctaBg: '#fff', ctaColor: '#0A0A0A', accent: '#fff' } },
];
/** Espace insécable avant la ponctuation double (jamais de « : » en début de ligne). */
const nb = (t: string) => t.replace(/ ([:;?!])/g, '\u00a0$1');
const pageBg = (id: string) => ({ ['--page-bg' as string]: PAGES.find(p => p.id === id)?.bg });

const SERVICES = [
  { title: 'Automatiser votre entreprise', body: 'On relie l’IA à vos outils pour répondre aux clients, préparer les devis, suivre les stocks et relancer les commandes.' },
  { title: 'Créer votre application', body: 'On transforme votre idée en application web ou mobile. Vous testez la première version avec nous avant sa mise en ligne.', href: '/mvp' },
];

/* Section « Projet IA » : passerelle vers la landing /mvp (offres et promo partagées via app/mvp/theme.ts). */
const MVP_PROMISES = [
  { title: 'Un expert technique à vos côtés', body: 'Il cadre, construit et pilote l’IA de votre produit avec vous.' },
  { title: 'Une version tous les 2 jours', body: 'Vous testez, on ajuste : le produit avance sous vos yeux.' },
  { title: 'Vous restez 100 % propriétaire', body: 'Prix fixe. Le code, les comptes et la société restent à vous.' },
];

const METHOD = ['Diagnostic', 'Prototype', 'Mise en production', 'Suivi'];

const STATS = [
  { v: '3', l: 'entreprises accompagnées' },
  { v: '280 %', l: 'rentabilité moyenne sur 6 mois' },
  { v: '15+', l: 'applications web et mobiles livrées par le fondateur' },
];

/* `Eu` : même cas réel, raconté hors Afrique sans le lieu ni les canaux africains. */
const CASES = [
  {
    metric: '−42 %',
    metricLabel: 'de pertes de stock',
    title: 'Supérette Bonamoussadi · Commerce',
    titleEu: 'Supérette de quartier · Commerce',
    body: 'Gestion IA des stocks et alertes WhatsApp automatiques.',
    bodyEu: 'Gestion IA des stocks et alertes automatiques au gérant.',
    done: 'Stock suivi en temps réel, prévision des ventes, commandes sur WhatsApp et paiement Mobile Money.',
    doneEu: 'Stock suivi en temps réel, prévision des ventes et prise de commande automatique.',
    result: 'de pertes de stock en 8 semaines.',
  },
  {
    metric: '+4 300 €',
    metricXaf: '+2,8 M FCFA',
    metricLabel: 'par mois',
    title: 'Transformation de manioc, Bafoussam · Agroalimentaire',
    titleEu: 'Unité de transformation · Agroalimentaire',
    body: 'Prédiction des prix du marché et planification de la production.',
    done: 'Suivi des prix du marché, prévision de la demande, production calée semaine par semaine et repérage des meilleurs acheteurs.',
    result: 'par mois, et 38 % de pertes en moins après la production.',
  },
];

export default function HomePage() {
  return <CurrencyProvider><HomeContent /></CurrencyProvider>;
}

function HomeContent() {
  const region = useRegion();
  const { active, paged, goTo } = usePagedScroll();
  // Métier choisi dans le hero (mémorisé) : la page s'organise autour de lui.
  const [profile, setProfile] = useState<string | null>(null);
  useIdlePrefetch([loadCarousel, loadStepper], region);
  useEffect(() => {
    const p = readProfile();
    if (!p) return;
    setProfile(p);
  }, []);
  const selectSector = (id: string) => {
    setProfile(id);
    saveProfile(id);
    track('home_sector', { sector: id });
  };
  const pickSector = (id: string) => {
    selectSector(id);
    // la page se reconfigure : on emmène le visiteur voir son métier
    window.setTimeout(() => jumpTo('secteurs'), 650);
  };
  const clearProfile = () => { setProfile(null); saveProfile(null); };

  const car = CAROUSEL.find(c => c.id === (profile ?? FEATURED_SECTORS[region][0])) ?? CAROUSEL[0];
  const pages = useMemo(() => PAGES.filter(p => !p.only || p.only === region), [region]);
  // Une page apparaît ou disparaît avec la région : la page active est recalculée.
  useEffect(() => { window.dispatchEvent(new Event('scroll')); }, [region]);
  const page = pages[active] ?? pages[0];
  // Le header fixe suit la page affichée (couleur), et ses liens d'ancre passent par le même
  // saut animé que la molette en mode paginé.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('ozirus:nav-theme', { detail: { ...page.nav, activeId: page.id } }));
  }, [page]);
  useEffect(() => () => { window.dispatchEvent(new CustomEvent('ozirus:nav-theme', { detail: null })); }, []);
  useEffect(() => {
    const onAnchor = (e: Event) => {
      const idx = pages.findIndex(p => p.id === (e as CustomEvent<string>).detail);
      if (idx < 0 || !paged) return; // hors mode paginé : saut natif (scroll-padding-top gère le header)
      e.preventDefault();
      goTo(idx);
    };
    window.addEventListener('ozirus:goto-anchor', onAnchor);
    return () => window.removeEventListener('ozirus:goto-anchor', onAnchor);
  }, [paged, goTo, pages]);


  return (
    <MotionConfig reducedMotion="user">
    <main className="ozh" style={{ color: '#0A0A0A' }}>
      {/* Fond global : change de couleur à chaque page (mode paginé, grand écran). */}
      <div aria-hidden className="ozh-backdrop" style={{ background: page.bg }} />

      {/* Indicateur de page (grand écran) */}
      {paged && (
        <nav className="ozh-rail" aria-label="Pages" data-dark={page.dark ? '' : undefined}>
          {pages.map((p, i) => (
            <button key={p.id} onClick={() => goTo(i)} aria-current={i === active ? 'true' : undefined} aria-label={p.label}>
              <span className="ozh-rail-label">{p.label}</span>
              <span className="ozh-rail-dot" />
            </button>
          ))}
        </nav>
      )}

      {/* ══ 01 · ACCUEIL ══ */}
      <section id="accueil" data-page className="ozh-page" style={pageBg('accueil')}>
        <div className="ozh-container" style={{ textAlign: 'center' }}>
          {region === 'africa' ? (
            <h1 className="ozh-h1">
              Boostez votre chiffre d’affaires{' '}
              <span style={{ color: '#7967FF' }}>et votre productivité avec l’IA.</span>
            </h1>
          ) : (
            <h1 className="ozh-h1">
              Votre savoir s’enferme dans ChatGPT ou Claude.{' '}
              <span style={{ color: '#7967FF' }}>On vous le rend.</span>
            </h1>
          )}
          <p className="ozh-lead" style={{ margin: '0 auto 36px', maxWidth: 600 }}>
            {region === 'africa'
              ? 'L’IA répond à vos clients jour et nuit, suit votre stock et relance ceux qui vous doivent de l’argent. Sur un logiciel dédié, Telegram ou WhatsApp, et tout reste à vous.'
              : 'Vous dirigez une PME ? On automatise vos tâches avec une IA dont la mémoire, les règles et les méthodes restent chez vous.'}{' '}
            Vous portez un projet IA ? On le conçoit, le développe et le lance avec vous.
          </p>
          <div>
            <HeroChoice
              profile={profile}
              onPick={pickSector}
              onClear={clearProfile}
              onContact={label => { track('home_contact', { from: 'hero', sector: profile ?? '' }); openContactModal(sectorMessage(label)); }}
              onExplore={() => jumpTo('secteurs')}
              onGains={region === 'africa' ? () => jumpTo('gains') : undefined}
            />
          </div>
        </div>
      </section>

      {/* ══ VOS GAINS : Afrique uniquement ══ */}
      {region === 'africa' && (
        <section id="gains" data-page className="ozh-page" style={pageBg('gains')}>
          <AfricaGains onContact={m => { track('home_contact', { from: 'gains', sector: profile ?? '' }); openContactModal(m); }} />
        </section>
      )}

      {/* ══ 02 · VOTRE IA (positionnement) ══ */}
      <section id="votre-ia" data-page className="ozh-page ozh-dark" style={pageBg('votre-ia')}>
        <OwnYourAI
          region={region}
          onContact={() => {
            track('home_contact', { from: 'votre-ia', sector: profile ?? '' });
            openContactModal('Bonjour Ozirus, j’aimerais savoir ce que mon entreprise perdrait si elle changeait de fournisseur d’IA demain.');
          }}
        />
      </section>

      {/* ══ 03 · SECTEURS ══ */}
      <section id="secteurs" data-page className="ozh-page" style={pageBg('secteurs')}>
        <div className="ozh-container">
          <NearView fallback={<CarouselSkeleton />}>
            <SectorCarousel id={car.id} onChange={selectSector} />
          </NearView>
        </div>
      </section>

      {/* ══ 04 · SERVICES ══ */}
      <section id="services" data-page className="ozh-page ozh-dark" style={pageBg('services')}>
        <div className="ozh-container ozh-split">
          <div>
            <h2 className="ozh-h2" style={{ color: '#fff' }}>
              L’IA, intégrée
              <br />
              <span style={{ color: '#A99DFF' }}>sans jargon ni chantier.</span>
            </h2>
            <p className="ozh-lead" style={{ color: '#A3A3A3', maxWidth: 420 }}>
              Pour une entreprise qui veut gagner du temps comme pour un fondateur qui lance son produit : une seule équipe,
              du diagnostic à la mise en production.
            </p>
            <div className="ozh-method">
              {METHOD.map((m, i) => (
                <span key={m}>
                  {i > 0 && <i>→ </i>}
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div>
            {SERVICES.map((s, i) => (
              <div key={s.title} className="ozh-service-row">
                <span className="ozh-service-n">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <div style={{ fontSize: 'clamp(18px, 1.8vw, 22px)', fontWeight: 500, letterSpacing: '-0.02em', color: '#fff' }}>{s.title}</div>
                  <p style={{ fontSize: 14, lineHeight: 1.6, color: '#A3A3A3', margin: '6px 0 0' }}>{s.body}</p>
                  {s.href ? (
                    <Link href={s.href} className="ozh-service-link">Découvrir les offres <ArrowRight size={15} /></Link>
                  ) : (
                    <strong className="ozh-service-link">Prix chiffré pendant le diagnostic gratuit</strong>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 05 · PRODUITS : Ozirus OS, démo adaptée à la région (europe.ts) ══ */}
      <section id="produits" data-page className="ozh-page" style={pageBg('produits')}>
        <div className="ozh-container">
          <div>
            <NearView fallback={<StepperSkeleton intro={STEPPER_INTRO} />}>
              <OsStepper key={car.id} sectorId={car.base} carouselId={car.id} business={car.business} intro={STEPPER_INTRO} />
            </NearView>
          </div>
        </div>
      </section>

      {/* ══ 06 · PROJET IA (passerelle vers /mvp) ══ */}
      <section id="projet-ia" data-page className="ozh-page ozh-pia" style={pageBg('projet-ia')}>
        <div className="ozh-container ozh-split ozh-mvp">
          <div>
            <h2 className="ozh-h2 ozh-pia-title" style={{ fontSize: 'min(clamp(2.3rem, 4.4vw, 3.7rem), 6.4vh)' }}>
              Vous avez une idée&nbsp;?
              <br />
              <span>On la met en ligne.</span>
            </h2>
            <p className="ozh-lead" style={{ maxWidth: 440 }}>
              On conçoit et on lance la première version de votre application (MVP) en 15 ou 30 jours, à prix fixe.
            </p>
            <ul className="ozh-mvp-list">
              {MVP_PROMISES.map(p => (
                <li key={p.title}>
                  <span className="ozh-mvp-check" aria-hidden><Check size={13} strokeWidth={3} /></span>
                  <div>
                    <strong>{p.title}</strong>
                    <span>{p.body}</span>
                  </div>
                </li>
              ))}
            </ul>
            {/* les deux offres, en ligne de prix compacte (source : OFFERS / PROMO de app/mvp/theme.ts) */}
            <div className="ozh-pia-offers">
              {OFFERS.map(o => (
                <Link key={o.name} href="/mvp#offre" className="ozh-pia-offer">
                  <span className="ozh-pia-offer-name">En <em>{o.days} jours</em></span>
                  <span className="ozh-pia-offer-price">
                    <OfferPrice offer={o} />
                  </span>
                </Link>
              ))}
            </div>
            <Link href="/mvp" className="ozh-pill-btn ozh-pill-dark">
              Découvrir les offres <ArrowRight size={15} />
            </Link>
          </div>

          <div>
            <ProductOrbit />
          </div>
        </div>
      </section>

      {/* ══ 07 · RÉSULTATS ══ */}
      <section id="realisations" data-page className="ozh-page" style={pageBg('realisations')}>
        <div className="ozh-container">
          <div className="ozh-res-head">
            <h2 className="ozh-h2" style={{ margin: 0 }}>Des chiffres, pas des promesses</h2>
            <p className="ozh-lead" style={{ margin: 0, maxWidth: 340 }}>Résultats mesurés chez nos clients, sur leurs propres données.</p>
          </div>

          <div className="ozh-res-grid">
            {/* chiffre phare */}
            <div className="ozh-res-card ozh-res-hero">
              <div className="ozh-res-dots" aria-hidden>
                {Array.from({ length: 84 }, (_, i) => <span key={i} style={{ opacity: [40, 41, 42].includes(i) ? 1 : 0.22 }} />)}
              </div>
              <div className="ozh-res-big">{STATS[0].v}</div>
              <div className="ozh-res-label" style={{ color: 'rgba(255,255,255,.85)' }}>{STATS[0].l}</div>
            </div>

            {/* ROI */}
            <div className="ozh-res-card">
              <div className="ozh-res-v">{STATS[1].v}</div>
              <div className="ozh-res-label">{STATS[1].l}</div>
              <div className="ozh-res-bars" aria-hidden>
                {[3, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10].map((h, c) => (
                  <span key={c}>{Array.from({ length: 10 }, (_, r) => <i key={r} style={{ background: r < h ? '#7967FF' : '#ECEBF5' }} />)}</span>
                ))}
              </div>
            </div>

            {/* applications livrées (TEAM, lib/sectors/proof.ts) */}
            <div className="ozh-res-card" style={{ justifyContent: 'center' }}>
              <div className="ozh-res-v">{STATS[2].v}</div>
              <div className="ozh-res-label">{STATS[2].l}</div>
            </div>

            {/* cas clients */}
            {CASES.map(c => {
              const eu = region !== 'africa';
              const [client, field] = (eu ? c.titleEu : c.title).split(' · ');
              return (
                <details key={c.metric} className="ozh-res-card ozh-res-case">
                  <summary>
                    <span className="ozh-res-tag">{field}</span>
                    <span className="ozh-res-metric">
                      <CaseMetric metric={c.metric} xaf={c.metricXaf} /> <span>{c.metricLabel}</span>
                    </span>
                    <span className="ozh-res-client">{client}</span>
                    <span className="ozh-res-desc">{(eu && c.bodyEu) || c.body}</span>
                  </summary>
                  <p><strong>Ce qu’on a fait</strong> {(eu && c.doneEu) || c.done}</p>
                  <p><strong>Résultat</strong> <CaseMetric metric={c.metric} xaf={c.metricXaf} /> {c.result}</p>
                </details>
              );
            })}
          </div>
        </div>
      </section>

      <section id="equipe" data-page className="ozh-page" style={pageBg('equipe')}>
        <div className="ozh-container">
          <h2 className="ozh-h2">Ce qu’on construit, et qui le construit</h2>
          <ul className="ozh-projects">
            {/* le projet le plus proche du métier, l'exemple type, puis toujours Hazinance */}
            {[projectsFor(car.id, region).find(p => p.id !== 'hazinance')!, PROJECTS.hazinance].map((p, i) => (
              <li key={p.id} className="ozh-res-card" style={{ order: i * 2 }}>
                <strong>{p.name}</strong>
                <span className="ozh-project-field">{p.field}</span>
                <p>{nb(p.text)}</p>
                <span className="ozh-project-status">{p.status}{p.site && <>{' · '}<a href={`https://${p.site}`} target="_blank" rel="noopener noreferrer" aria-label={`Voir le site de ${p.name} (${p.site})`}>{p.site}</a></>}</span>
              </li>
            ))}
            <li className="ozh-res-card" style={{ order: 1 }}>
              <strong>{EXAMPLE.name}</strong>
              <span className="ozh-project-field">{EXAMPLE.field}</span>
              <p><b>Aujourd’hui :</b> {nb(EXAMPLE.before)}<br /><b>Avec l’IA :</b> {nb(EXAMPLE.after)}</p>
            </li>
          </ul>
          <ul className="ozh-team">
            {TEAM.map((m, i) => (
              <li key={m.name}>
                <strong>{m.name}</strong>
                <span>{m.role}</span>
                <p>{nb(m.proof)}</p>
                {i === 0 && <a href="https://www.linkedin.com/in/wilfried-fotie/" target="_blank" rel="noopener noreferrer">Son profil LinkedIn</a>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="questions" data-page className="ozh-page" style={pageBg('questions')}>
        <div className="ozh-container">
          <h2 className="ozh-h2">Vos questions, nos réponses</h2>
          <HomeFaq />
        </div>
      </section>

      <section id="contact" data-page className="ozh-page ozh-dark ozh-page-last" style={pageBg('contact')}>
        <div className="ozh-container" style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div>
            <h2 className="ozh-h1" style={{ color: '#fff', fontSize: 'clamp(2.4rem, 5.5vw, 4.6rem)' }}>
              Une entreprise à faire grandir,
              <br />
              un projet IA à lancer&nbsp;?
            </h2>
            <p className="ozh-lead" style={{ color: 'rgba(255,255,255,.8)', margin: '0 auto 32px', maxWidth: 520 }}>
              30 minutes pour comprendre votre besoin et repartir avec un plan clair et chiffré. Gratuit, sans engagement.
            </p>
            <ContactActions profile={profile} />
          </div>
        </div>
        <footer className="ozh-container ozh-footer">
          <span>© {new Date().getFullYear()} Ozirus Agency</span>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <Link href="/architecture-cognitive">Architecture cognitive</Link>
            <Link href="/terms">Conditions</Link>
            <Link href="/privacy">Confidentialité</Link>
            <CookieSettingsLink />
            <a href="mailto:wilfried@ozirus.agency" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Mail size={13} /> wilfried@ozirus.agency
            </a>
          </div>
        </footer>
      </section>
    </main>
    </MotionConfig>
  );
}

/** Prix d'une offre MVP (prix affiché), en FCFA pour un visiteur africain (grille dédiée). */
function OfferPrice({ offer }: { offer: (typeof OFFERS)[number] }) {
  const cur = useCurrency();
  const full = offerPrice(offer, cur);
  return (
    <>
      {formatOfferPrice(promoPrice(full), cur)}<small>HT</small>
    </>
  );
}

/** FAQ visible (réponses dans le HTML serveur) + JSON-LD FAQPage au texte identique. */
function HomeFaq() {
  const faq = homeFaq(useCurrency());
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="ozh-faq">
        {faq.map((f, i) => (
          <details key={f.q} name="home-faq" open={i === 0}>
            <summary>{f.q}</summary>
            <p>{f.a}{f.href && <> <Link href={f.href}>{f.link}</Link></>}</p>
          </details>
        ))}
      </div>
    </>
  );
}

function ContactActions({ profile }: { profile: string | null }) {
  const africa = useRegion() === 'africa';
  const label = useSectorLabel();
  const msg = encodeURIComponent(sectorMessage(profile ? label(profile) : null));
  const whatsapp = (
    <a href={`https://wa.me/237694086571?text=${msg}`} target="_blank" rel="noopener noreferrer" className="ozh-pill-btn"><MessageCircle size={15} /> WhatsApp</a>
  );
  return (
    <div className="ozh-contact-actions">
      {africa && whatsapp}
      <ContactButton profile={profile} from="contact" className="ozh-pill-btn">
        Obtenir mon diagnostic <ArrowRight size={15} />
      </ContactButton>
      {!africa && whatsapp}
    </div>
  );
}

/** Bouton de contact : modale pré-remplie avec le métier choisi dans le hero. */
function ContactButton({ profile, from, className, style, children }: { profile: string | null; from: string; className: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const label = useSectorLabel();
  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => { track('home_contact', { from, sector: profile ?? '' }); openContactModal(profile ? sectorMessage(label(profile)) : undefined); }}
    >
      {children}
    </button>
  );
}

/** Chiffre d'un cas client, en FCFA pour un visiteur africain (lib/currency.tsx). */
function CaseMetric({ metric, xaf }: { metric: string; xaf?: string }) {
  const cur = useCurrency();
  return <>{cur === 'XAF' && xaf ? xaf : metric}</>;
}
