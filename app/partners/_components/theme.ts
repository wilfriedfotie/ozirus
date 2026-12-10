import type { CSSProperties } from 'react';

/* DA Ozirus (celle d'Ozirus OS) appliquée à l'espace Partners :
   DM Sans pour l'interface, Clash Display pour les titres de page et les grands chiffres,
   neutres zinc, #7967FF comme seul accent, couleurs réservées aux statuts, aucun dégradé. */
export const C = {
  ink: '#18181B',
  body: '#3F3F46',
  muted: '#71717A',
  faint: '#A1A1AA',
  line: '#E4E4E7',
  panel: '#FAFAFA',
  raised: '#F4F4F5',
  violet: '#7967FF',
  tint: '#F1EFFF',
  green: '#16A34A',
  amber: '#D97706',
  red: '#DC2626',
  blue: '#2563EB',
} as const;

export const DISPLAY = 'var(--font-display-loaded), var(--font-sans-loaded), sans-serif';
export const SANS = 'var(--font-sans-loaded), sans-serif';

export const card: CSSProperties = { background: '#FFF', border: `1px solid ${C.line}`, borderRadius: 16 };

export const ghostBtn: CSSProperties = {
  height: 34,
  padding: '0 12px',
  borderRadius: 10,
  border: `1px solid ${C.line}`,
  background: '#FFF',
  color: C.ink,
  fontSize: 12.5,
  fontWeight: 600,
  fontFamily: 'inherit',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  whiteSpace: 'nowrap',
};

export const chip = (color: string, bg: string): CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 3,
  padding: '2px 8px',
  borderRadius: 99,
  fontSize: 10.5,
  fontWeight: 600,
  color,
  background: bg,
  whiteSpace: 'nowrap',
});
