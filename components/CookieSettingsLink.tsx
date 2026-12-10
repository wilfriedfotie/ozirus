'use client';

import { openCookieSettings } from '@/lib/consent';

/** Lien « Cookies » des pieds de page : rouvre le panneau de choix. Hérite du style des liens voisins. */
export default function CookieSettingsLink({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className={className}
      style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', color: 'inherit', cursor: 'pointer', ...style }}
    >
      Cookies
    </button>
  );
}
