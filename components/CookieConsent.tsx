'use client';

/**
 * Bandeau de consentement (RGPD / CNIL) : « Tout refuser » aussi simple que « Tout accepter », rien
 * d'activé avant le choix, panneau « Personnaliser », rouvrable depuis les pieds de page
 * (openCookieSettings). Le choix pilote réellement la mesure d'audience (cf. LayoutClientWrapper).
 * DA Ozirus : carte blanche arrondie, DM Sans, primaire #7967FF, pas d'icône ni de pastille.
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { OPEN_SETTINGS_EVENT, readConsent, saveConsent } from '@/lib/consent';

const INK = '#0A0A0A';
const MUTED = '#525252';
const LINE = '#E4E4E7';
const PRIMARY = '#7967FF';

const btn = (primary: boolean): React.CSSProperties => ({
  flex: 1,
  height: 42,
  borderRadius: 99,
  border: 'none',
  cursor: 'pointer',
  font: 'inherit',
  fontSize: 14,
  fontWeight: 600,
  background: primary ? PRIMARY : '#F4F4F5',
  color: primary ? '#fff' : INK,
});

function Switch({ on, onChange, disabled, label }: { on: boolean; onChange?: (v: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!on)}
      style={{
        width: 40, height: 24, borderRadius: 99, border: 'none', padding: 2, flexShrink: 0,
        background: on ? PRIMARY : '#D4D4D8', opacity: disabled ? 0.55 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer', transition: 'background .2s',
      }}
    >
      <span style={{ display: 'block', width: 20, height: 20, borderRadius: 99, background: '#fff', transform: `translateX(${on ? 16 : 0}px)`, transition: 'transform .2s' }} />
    </button>
  );
}

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    if (!readConsent()) setOpen(true);
    const reopen = () => {
      setAnalytics(readConsent()?.analytics ?? false);
      setCustom(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
  }, []);

  const choose = (value: boolean) => {
    saveConsent(value);
    setOpen(false);
    setCustom(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-title"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed', left: 16, bottom: 'max(16px, env(safe-area-inset-bottom))', zIndex: 900,
            width: 'min(420px, calc(100vw - 32px))', background: '#fff', color: INK, borderRadius: 22,
            padding: 20, boxShadow: '0 0 0 1px rgba(0,0,0,.06), 0 24px 60px -20px rgba(0,0,0,.35)',
            fontFamily: 'var(--font-sans-loaded), sans-serif',
          }}
        >
          <h2 id="cookie-title" style={{ margin: '0 0 6px', fontSize: 15.5, fontWeight: 600, letterSpacing: '-0.01em' }}>
            {custom ? 'Vos préférences' : 'Vos données, votre choix'}
          </h2>

          {!custom ? (
            <p style={{ margin: '0 0 16px', fontSize: 13.5, lineHeight: 1.55, color: MUTED }}>
              On aimerait mesurer l’audience du site, de façon anonyme et sans cookie publicitaire, pour savoir quelles
              pages vous sont utiles. Rien n’est activé sans votre accord.{' '}
              <a href="/cookies" style={{ color: INK, fontWeight: 600, textUnderlineOffset: 3 }}>En savoir plus</a>
            </p>
          ) : (
            <ul style={{ listStyle: 'none', margin: '4px 0 16px', padding: 0 }}>
              <li style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '12px 0', borderTop: `1px solid ${LINE}` }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>Nécessaires</p>
                  <p style={{ margin: '3px 0 0', fontSize: 13, lineHeight: 1.5, color: MUTED }}>
                    Devise et région affichées, réglages de la page, mémorisation de ce choix. Toujours actifs.
                  </p>
                </div>
                <Switch on disabled label="Nécessaires, toujours actifs" />
              </li>
              <li style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '12px 0', borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>Mesure d’audience</p>
                  <p style={{ margin: '3px 0 0', fontSize: 13, lineHeight: 1.5, color: MUTED }}>
                    Pages vues et clics sur les boutons, anonymes (Vercel Web Analytics). Aucun cookie publicitaire, aucune revente.
                  </p>
                </div>
                <Switch on={analytics} onChange={setAnalytics} label="Mesure d’audience" />
              </li>
            </ul>
          )}

          {!custom ? (
            <>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" style={btn(false)} onClick={() => choose(false)}>Tout refuser</button>
                <button type="button" style={btn(true)} onClick={() => choose(true)}>Tout accepter</button>
              </div>
              <button
                type="button"
                onClick={() => { setAnalytics(false); setCustom(true); }}
                style={{ display: 'block', margin: '12px auto 0', border: 'none', background: 'none', font: 'inherit', fontSize: 13, fontWeight: 600, color: MUTED, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                Personnaliser
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" style={btn(false)} onClick={() => choose(false)}>Tout refuser</button>
              <button type="button" style={btn(true)} onClick={() => choose(analytics)}>Enregistrer</button>
            </div>
          )}
        </motion.section>
      )}
    </AnimatePresence>
  );
}
