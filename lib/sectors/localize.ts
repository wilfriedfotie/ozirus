/**
 * Version « hors Afrique » du contenu commun des pages secteur. Les données de lib/sectors sont écrites
 * pour le marché africain (WhatsApp, Mobile Money, FCFA, quartiers de Douala) ; pour un visiteur
 * d'ailleurs, on remplace ces repères par les siens : SMS / e-mail / site, carte bancaire, euros.
 * Règles appliquées dans l'ordre (les plus précises d'abord). À vérifier avec le rendu : aucune trace
 * de WhatsApp, MoMo, FCFA ni de quartier africain ne doit rester (cf. CLAUDE.md).
 */
import type { SectorExperience } from './types';
import { EU_OVERRIDES } from './europe';

const XAF_PER_EUR = 655.957;

function roundEur(v: number): number {
  if (v < 100) return Math.round(v);
  if (v < 1000) return Math.round(v / 5) * 5;
  if (v < 10000) return Math.round(v / 10) * 10;
  if (v < 1e5) return Math.round(v / 100) * 100;
  if (v < 1e6) return Math.round(v / 1000) * 1000;
  return Math.round(v / 1e4) * 1e4;
}
const fmt = (v: number) => new Intl.NumberFormat('fr-FR').format(roundEur(v)).replace(/ /g, ' ');

/** « 145 000 », « 2,8 », « 65 » → nombre (multiplié si suivi de M ou k). */
function parse(n: string, unit?: string): number {
  const v = parseFloat(n.replace(/[\s  ]/g, '').replace(',', '.'));
  return unit === 'M' ? v * 1e6 : unit === 'k' ? v * 1e3 : v;
}

const NUM = String.raw`(\d[\d\s  ]*(?:,\d+)?)`;

const RULES: [RegExp, string | ((...m: string[]) => string)][] = [
  // montants : « 2,8 M FCFA (+4 300 €) » garde l'euro déjà donné ; fourchettes ; montants simples
  [new RegExp(String.raw`([+−-]?)${NUM}\s?(M|k)?\s?FCFA\s?\(\s?([+−-]?[\d\s  ]+\s?€)\s?\)`, 'g'), (_m, _s, _n, _u, eur) => eur.trim()],
  [new RegExp(String.raw`${NUM}\s?[–-]\s?${NUM}\s?(M|k)?\s?FCFA`, 'g'), (_m, a, b, u) => `${fmt(parse(a, u) / XAF_PER_EUR)}–${fmt(parse(b, u) / XAF_PER_EUR)} €`],
  [new RegExp(String.raw`${NUM}\s?(M|k)?\s?FCFA`, 'g'), (_m, n, u) => `${fmt(parse(n, u) / XAF_PER_EUR)} €`],
  [/(\d[\d\s]*)k\s?\/\s?(\d[\d\s]*)k\b/g, (_m, a, b) => `${fmt(parse(a, 'k') / XAF_PER_EUR)} € / ${fmt(parse(b, 'k') / XAF_PER_EUR)} €`],
  [/FCFA/g, '€'],

  // paiements
  [/\(MTN, Orange, Wave\)/g, '(Visa, Mastercard, Apple Pay)'],
  [/Orange Money,? MTN MoMo,? ou Wave/g, 'carte bancaire ou Apple Pay'],
  [/Orange Money \/ MTN MoMo/g, 'Carte / Apple Pay'],
  [/Mobile Money\s?\/\s?(Carte|carte)/g, 'Carte / Apple Pay'],
  [/Mobile Money ou carte/g, 'carte ou Apple Pay'],
  [/Mobile Money et carte bancaire/g, 'carte bancaire et Apple Pay'],
  [/carte internationale et Mobile Money/g, 'carte et virement'],
  [/Mobile Money couvre les clients locaux et régionaux/g, 'le virement couvre les entreprises et les groupes'],
  [/Mobile Money\s?\/\s?(Banque|Virement|virement)/g, 'Carte / virement'],
  [/cash et Mobile Money/g, 'espèces et carte'],
  [/cash attendu vs Mobile Money encaissé/g, 'espèces attendues vs paiements carte encaissés'],
  [/reçus Mobile Money/g, 'tickets de carte bancaire'],
  [/relevé MoMo/g, 'relevé bancaire'],
  [/acompte MoMo/g, 'acompte'],
  [/\(MoMo\)/g, '(carte)'],
  [/\(Mobile Money\)/g, '(carte)'],
  [/Mobile Money/g, 'carte bancaire'],
  [/MTN MoMo|Orange Money|Wave\b/g, 'carte bancaire'],

  [/chaque franc\b/g, 'chaque euro'],
  [/Mobile Money \(MTN, Orange, Wave\) et carte bancaire/g, 'carte bancaire (Visa, Mastercard, Apple Pay)'],
  [/(?:MoMo|Mobile Money) ou carte/g, 'par carte'],
  [/Mobile Money, carte ou/g, 'carte, Apple Pay ou'],
  // WhatsApp → canaux d'ici (SMS, e-mail, site, en ligne)
  [/\bQR \+ WA\b/g, 'QR + web'],
  [/^WA$/g, 'SMS'],
  [/directement dans WhatsApp, que 95 % de vos clients utilisent déjà au quotidien/g, 'depuis le site, sans appli à installer'],
  [/dans WhatsApp\s?\/\s?DM/g, 'sur le site et en DM'],
  [/dans WhatsApp & IG/g, 'sur le site & IG'],
  [/sur WhatsApp ou site/g, 'en ligne ou par SMS'],
  [/sur WhatsApp et (le|votre) site web/g, (_m, d) => `par e-mail et sur ${d} site web`],
  [/dans WhatsApp/g, 'par SMS'],
  [/Instagram\s?\/\s?WhatsApp/g, 'Instagram / site'],
  [/WhatsApp\s?\/\s?Instagram/g, 'site / Instagram'],
  [/WhatsApp,? et Instagram/g, 'le site et Instagram'],
  [/WhatsApp, Instagram et votre site web/g, 'votre site web, Instagram et par e-mail'],
  [/Instagram,? WhatsApp/g, 'Instagram, e-mail'],
  [/WhatsApp,? Instagram/g, 'E-mail, Instagram'],
  [/WhatsApp (Business|API|Officiel)/g, 'Chat du site'],
  [/(sur|via|par) WhatsApp/g, (_m, p) => (p === 'sur' ? 'en ligne' : 'par SMS')],
  [/(messages?|fils|flux|notes? vocales?) WhatsApp/g, (_m, w) => (w === 'fils' ? 'fils de mails' : w)],
  [/la caisse et du WhatsApp/g, 'la caisse et de la boîte mail'],
  [/faible bande passante/g, 'même en zone blanche'],
  [/WhatsApp/g, 'SMS'],

  // lieux
  [/Douala \/ Abidjan/g, 'Lyon / Bordeaux'],
  [/Prix marché Douala/g, 'Prix marché de gros'],
  [/Akwa → Arrivée : Logpom/g, 'Part-Dieu → Arrivée : Villeurbanne'],
  [/Bonapriso/g, 'Croix-Rousse'],
  [/Douala/g, 'Lyon'], [/Abidjan/g, 'Bordeaux'], [/Yaoundé/g, 'Lille'],
  [/Manioc frais/g, 'Pommes de terre'],
  [/\(manioc, cacao, fruits, volaille\)/g, '(légumes, fruits, lait, volaille)'],
  [/CNI/g, 'pièce d’identité'],
  [/de manioc/g, 'de pommes de terre'],
];

