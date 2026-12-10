'use client';

/**
 * Sélecteur de région du header (home et pages secteur) : déjà positionné sur la région détectée
 * (lib/currency.tsx). On ne demande pas au visiteur où il est ; on lui laisse corriger (VPN, diaspora,
 * marché visé ailleurs). Le choix bascule tout le site d'un coup : WhatsApp ↔ e-mail, FCFA ↔ €, lieux.
 */
import { chooseCurrency, useDetectedRegion } from '@/lib/currency';
import { track } from '@vercel/analytics';

export default function RegionSwitch({ color, activeBg, activeInk, line }: { color: string; activeBg: string; activeInk: string; line: string }) {
  const { region, ready } = useDetectedRegion();
  const opts = [
    { id: 'world', label: 'Europe', cur: 'EUR' as const },
    { id: 'africa', label: 'Afrique', cur: 'XAF' as const },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Votre marché"
      title="Votre marché : le contenu s’adapte (canaux, paiements, devise)"
      style={{ display: 'inline-flex', padding: 3, borderRadius: 999, border: `1px solid ${line}`, opacity: ready ? 1 : 0, transition: 'opacity .2s' }}
    >
      {opts.map(o => {
        const on = region === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => { if (!on) { chooseCurrency(o.cur); track('region_switch', { region: o.id }); } }}
            style={{
              border: 'none', cursor: on ? 'default' : 'pointer', fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600,
              padding: '5px 11px', borderRadius: 999, whiteSpace: 'nowrap',
              background: on ? activeBg : 'transparent', color: on ? activeInk : color, transition: 'background .2s, color .2s',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
