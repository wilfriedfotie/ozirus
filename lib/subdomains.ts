// Landings servies sur leur propre sous-domaine : `<subdomain>.ozirus.agency/` affiche `route`.
// Source unique pour les rewrites de next.config.ts et les liens de retour vers le site principal
// (`useMainSiteHref`). Chaque domaine doit aussi être ajouté au projet Vercel (Settings → Domains).
// `subpaths: true` réécrit aussi `/<slug>` → `<route>/<slug>` (un seul segment, minuscules,
// chiffres et tirets : `/_next/…` et les fichiers à extension ne sont jamais réécrits).
export const SUBDOMAIN_ROUTES: readonly { subdomain: string; route: string; subpaths?: boolean }[] = [
  { subdomain: 'mvp', route: '/mvp' },
  { subdomain: 'formation', route: '/formation-ia' },
  { subdomain: 'resto', route: '/resto' },
  { subdomain: 'cdc', route: '/cdc' },
  { subdomain: 'partners', route: '/partners' },
  { subdomain: 'ressources', route: '/ressources', subpaths: true },
  { subdomain: 'ozia', route: '/ozia' },
];
