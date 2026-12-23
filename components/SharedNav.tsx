'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { usePathname, useSelectedLayoutSegment } from 'next/navigation';
import { ArrowRight, ChevronDown, Search } from 'lucide-react';
import { useMainSiteHref } from '@/lib/useMainSiteHref';
import RegionSwitch from './RegionSwitch';
import { useDetectedRegion } from '@/lib/currency';
import { ALL_SECTORS } from '@/lib/sectors';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

interface NavAnchor { label: string; href: string }

/** Thème imposé par la page affichée (événement `ozirus:nav-theme`). */
export interface NavTheme {
  dark: boolean;
  bg: string;
  ctaBg?: string;
  ctaColor?: string;
  accent?: string;
  activeId?: string;
}

interface Props {
  anchors?: NavAnchor[];
  ctaLabel?: string;
  ctaHref?: string;
  dark?: boolean;
  onContactClick?: () => void;
}

// Ozirus OS (#produits) n'existe sur la home que pour l'Afrique ; ailleurs, le lien mène au positionnement.
const landingAnchors = (africa: boolean): NavAnchor[] => [
  { label: 'Services', href: '#services' },
  africa ? { label: 'Produits', href: '#produits' } : { label: 'Votre IA', href: '#votre-ia' },
  { label: 'Résultats', href: '#realisations' },
];

// Lien vers la landing MVP (porteurs de projet IA), affiché sur toutes les pages du site.
const MVP_LINK: NavAnchor = { label: 'Développer mon application', href: '/mvp' };

