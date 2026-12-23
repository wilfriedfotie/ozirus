'use client';

/**
 * Devise d'affichage (home et landing /mvp) : FCFA pour un visiteur depuis un pays africain, euro sinon.
 * Le pays vient de /api/geo (en-tête Vercel `x-vercel-ip-country`), lu une fois puis gardé dans
 * localStorage (7 jours). Forçage pour tester : `?cur=XAF` ou `?cur=EUR` dans l'URL (mémorisé aussi).
 * Rendu initial en euro (comme le serveur), puis bascule éventuelle après lecture : pas d'écart
 * d'hydratation.
 * Les montants des démos sont stockés en euros et convertis au taux fixe (1 € = 655,957 FCFA).
 */
import { createContext, useContext, useEffect, useState } from 'react';
import { formatMoney } from '@/components/home/osData';

export type Currency = 'EUR' | 'XAF';

// 54 pays d'Afrique (ISO 3166-1 alpha-2).
const AFRICA = new Set([
  'DZ', 'AO', 'BJ', 'BW', 'BF', 'BI', 'CV', 'CM', 'CF', 'TD', 'KM', 'CD', 'CG', 'CI', 'DJ', 'EG', 'GQ', 'ER',
  'SZ', 'ET', 'GA', 'GM', 'GH', 'GN', 'GW', 'KE', 'LS', 'LR', 'LY', 'MG', 'MW', 'ML', 'MR', 'MU', 'MA', 'MZ',
  'NA', 'NE', 'NG', 'RW', 'ST', 'SN', 'SC', 'SL', 'SO', 'ZA', 'SS', 'SD', 'TZ', 'TG', 'TN', 'UG', 'ZM', 'ZW',
]);

const KEY = 'ozirus_currency';
const TTL = 7 * 24 * 3600 * 1000;
/** Choix manuel de région (sélecteur du header) : prévient toutes les instances déjà montées. */
const CHANGE_EVENT = 'ozirus:currency-change';
const MANUAL_TTL = 90 * 24 * 3600 * 1000;

/** Le visiteur choisit sa région (Afrique = FCFA, Europe = €) : mémorisé 90 jours, appliqué partout tout de suite. */
export function chooseCurrency(c: Currency) {
  try { localStorage.setItem(KEY, JSON.stringify({ c, t: Date.now(), manual: true })); } catch { /* navigation privée */ }
  window.dispatchEvent(new CustomEvent<Currency>(CHANGE_EVENT, { detail: c }));
}

const CurrencyCtx = createContext<Currency>('EUR');

/**
 * Devise du visiteur (détection, mémorisation, forçage `?cur=`) et `ready` : vrai une fois la réponse
 * connue (forçage, mémoire ou /api/geo), ou après `timeout` ms sans réponse (on reste alors en euro).
 */
export function useDetectedCurrencyState(timeout = 1500): { cur: Currency; ready: boolean } {
  const [state, setState] = useState<{ cur: Currency; ready: boolean }>({ cur: 'EUR', ready: false });
  useEffect(() => {
    const set = (c: Currency) => setState({ cur: c, ready: true });
    const onChange = (e: Event) => set((e as CustomEvent<Currency>).detail);
    window.addEventListener(CHANGE_EVENT, onChange);
    const off = () => window.removeEventListener(CHANGE_EVENT, onChange);
    const save = (c: Currency) => {
      set(c);
      try { localStorage.setItem(KEY, JSON.stringify({ c, t: Date.now() })); } catch { /* navigation privée */ }
    };
    const forced = new URLSearchParams(window.location.search).get('cur')?.toUpperCase();
    if (forced === 'XAF' || forced === 'EUR') { save(forced); return off; }
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { c: Currency; t: number; manual?: boolean } | null;
      if (saved && Date.now() - saved.t < (saved.manual ? MANUAL_TTL : TTL) && (saved.c === 'XAF' || saved.c === 'EUR')) { set(saved.c); return off; }
    } catch { /* valeur illisible : on redemande */ }
    let alive = true;
    const giveUp = window.setTimeout(() => setState(s => (s.ready ? s : { ...s, ready: true })), timeout);
    fetch('/api/geo', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then((d: { country?: string | null } | null) => { if (alive && d) save(d.country && AFRICA.has(d.country) ? 'XAF' : 'EUR'); })
      .catch(() => { if (alive) setState(s => ({ ...s, ready: true })); });
    return () => { alive = false; window.clearTimeout(giveUp); off(); };
  }, [timeout]);
  return state;
}

/** Devise du visiteur (euro tant que la détection n'a pas répondu). Une seule fois par page. */
export function useDetectedCurrency(): Currency {
  return useDetectedCurrencyState().cur;
}

/**
 * Région du visiteur, pour les récits des pages secteur : `africa` (WhatsApp, Mobile Money, FCFA) ou
 * `world` (e-mail, site, téléphone, carte, euros). Même détection et même forçage que la devise.
 */
export type Region = 'africa' | 'world';
export function useDetectedRegion(): { region: Region; ready: boolean } {
  const { cur, ready } = useDetectedCurrencyState();
  return { region: cur === 'XAF' ? 'africa' : 'world', ready };
}

const CurrencyReadyCtx = createContext(false);
export const useCurrencyReady = () => useContext(CurrencyReadyCtx);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const { cur, ready } = useDetectedCurrencyState();
  return (
    <CurrencyCtx.Provider value={cur}>
      <CurrencyReadyCtx.Provider value={ready}>{children}</CurrencyReadyCtx.Provider>
    </CurrencyCtx.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyCtx);

/** Formateur des montants stockés en euros, dans la devise du visiteur. */
export function useMoney() {
  const cur = useCurrency();
  return (eur: number) => formatMoney(eur, cur);
}

/**
 * Région du visiteur sous un CurrencyProvider (home) : même source que la devise affichée, pour que
 * les lieux, canaux et moyens de paiement suivent toujours les prix (FCFA = Afrique, € = Europe).
 */
export const useRegion = (): Region => (useCurrency() === 'XAF' ? 'africa' : 'world');
