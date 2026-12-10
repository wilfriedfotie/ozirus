/**
 * Leviers de persuasion (Cialdini) des pages secteur : preuves RÉELLES uniquement.
 * Projets livrés ou en cours par Ozirus, équipe, phrases d'unité / de rareté.
 * Aucun chiffre inventé : on décrit ce qui a été construit, pas un résultat non mesuré.
 * Ces textes ne passent PAS par localizeSector (ce sont des faits) : un projet africain centré
 * WhatsApp / Mobile Money est marqué `africaOnly` et n'est jamais montré hors Afrique.
 */
import type { Region } from '@/lib/currency';

export type Project = {
  id: string;
  name: string;
  /** métier du client, affiché au-dessus du nom */
  field: string;
  text: string;
  status: string;
  africaOnly?: boolean;
};

export const PROJECTS: Record<string, Project> = {
  yaka: {
    id: 'yaka',
    name: 'YAKA',
    field: 'Livraison de repas · Libreville',
    text: 'Commande de repas entièrement sur WhatsApp : catalogue photo, panier, paiement Mobile Money ou à la livraison, et un back-office pour chaque restaurant.',
    status: 'Pilote en cours',
    africaOnly: true,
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
  ndougssa: {
    id: 'ndougssa',
    name: 'Ndougssa Palace',
    field: 'Salle de réception · 400 places',
    text: 'Le site de la salle : visite en vidéo, salles, formules et menus traiteur, avec un back-office pour tout mettre à jour sans développeur.',
    status: 'En ligne',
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
  thamani: {
    id: 'thamani',
    name: 'Thamani',
    field: 'Boutique en ligne',
    text: 'Application e-commerce Android et iOS : catalogue, panier, commande et suivi de livraison.',
    status: 'Application mobile',
  },
  coachaa: {
    id: 'coachaa',
    name: 'Coachaa',
    field: 'IA commerciale',
    text: 'Une IA qui analyse les appels commerciaux et génère des entraînements sur mesure pour chaque vendeur.',
    status: 'Plateforme web',
  },
  workernav: {
    id: 'workernav',
    name: 'WorkerNav',
    field: 'Recrutement de main-d’œuvre',
    text: 'Mise en relation entre travailleurs et entreprises, avec des applications iOS, Android et web.',
    status: 'Applications mobiles',
  },
};

/** Projets par secteur, du plus pertinent au moins pertinent. Complété par DEFAULT_PROJECTS. */
const SECTOR_PROJECTS: Record<string, string[]> = {
  commerce: ['thamani', 'cdc', 'zedpay'],
  restaurant: ['yaka', 'resto', 'ndougssa'],
  beaute: ['cdc', 'ndougssa', 'coachaa'],
  sante: ['coachaa', 'workernav', 'itrade'],
  pharmacie: ['thamani', 'zedpay', 'itrade'],
  hotellerie: ['ndougssa', 'yaka', 'workernav'],
  immobilier: ['coachaa', 'ndougssa', 'thamani'],
  btp: ['workernav', 'itrade', 'lafo'],
  formation: ['coachaa', 'cdc', 'workernav'],
  logistique: ['itrade', 'yaka', 'workernav'],
  distribution: ['itrade', 'thamani', 'zedpay'],
  ecommerce: ['thamani', 'yaka', 'cdc'],
  agriculture: ['lafo', 'itrade', 'zedpay'],
  garage: ['itrade', 'workernav', 'thamani'],
  sport: ['cdc', 'coachaa', 'thamani'],
  evenementiel: ['ndougssa', 'yaka', 'cdc'],
  finance: ['zedpay', 'coachaa', 'itrade'],
};
const DEFAULT_PROJECTS = ['itrade', 'ndougssa', 'coachaa', 'thamani', 'lafo', 'workernav'];

export function projectsFor(slug: string, region: Region, count = 3): Project[] {
  const ids = [...(SECTOR_PROJECTS[slug] ?? []), ...DEFAULT_PROJECTS];
  const out: Project[] = [];
  for (const id of ids) {
    const p = PROJECTS[id];
    if (!p || out.includes(p) || (p.africaOnly && region !== 'africa')) continue;
    out.push(p);
    if (out.length === count) break;
  }
  return out;
}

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