export default function SharedNav({ anchors: propAnchors, ctaLabel: propCtaLabel, ctaHref: propCtaHref, dark: propDark = false, onContactClick }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [sectorsOpen, setSectorsOpen] = useState(false);
  const [mobileSectorsOpen, setMobileSectorsOpen] = useState(false);
  const [sectorQuery, setSectorQuery] = useState('');
  const sectorsRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  const siteHref = useMainSiteHref();
  const africa = useDetectedRegion().region === 'africa';
  // Route réellement rendue (sur un sous-domaine, `pathname` vaut `/` quelle que soit la page).
  const route = segment ? `/${segment}` : pathname;
  const isLanding = route === '/';
  const isSectorsRoute = route === '/secteurs' || pathname.startsWith('/secteurs');

  const filteredSectors = useMemo(() => {
    const q = norm(sectorQuery.trim());
    if (!q) return ALL_SECTORS;
    return ALL_SECTORS.filter(s => norm(s.name).includes(q));
  }, [sectorQuery]);

  // Ferme le dropdown Secteurs au clic extérieur, sur Échap ou au changement de route.
  useEffect(() => {
    setSectorsOpen(false);
    setMobileSectorsOpen(false);
    setSectorQuery('');
  }, [pathname]);

  useEffect(() => {
    if (!sectorsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (sectorsRef.current && !sectorsRef.current.contains(e.target as Node)) {
        setSectorsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSectorsOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [sectorsOpen]);

  /* ── auto-config based on route ── */
  const config = {
    ctaLabel: propCtaLabel || 'Diagnostic gratuit',
    ctaHref: propCtaHref || '#contact',
    dark: propDark,
  };

  const { ctaLabel, ctaHref } = config;

  // Sur la landing page : les 3 ancres de la page courante, puis le lien vers l'offre MVP
  const navLinks = isLanding
    ? [...(propAnchors ?? landingAnchors(africa)), { ...MVP_LINK, href: siteHref(MVP_LINK.href) }]
    : [
        ...landingAnchors(africa).map(a => ({ ...a, href: siteHref(`/${a.href}`) })),
        { ...MVP_LINK, href: siteHref(MVP_LINK.href) },
      ];

  // Une page peut piloter la couleur de la nav (ex. la home : la nav prend la couleur de la page
  // affichée) via l'événement `ozirus:nav-theme`. Réinitialisé à chaque changement de route.
  const [pageTheme, setPageTheme] = useState<NavTheme | null>(null);
  useEffect(() => {
    setPageTheme(null);
    const onTheme = (e: Event) => setPageTheme((e as CustomEvent<NavTheme | null>).detail);
    window.addEventListener('ozirus:nav-theme', onTheme);
    return () => window.removeEventListener('ozirus:nav-theme', onTheme);
  }, [route]);

  const dark = pageTheme ? pageTheme.dark : config.dark;
  const activeId = pageTheme?.activeId;

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === '#contact' && onContactClick) {
      e.preventDefault();
      onContactClick();
      setMenuOpen(false);
      return;
    }
    // Ancre de la page : si la page gère elle-même la navigation (home paginée), elle annule
    // l'événement `ozirus:goto-anchor` et on n'effectue pas le saut natif.
    if (href.startsWith('#')) {
      const evt = new CustomEvent('ozirus:goto-anchor', { detail: href.slice(1), cancelable: true });
      if (!window.dispatchEvent(evt)) e.preventDefault();
      setMenuOpen(false);
    }
  };

  /* ── responsive detection ── */
  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  /* close menu on resize to desktop */
  useEffect(() => {
    if (!isMobile) setMenuOpen(false);
  }, [isMobile]);

  /* lock body scroll when mobile menu is open */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  // `segment` suit la route rendue (et non l'URL) : sur mvp.ozirus.agency, l'URL est `/`
  // mais la page rendue est `/mvp`. Les landings sur sous-domaine ont leur propre header.
  if (pathname.startsWith('/admin') || segment === 'mvp' || segment === 'formation-ia' || segment === 'resto' || segment === 'cdc' || segment === 'book' || segment === 'partners' || segment === 'ressources' || segment === 'ozia') return null;

  /* ── theme tokens ── */
  const textColor     = dark ? 'rgba(255,255,255,0.65)' : '#555';
  const borderColor   = dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const bgColor       = pageTheme ? pageTheme.bg : dark ? 'rgba(10,10,15,0.92)' : 'rgba(255,255,255,0.92)';
  const ctaBg         = pageTheme?.ctaBg ?? '#7967FF';
  const accent        = pageTheme?.accent ?? '#7967FF'; // lien actif / survol de la barre
  const ctaColor      = pageTheme?.ctaColor ?? '#fff';
  const logoFilter    = dark
    ? 'brightness(0) invert(1)'
    : 'brightness(0) saturate(100%) invert(43%) sepia(91%) saturate(2126%) hue-rotate(224deg) brightness(101%) contrast(101%)';

  /* burger bar colors */
  const burgerBarBg = dark ? 'rgba(255,255,255,0.85)' : '#0F172A';
  const burgerBtnBg = dark ? 'rgba(255,255,255,0.08)' : '#F1F4F9';
  const burgerBtnBorder = dark ? 'rgba(255,255,255,0.12)' : '#E4E8EF';

  /* mobile drawer colors */
  const drawerBg = dark ? '#0A0A0F' : '#fff';
  const drawerBorder = dark ? 'rgba(255,255,255,0.06)' : '#E4E8EF';
  const drawerLinkColor = dark ? 'rgba(255,255,255,0.7)' : '#475569';
  const drawerSectionLabel = dark ? 'rgba(255,255,255,0.3)' : '#bbb';

  const showBurger = isMobile;
  // Sélecteur Afrique / Europe : seulement là où le contenu change selon la région.
  const showRegion = isLanding || isSectorsRoute;

  return (
    <>
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        borderBottom: `1px solid ${borderColor}`,
        background: bgColor, backdropFilter: 'blur(12px)',
        transition: 'background-color .9s cubic-bezier(.22,1,.36,1), border-color .9s',
      }}>
        <div style={{
          maxWidth: 1080, margin: '0 auto', height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px',
        }}>
          {/* logo */}
          <a
            href={isLanding ? '#accueil' : siteHref('/')}
            onClick={e => {
              if (isLanding) handleAnchorClick(e, '#accueil');
            }}
            style={{ flexShrink: 0 }}
          >
            <img src="/logo.png" alt="Ozirus" style={{ height: 30, filter: logoFilter }} />
          </a>

          {/* desktop nav (hidden on mobile) */}
          {!isMobile && (
            <nav style={{ flex: 1, display: 'flex', gap: 30, alignItems: 'center', justifyContent: 'center', padding: '0 28px' }}>
              {/* Menu déroulant Secteurs */}
              <div ref={sectorsRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setSectorsOpen(o => !o)}
                  aria-expanded={sectorsOpen}
                  aria-haspopup="menu"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    color: (isSectorsRoute || activeId === 'secteurs' || sectorsOpen) ? accent : textColor,
                    fontSize: 14,
                    fontWeight: (isSectorsRoute || activeId === 'secteurs' || sectorsOpen) ? 600 : 500,
                    fontFamily: 'inherit',
                    transition: 'color 0.15s',
                    whiteSpace: 'nowrap',
                    position: 'relative',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = accent)}
                  onMouseLeave={e =>
                    (e.currentTarget.style.color =
                      isSectorsRoute || activeId === 'secteurs' || sectorsOpen ? accent : textColor)
                  }
                >
                  Secteurs
                  <ChevronDown
                    size={14}
                    style={{
                      transform: sectorsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.18s',
                    }}
                  />
                  {(isSectorsRoute || activeId === 'secteurs') && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: -6,
                        left: 0,
                        right: 19,
                        height: 1.5,
                        borderRadius: 99,
                        background: accent,
                      }}
                    />
                  )}
                </button>

                {sectorsOpen && (
                  <div
                    role="menu"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 14px)',
                      left: -24,
                      width: 540,
                      maxWidth: 'calc(100vw - 48px)',
                      borderRadius: 18,
                      background: dark ? '#111116' : '#FFFFFF',
                      border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : '#E4E4E7'}`,
                      boxShadow: '0 24px 60px -20px rgba(0,0,0,0.28)',
                      overflow: 'hidden',
                      zIndex: 80,
                    }}
                  >
                    {/* Recherche rapide */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '10px 14px',
                        borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : '#F0F0F2'}`,
                      }}
                    >
                      <Search size={14} color={dark ? '#A1A1AA' : '#71717A'} />
                      <input
                        value={sectorQuery}
                        onChange={e => setSectorQuery(e.target.value)}
                        placeholder="Choisir un secteur d’activité…"
                        aria-label="Rechercher un secteur"
                        autoFocus
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          background: 'transparent',
                          font: 'inherit',
                          fontSize: 13.5,
                          color: dark ? '#FFFFFF' : '#0A0A0A',
                        }}
                      />
                    </div>

                    {/* Grille des 17 secteurs */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: 4,
                        padding: 10,
                        maxHeight: 340,
                        overflowY: 'auto',
                      }}
                    >
                      {filteredSectors.length === 0 ? (
                        <div
                          style={{
                            gridColumn: '1 / -1',
                            padding: '14px 10px',
                            fontSize: 13,
                            color: dark ? '#A1A1AA' : '#71717A',
                          }}
                        >
                          Aucun secteur trouvé.
                        </div>
                      ) : (
                        filteredSectors.map(sec => {
                          const isCurrent = pathname === `/secteurs/${sec.slug}`;
                          return (
                            <a
                              key={sec.slug}
                              href={siteHref(`/secteurs/${sec.slug}`)}
                              role="menuitem"
                              onClick={() => setSectorsOpen(false)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 9,
                                padding: '8px 10px',
                                borderRadius: 10,
                                textDecoration: 'none',
                                fontSize: 13.5,
                                fontWeight: isCurrent ? 600 : 500,
                                color: isCurrent ? '#7967FF' : dark ? '#E4E4E7' : '#18181B',
                                background: isCurrent
                                  ? dark
                                    ? 'rgba(121,103,255,0.16)'
                                    : '#F4F2FF'
                                  : 'transparent',
                                transition: 'background 0.12s, color 0.12s',
                              }}
                              onMouseEnter={e => {
                                e.currentTarget.style.background = dark ? 'rgba(255,255,255,0.06)' : '#F4F4F5';
                                e.currentTarget.style.color = '#7967FF';
                              }}
                              onMouseLeave={e => {
                                e.currentTarget.style.background = isCurrent
                                  ? dark
                                    ? 'rgba(121,103,255,0.16)'
                                    : '#F4F2FF'
                                  : 'transparent';
                                e.currentTarget.style.color = isCurrent ? '#7967FF' : dark ? '#E4E4E7' : '#18181B';
                              }}
                            >
                              <span
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  background: sec.accent,
                                  flexShrink: 0,
                                }}
                              />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {sec.name}
                              </span>
                            </a>
                          );
                        })
                      )}
                    </div>

                    {/* Pied du menu : lien vers le hub */}
                    <div
                      style={{
                        padding: '10px 14px',
                        borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : '#F0F0F2'}`,
                        background: dark ? 'rgba(255,255,255,0.03)' : '#FAFAFA',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontSize: 12, color: dark ? '#A1A1AA' : '#71717A' }}>
                        Exemples et rentabilité par métier
                      </span>
                      <a
                        href={siteHref('/secteurs')}
                        onClick={() => setSectorsOpen(false)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: '#7967FF',
                          textDecoration: 'none',
                        }}
                      >
                        Tous les secteurs ({ALL_SECTORS.length}) <ArrowRight size={13} />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {navLinks.map(({ href, label }) => {
                const isAnchor = href.startsWith('#');
                const anchorId = isAnchor ? href.slice(1) : null;
                const isActive = anchorId ? activeId === anchorId : false;

                return (
                  <a
                    key={href}
                    href={href}
                    onClick={e => {
                      if (isAnchor) handleAnchorClick(e, href);
                    }}
                    style={{
                      color: isActive ? accent : textColor,
                      textDecoration: 'none', fontSize: 14,
                      fontWeight: isActive ? 600 : 500,
                      transition: 'color 0.15s', whiteSpace: 'nowrap',
                      position: 'relative',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = accent)}
                    onMouseLeave={e => (e.currentTarget.style.color = isActive ? accent : textColor)}
                  >
                    {label}
                    {isActive && (
                      <span style={{
                        position: 'absolute', bottom: -6, left: 0, right: 0,
                        height: 1.5, borderRadius: 99, background: accent,
                      }} />
                    )}
                  </a>
                );
              })}
            </nav>
          )}

          {/* right side: CTA (desktop only) + burger (mobile) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            {/* marché (home et pages secteur : le contenu en dépend) */}
            {!showBurger && showRegion && (
              <RegionSwitch color={textColor} activeBg={ctaBg} activeInk={ctaColor} line={dark ? 'rgba(255,255,255,0.16)' : '#E4E4E7'} />
            )}
            {/* CTA desktop */}
            {!showBurger && (
              <a
                href={ctaHref}
                onClick={(e) => handleAnchorClick(e, ctaHref)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: ctaBg, color: ctaColor, padding: '9px 18px',
                  borderRadius: 999, fontSize: 14, fontWeight: 600,
                  textDecoration: 'none', transition: 'background 0.4s, color 0.4s, opacity 0.15s', whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => (e.currentTarget.style.opacity = '0.88')}
                onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
              >
                {ctaLabel}
              </a>
            )}

            {/* burger button — mobile */}
            {showBurger && (
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                aria-expanded={menuOpen}
                style={{
                  background: burgerBtnBg,
                  border: `1.5px solid ${burgerBtnBorder}`,
                  borderRadius: 8,
                  width: 38, height: 38,
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  gap: 5, cursor: 'pointer',
                }}
              >
                <span style={{
                  width: 16, height: 1.5, background: burgerBarBg, borderRadius: 1, display: 'block',
                  transition: 'transform 0.2s',
                  transform: menuOpen ? 'rotate(45deg) translateY(3.5px)' : 'none',
                }} />
                <span style={{
                  width: 16, height: 1.5, background: burgerBarBg, borderRadius: 1, display: 'block',
                  opacity: menuOpen ? 0 : 1, transition: 'opacity 0.2s',
                }} />
                <span style={{
                  width: 16, height: 1.5, background: burgerBarBg, borderRadius: 1, display: 'block',
                  transition: 'transform 0.2s',
                  transform: menuOpen ? 'rotate(-45deg) translateY(-3.5px)' : 'none',
                }} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Mobile full-screen drawer ── */}
      {showBurger && menuOpen && (
        <>
          {/* backdrop */}
          <div
            onClick={() => setMenuOpen(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 48,
              background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
            }}
          />

          {/* drawer */}
          <div style={{
            position: 'fixed', top: 64, left: 0, right: 0, bottom: 0,
            zIndex: 49,
            background: drawerBg,
            borderTop: `1px solid ${drawerBorder}`,
            overflowY: 'auto',
            display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ flex: 1, padding: '24px 24px 32px', display: 'flex', flexDirection: 'column' }}>

              {/* pages navigation */}
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: drawerSectionLabel, marginBottom: 12 }}>
                  Sur cette page
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {/* Secteurs (accordéon mobile) */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setMobileSectorsOpen(o => !o)}
                      aria-expanded={mobileSectorsOpen}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        fontSize: 15,
                        fontWeight: isSectorsRoute || mobileSectorsOpen ? 600 : 500,
                        color: isSectorsRoute ? '#7967FF' : drawerLinkColor,
                        background: isSectorsRoute ? 'rgba(121,103,255,0.08)' : 'transparent',
                        border: 'none',
                        borderRadius: 8,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        textAlign: 'left',
                      }}
                    >
                      <span>Secteurs ({ALL_SECTORS.length})</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: mobileSectorsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.18s',
                        }}
                      />
                    </button>
                    {mobileSectorsOpen && (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 2,
                          padding: '6px 0 10px 14px',
                          borderLeft: `2px solid ${dark ? 'rgba(121,103,255,0.3)' : '#EDE9FE'}`,
                          marginLeft: 14,
                          marginTop: 4,
                        }}
                      >
                        <a
                          href={siteHref('/secteurs')}
                          onClick={() => setMenuOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 10px',
                            fontSize: 13.5,
                            fontWeight: 600,
                            color: '#7967FF',
                            textDecoration: 'none',
                            borderRadius: 6,
                          }}
                        >
                          Voir tous les secteurs <ArrowRight size={13} />
                        </a>
                        {ALL_SECTORS.map(sec => (
                          <a
                            key={sec.slug}
                            href={siteHref(`/secteurs/${sec.slug}`)}
                            onClick={() => setMenuOpen(false)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              padding: '8px 10px',
                              fontSize: 14,
                              color: pathname === `/secteurs/${sec.slug}` ? '#7967FF' : drawerLinkColor,
                              fontWeight: pathname === `/secteurs/${sec.slug}` ? 600 : 400,
                              textDecoration: 'none',
                              borderRadius: 6,
                            }}
                          >
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: sec.accent, flexShrink: 0 }} />
                            {sec.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {navLinks.map(({ href, label }) => {
                    const isAnchor = href.startsWith('#');
                    const anchorId = isAnchor ? href.slice(1) : null;
                    const isActive = anchorId ? activeId === anchorId : false;

                    return (
                      <a
                        key={href}
                        href={href}
                        onClick={(e) => {
                          if (isAnchor) handleAnchorClick(e, href);
                          setMenuOpen(false);
                        }}
                        style={{
                          display: 'block', padding: '12px 14px',
                          fontSize: 15, fontWeight: isActive ? 600 : 500,
                          color: isActive ? '#7967FF' : drawerLinkColor,
                          textDecoration: 'none', borderRadius: 8,
                          background: isActive ? 'rgba(121,103,255,0.08)' : 'transparent',
                          transition: 'background 0.12s, color 0.12s',
                        }}
                      >
                        {label}
                        {isActive && (
                          <span style={{
                            display: 'inline-block', marginLeft: 8,
                            width: 6, height: 6, borderRadius: '50%', background: '#7967FF',
                            verticalAlign: 'middle',
                          }} />
                        )}
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* separator before CTA */}
              <div style={{ height: 1, background: drawerBorder, marginBottom: 24, marginTop: 'auto' }} />

              {showRegion && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: drawerLinkColor }}>Votre marché</span>
                  <RegionSwitch color={drawerLinkColor} activeBg="#7967FF" activeInk="#fff" line={drawerBorder} />
                </div>
              )}

              {/* CTA */}
              <a
                href={ctaHref}
                onClick={(e) => {
                  handleAnchorClick(e, ctaHref);
                  setMenuOpen(false);
                }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: '#7967FF', color: '#fff',
                  padding: '14px 20px', borderRadius: 8,
                  fontSize: 15, fontWeight: 600, textDecoration: 'none',
                  boxShadow: '0 4px 20px rgba(121,103,255,0.3)',
                  transition: 'background 0.15s',
                }}
              >
                {ctaLabel}
              </a>

            </div>
          </div>
        </>
      )}
    </>
  );
}