export function localizeText(t: string): string {
  let out = t;
  for (const [re, by] of RULES) out = out.replace(re, by as never);
  return out;
}

function deep<T>(v: T): T {
  if (typeof v === 'string') return localizeText(v) as T;
  if (Array.isArray(v)) return v.map(deep) as T;
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) o[k] = k === 'slug' || k === 'id' || k === 'heroImage' || k === 'secondaryImage' || k === 'accent' || k === 'accentSoft' || k === 'related' ? x : deep(x);
    return o as T;
  }
  return v;
}

/** Écrit `value` au chemin `a.b.0.c` ; renvoie false si le chemin n'existe pas dans les données. */
function setPath(root: unknown, path: string, value: string): boolean {
  const keys = path.split('.');
  let node = root as Record<string, unknown>;
  for (const k of keys.slice(0, -1)) {
    const next = node?.[k];
    if (!next || typeof next !== 'object') return false;
    node = next as Record<string, unknown>;
  }
  const last = keys[keys.length - 1];
  if (typeof node[last] !== 'string') return false;
  node[last] = value;
  return true;
}

/** Chemins de EU_OVERRIDES absents des données (test de cohérence après une modification de lib/sectors). */
export function staleEuropeOverrides(sectors: SectorExperience[]): string[] {
  const stale: string[] = [];
  for (const s of sectors) {
    const copy = structuredClone(s);
    for (const path of Object.keys(EU_OVERRIDES[s.slug] ?? {})) if (!setPath(copy, path, '')) stale.push(`${s.slug}:${path}`);
  }
  return stale;
}

/**
 * Contenu d'un secteur pour un visiteur hors Afrique : règles génériques (filet de sécurité), puis la
 * version européenne écrite à la main pour ce métier (lib/sectors/europe.ts), qui l'emporte.
 */
export function localizeSector(sector: SectorExperience): SectorExperience {
  const out = deep(sector);
  for (const [path, text] of Object.entries(EU_OVERRIDES[sector.slug] ?? {})) setPath(out, path, text);
  if (out.hero.eyebrow === sector.name) out.hero.eyebrow = out.name;
  return out;
}

/** Carte du hub /secteurs hors Afrique : même nom et même accroche que la page secteur européenne. */
export function localizeCard<T extends { slug: string; name: string; headline: string }>(card: T): T {
  const eu = EU_OVERRIDES[card.slug] ?? {};
  return { ...card, name: eu.name ?? localizeText(card.name), headline: eu['hero.headline'] ?? localizeText(card.headline) };
}
