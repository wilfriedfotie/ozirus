/**
 * Leviers de persuasion (Cialdini) des pages secteur : preuves RÉELLES uniquement.
 * Projets livrés ou en cours par Ozirus, équipe, phrases d'unité / de rareté.
 * Aucun chiffre inventé : on décrit ce qui a été construit, pas un résultat non mesuré.
 * Ces textes ne passent PAS par localizeSector (ce sont des faits) : un projet africain centré
 * WhatsApp / Mobile Money est marqué `africaOnly` (jamais montré hors Afrique) ou a une version `eu`.
 */
import type { Region } from '@/lib/currency';

export type Project = {
  id: string;
  name: string;
  /** métier du client, affiché au-dessus du nom */
  field: string;
  text: string;
  status: string;
  /** Site public du projet, sans `https://` (affiché tel quel). */
  site?: string;
  africaOnly?: boolean;
  /** Version hors Afrique (mêmes faits, sans WhatsApp, Mobile Money ni lieu africain). */
  eu?: { field: string; text: string };
};

export const PROJECTS: Record<string, Project> = {
  yaka: {
    id: 'yaka',
    name: 'YAKA',
    field: 'Livraison de repas · Libreville',
    text: 'Commande de repas entièrement sur WhatsApp : catalogue photo, panier, paiement Mobile Money ou à la livraison, et un back-office pour chaque restaurant.',
    status: 'Pilote en cours',
    site: 'yaka.ga',
    eu: {
      field: 'Livraison de repas',
      text: 'Commande de repas dans une simple conversation : catalogue photo, panier, paiement, et un back-office pour chaque restaurant.',
    },
  },
  resto: {
    id: 'resto',
    name: 'Ozirus Resto',
    field: 'Restaurants',
    text: 'Notre logiciel pour restaurants : commande, stock, fidélité et paiement, pilotés depuis WhatsApp et un mini-site.',
    status: 'Notre produit',
    africaOnly: true,
  },
  cdc: {
    id: 'cdc',
    name: 'CDC Studio',
    field: 'Contenu et croissance',
    text: 'L’espace client de notre offre contenu : tournages, vidéos, publications et résultats, pour restos, salons, salles de sport et boutiques.',
    status: 'Notre produit',
    africaOnly: true,
  },
  zedpay: {
    id: 'zedpay',
    name: 'ZedPay',
    field: 'Paiement mobile · Niger',
    text: 'Application de paiement qui réunit plusieurs opérateurs Mobile Money (Airtel, Moov, Zamani…) dans un seul compte.',
    status: 'Application mobile',
    africaOnly: true,
  },
  itrade: {
    id: 'itrade',
    name: 'iTrade Transit',
    field: 'Transit et logistique',
    text: 'Plateforme de transit : création des ordres, contrôle, acceptation ou refus, suivi par lieu et par mode de transport.',
    status: 'En développement',
  },
  lafo: {
    id: 'lafo',
    name: 'LaFo Poultry Farm',
    field: 'Élevage avicole',
    text: 'Gestion de la ferme dans un seul outil : bâtiments, bandes, alimentation, santé du cheptel et production.',
    status: 'En développement',
  },
  hazinance: {
    id: 'hazinance',
    name: 'Hazinance',
    field: 'Patrimoine et finance',
    text: 'Une application qui estime un patrimoine, même sans prix public : terrain, élevage, commerce. Chaque estimation donne une fourchette et explique son calcul.',
    status: 'En développement',
  },
};

