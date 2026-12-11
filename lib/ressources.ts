// Hub de ressources (ressources.ozirus.agency) : quiz, calculateurs, guides… envoyés en lien,
// par exemple en réponse à un commentaire LinkedIn.
//
// Ajouter une ressource = déposer son fichier HTML autonome dans `content/ressources/`, tel quel
// (un artifact Claude se TÉLÉCHARGE, il ne se recopie pas) :
//   content/ressources/plan-ia.html  →  https://ressources.ozirus.agency/plan-ia
// Le nom du fichier est le lien (minuscules, chiffres, tirets). Le titre est le <title> du HTML.
// Fiche optionnelle à côté, `<slug>.json`, pour ne jamais retoucher le HTML téléchargé :
//   { "artifact": "https://claude.ai/artifact/…",   d'où re-télécharger la ressource à jour
//     "title": "…",                                  remplace le <title>
//     "description": "…",                            résumé (hub + aperçu LinkedIn)
//     "tagline": "…",                                2e ligne en violet de l'image d'aperçu
//     "cta": "…",                                    bouton de l'image d'aperçu et de la carte (défaut « Commencer »)
//     "cover": "/ressources/<slug>-cover.jpg",       vignette de la carte du hub (public/), sinon l'image d'aperçu
//     "date": "2026-12-10",                          tri du hub, la plus récente d'abord
//     "hidden": true }                               lien direct seulement, absente du hub
// À défaut de fiche, les mêmes infos sont lues dans le HTML : <meta name="description">,
// <meta name="ozirus:date">, <meta name="ozirus:hub" content="hidden">.
// Lu au build (pages statiques) : une nouvelle ressource est en ligne au déploiement suivant.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const RESSOURCES_DIR = path.join(process.cwd(), 'content', 'ressources');
export const HUB_HOST = 'ressources.ozirus.agency';
export const HUB_ORIGIN = `https://${HUB_HOST}`;
const MAIN_ORIGIN = 'https://ozirus.agency';
const SLUG = /^[a-z0-9-]+$/;
/** Version du design de l'image d'aperçu ([slug]/og/route.tsx) : l'incrémenter à chaque refonte. */
export const OG_DESIGN = 2;

export interface Ressource {
  slug: string;
  title: string;
  description: string;
  date: string;
  hidden: boolean;
  artifact?: string;
  tagline: string;
  cta: string;
  cover?: string;
  html: string;
}

const decode = (value: string) =>
  value.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, entity: string) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" })[entity] ?? '');

const metaContent = (html: string, name: string) => {
  // Accepte les deux ordres d'attributs (name/content ou content/name).
  const tag = html.match(new RegExp(`<meta\\b[^>]*\\bname=["']${name}["'][^>]*>`, 'i'))?.[0];
  const content = tag?.match(/\bcontent=(["'])([\s\S]*?)\1/i)?.[2];
  return content ? decode(content.trim()) : '';
};

function read(slug: string): Ressource | null {
  if (!SLUG.test(slug)) return null;
  const file = path.join(RESSOURCES_DIR, `${slug}.html`);
  if (!fs.existsSync(file)) return null;
  const html = fs.readFileSync(file, 'utf8');
  const sidecar = path.join(RESSOURCES_DIR, `${slug}.json`);
  const info: { artifact?: string; title?: string; description?: string; tagline?: string; cta?: string; cover?: string; date?: string; hidden?: boolean } =
    fs.existsSync(sidecar) ? JSON.parse(fs.readFileSync(sidecar, 'utf8')) : {};
  return {
    slug,
    title: info.title || decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '') || slug,
    description: info.description || metaContent(html, 'description'),
    date: info.date || metaContent(html, 'ozirus:date'),
    hidden: info.hidden ?? metaContent(html, 'ozirus:hub') === 'hidden',
    artifact: info.artifact,
    tagline: info.tagline ?? '',
    cta: info.cta || 'Commencer',
    cover: info.cover,
    html,
  };
}

/** Toutes les ressources (masquées comprises si `withHidden`), la plus récente d'abord. */
export function listRessources(withHidden = false): Ressource[] {
  if (!fs.existsSync(RESSOURCES_DIR)) return [];
  return fs.readdirSync(RESSOURCES_DIR)
    .filter(name => name.endsWith('.html'))
    .map(name => read(name.slice(0, -5)))
    .filter((r): r is Ressource => Boolean(r) && (withHidden || !r!.hidden))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'fr'));
}

export const getRessource = read;

/** Version de l'image d'aperçu : LinkedIn la garde en cache par URL, elle doit donc changer dès que le
 *  texte de la carte ou son design (OG_DESIGN) change. */
export const ogVersion = (r: Pick<Ressource, 'slug' | 'title' | 'tagline' | 'cta'>) =>
  crypto.createHash('sha1').update([OG_DESIGN, r.title, r.tagline, r.cta, r.slug].join('|')).digest('hex').slice(0, 8);

const attr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** HTML servi : celui du fichier, plus l'aperçu de lien (Open Graph), le favicon et la police
 *  Clash Display de la marque (déclarée sous ce nom, les ressources n'ont qu'à l'utiliser). */
export function renderRessource(r: Ressource): string {
  const url = `${HUB_ORIGIN}/${r.slug}`;
  const image = `${MAIN_ORIGIN}/ressources/${r.slug}/og/${ogVersion(r)}.png`;
  const has = (pattern: RegExp) => pattern.test(r.html);
  const tags = [
    !has(/rel=["']canonical["']/i) && `<link rel="canonical" href="${url}">`,
    !has(/rel=["'](shortcut )?icon["']/i) && `<link rel="icon" href="${MAIN_ORIGIN}/favicon.ico">`,
    !has(/property=["']og:title["']/i) && `<meta property="og:title" content="${attr(r.title)}">`,
    !has(/property=["']og:description["']/i) && r.description && `<meta property="og:description" content="${attr(r.description)}">`,
    !has(/property=["']og:image["']/i) && `<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    !has(/property=["']og:url["']/i) && `<meta property="og:url" content="${url}">`,
    '<meta property="og:type" content="website"><meta property="og:site_name" content="Ozirus Agency"><meta property="og:locale" content="fr_FR">',
    !has(/name=["']twitter:card["']/i) && `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">`,
    '<style>@font-face{font-family:"Clash Display";src:url(/fonts/ClashDisplay-Medium.woff2) format("woff2");font-weight:500;font-display:swap}@font-face{font-family:"Clash Display";src:url(/fonts/ClashDisplay-Semibold.woff2) format("woff2");font-weight:600 700;font-display:swap}</style>',
  ].filter(Boolean).join('\n');
  return /<\/head>/i.test(r.html) ? r.html.replace(/<\/head>/i, `${tags}\n</head>`) : `${tags}\n${r.html}`;
}
