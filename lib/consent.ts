/**
 * Consentement cookies / traceurs (RGPD, recommandations CNIL).
 *
 * Seule la mesure d'audience (Vercel Web Analytics) dépend du consentement : le reste de ce que le site
 * garde sur l'appareil est strictement fonctionnel (devise / région détectée, son de la landing MVP,
 * loader déjà vu, choix de consentement lui-même) et exempté.
 *
 * Le choix est gardé 6 mois dans un cookie first-party `ozirus_consent`, posé sur `.ozirus.agency` en
 * production pour être partagé avec les sous-domaines (mvp., resto., cdc., formation.) : le visiteur ne
 * répond qu'une fois. En local, cookie limité à l'hôte.
 */

export type ConsentChoice = { analytics: boolean; at: number; v: 1 };

const COOKIE = 'ozirus_consent';
const MAX_AGE_S = 60 * 60 * 24 * 182; // 6 mois, puis on redemande
export const CONSENT_EVENT = 'ozirus:consent-change';
export const OPEN_SETTINGS_EVENT = 'ozirus:open-cookie-settings';

function cookieDomain(): string {
  const h = window.location.hostname;
  return h === 'ozirus.agency' || h.endsWith('.ozirus.agency') ? '; domain=.ozirus.agency' : '';
}

export function readConsent(): ConsentChoice | null {
  if (typeof document === 'undefined') return null;
  const raw = document.cookie.split('; ').find(c => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw)) as ConsentChoice;
    if (c.v !== 1 || typeof c.analytics !== 'boolean') return null;
    if (Date.now() - c.at > MAX_AGE_S * 1000) return null;
    return c;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean): ConsentChoice {
  const c: ConsentChoice = { analytics, at: Date.now(), v: 1 };
  const secure = window.location.protocol === 'https:' ? '; secure' : '';
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(c))}; path=/; max-age=${MAX_AGE_S}; samesite=lax${cookieDomain()}${secure}`;
  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: c }));
  return c;
}

/** La mesure d'audience est-elle autorisée en ce moment ? (relu à chaque envoi : un retrait prend effet tout de suite) */
export const analyticsAllowed = () => readConsent()?.analytics === true;

/** Rouvre le panneau de choix (lien « Gérer mes cookies » des pieds de page). */
export const openCookieSettings = () => window.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT));