/** Projets par secteur, du plus pertinent au moins pertinent. Complété par DEFAULT_PROJECTS. */
const SECTOR_PROJECTS: Record<string, string[]> = {
  commerce: ['yaka', 'hazinance', 'cdc'],
  restaurant: ['yaka', 'resto', 'cdc'],
  beaute: ['cdc', 'hazinance', 'yaka'],
  sante: ['hazinance', 'yaka', 'itrade'],
  pharmacie: ['yaka', 'zedpay', 'itrade'],
  hotellerie: ['yaka', 'resto', 'hazinance'],
  immobilier: ['hazinance', 'yaka', 'itrade'],
  btp: ['hazinance', 'itrade', 'lafo'],
  formation: ['hazinance', 'cdc', 'yaka'],
  logistique: ['itrade', 'yaka', 'hazinance'],
  distribution: ['itrade', 'yaka', 'zedpay'],
  ecommerce: ['yaka', 'hazinance', 'cdc'],
  agriculture: ['lafo', 'hazinance', 'itrade'],
  garage: ['itrade', 'yaka', 'hazinance'],
  sport: ['cdc', 'hazinance', 'yaka'],
  evenementiel: ['yaka', 'cdc', 'hazinance'],
  finance: ['hazinance', 'zedpay', 'itrade'],
};
const DEFAULT_PROJECTS = ['hazinance', 'yaka', 'itrade', 'lafo'];

export function projectsFor(slug: string, region: Region, count = 3): Project[] {
  const ids = [...(SECTOR_PROJECTS[slug] ?? []), ...DEFAULT_PROJECTS];
  const out: Project[] = [];
  for (const id of new Set(ids)) {
    const p = PROJECTS[id];
    if (!p || (p.africaOnly && region !== 'africa')) continue;
    out.push(region === 'africa' ? p : { ...p, ...p.eu });
    if (out.length === count) break;
  }
  return out;
}

/**
 * Situation IMAGINÉE pour montrer un avant / après (home seulement). Formulée au visiteur (« Si vous êtes… ») :
 * ne jamais la présenter comme un client. Jamais dans PROJECTS, que les pages secteur présentent comme réels.
 */
export const EXAMPLE = {
  name: 'Si vous êtes grossiste',
  field: 'L’IA dans votre entreprise',
  before: 'vos commandes recopiées à la main, stock vérifié par téléphone, factures faites le soir.',
  after: 'l’IA lit chaque commande, vérifie le stock et prépare la facture. Le responsable valide.',
};

export type TeamMember = { name: string; role: string; proof: string };

export const TEAM: TeamMember[] = [
  { name: 'Wilfried Fotie', role: 'Fondateur, CTO', proof: 'Plus de 15 applications web et mobiles livrées. C’est avec lui que vous faites le diagnostic.' },
  { name: 'Luc Nguemoue', role: 'Lead backend', proof: 'Lead backend chez Kamix (fintech), diplômé de l’IAI Cameroun : paiements, API, systèmes qui tiennent la charge.' },
  { name: 'Lorentz Konwo', role: 'Product designer', proof: 'Plus de 10 ans de design produit, ex-Neero : des écrans que vos clients comprennent sans explication.' },
];

/** Unité (identité partagée), sympathie et rareté honnête, par région. */
export const PERSUASION_COPY: Record<Region, { unity: string; scarcity: string; gift: string }> = {
  africa: {
    unity: 'Une équipe camerounaise, des projets au Cameroun, au Gabon et au Niger. On construit pour les entreprises d’ici, avec les outils que vos clients utilisent déjà.',
    scarcity: 'On mène peu de déploiements à la fois pour tenir nos délais : les démarrages se font dans l’ordre des diagnostics.',
    gift: 'Le diagnostic est offert. Vous repartez avec vos trois tâches les plus simples à automatiser, ce qu’elles vous coûtent aujourd’hui et un plan sur 30 jours, à garder même si vous ne travaillez pas avec nous.',
  },
  world: {
    unity: 'Nous aussi, on dirige une petite entreprise. On sait ce que coûte une soirée passée dans les e-mails au lieu de faire son métier.',
    scarcity: 'On mène peu de déploiements à la fois pour tenir nos délais : les démarrages se font dans l’ordre des diagnostics.',
    gift: 'Le diagnostic est offert. Vous repartez avec vos trois tâches les plus simples à automatiser, ce qu’elles vous coûtent aujourd’hui et un plan sur 30 jours, à garder même si vous ne travaillez pas avec nous.',
  },
};
