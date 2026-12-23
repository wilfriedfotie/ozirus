/**
 * Métiers de la home : libellé et teinte (hero, carrousel « Secteurs »), stock de démonstration d'Ozirus OS
 * (indispensable en Afrique). Clés = `id` des secteurs de `osData.ts`.
 */
import type { Region } from '@/lib/currency';

export type SectorStory = {
  kicker: string;
  glow: string; // teinte du point dans le hero
  stock: {
    items: { name: string }[]; // le 1er est celui vendu
    alert: string; // rupture anticipée par l'IA
  };
};

export const STORY: Record<string, SectorStory> = {
  commerce: {
    kicker: 'Commerce & boutiques',
    glow: '#F59E0B',
    stock: {
      items: [{ name: 'Robe wax bleue (M)' }, { name: 'Sac cuir camel' }, { name: 'Sandales tressées' }, { name: 'Foulard soie' }],
      alert: 'Robe wax bleue : rupture dans 2 jours, commande fournisseur prête',
    },
  },
  restaurant: {
    kicker: 'Restaurants & traiteurs',
    glow: '#F97316',
    stock: {
      items: [{ name: 'Poulet DG (portions)' }, { name: 'Plantain mûr' }, { name: 'Poisson braisé' }, { name: 'Jus de bissap' }],
      alert: 'Poulet : stock bas pour ce soir, commande au fournisseur suggérée',
    },
  },
  beaute: {
    kicker: 'Beauté & bien-être',
    glow: '#EC4899',
    stock: {
      items: [{ name: 'Mèches knotless' }, { name: 'Gel coiffant' }, { name: 'Soin hydratant' }, { name: 'Huile de ricin' }],
      alert: 'Mèches knotless : réassort conseillé avant samedi',
    },
  },
  sante: {
    kicker: 'Santé & cliniques',
    glow: '#14B8A6',
    stock: {
      items: [{ name: 'Kits de prélèvement' }, { name: 'Gants nitrile' }, { name: 'Paracétamol 500 mg' }, { name: 'Seringues 5 ml' }],
      alert: 'Kits de prélèvement : seuil atteint, bon de commande prêt',
    },
  },
  immobilier: {
    kicker: 'Immobilier',
    glow: '#3B82F6',
    stock: {
      items: [{ name: 'Studios disponibles' }, { name: '3 pièces centre' }, { name: 'Villas Kribi' }, { name: 'Bureaux' }],
      alert: 'Studios : forte demande, 2 lots restants à mettre en avant',
    },
  },
  formation: {
    kicker: 'Écoles & formations',
    glow: '#8B5CF6',
    stock: {
      items: [{ name: 'Places dev web (oct.)' }, { name: 'Places design' }, { name: 'Kits pédagogiques' }, { name: 'Places data' }],
      alert: 'Dev web : dernière session presque complète, ouvrir une nouvelle classe',
    },
  },
};

/* ─── Secteurs supplémentaires du carrousel ─────────────────────────────────
   Ils n'ont pas leur propre jeu de données Ozirus OS : la démo (section Produits) reprend celui
   du secteur le plus proche (`base`), avec le nom de commerce du secteur choisi (`business`). */
export type CarouselStory = Omit<SectorStory, 'stock'>;

const EXTRA_STORY: Record<string, CarouselStory> = {
  pharmacie: {
    kicker: 'Pharmacies',
    glow: '#14B8A6',
  },
  hotellerie: {
    kicker: 'Hôtels & résidences',
    glow: '#0EA5E9',
  },
  logistique: {
    kicker: 'Transport & logistique',
    glow: '#3B82F6',
  },
  agriculture: {
    kicker: 'Agriculture & agro',
    glow: '#16A34A',
  },
  btp: {
    kicker: 'BTP & construction',
    glow: '#F59E0B',
  },
  garage: {
    kicker: 'Garages & auto',
    glow: '#64748B',
  },
  sport: {
    kicker: 'Salles de sport',
    glow: '#EF4444',
  },
  evenementiel: {
    kicker: 'Événementiel',
    glow: '#EC4899',
  },
  finance: {
    kicker: 'Microfinance & services financiers',
    glow: '#7967FF',
  },
  ecommerce: {
    kicker: 'E-commerce',
    glow: '#8B5CF6',
  },
  distribution: {
    kicker: 'Distribution & grossistes',
    glow: '#F97316',
  },
};

/** Secteurs du carrousel, dans l'ordre : `base` = secteur Ozirus OS utilisé pour la démo. */
export const CAROUSEL: { id: string; base: string; business?: string }[] = [
  { id: 'commerce', base: 'commerce' },
  { id: 'restaurant', base: 'restaurant' },
  { id: 'beaute', base: 'beaute' },
  { id: 'sante', base: 'sante' },
  { id: 'pharmacie', base: 'sante', business: 'Pharmacie du Centre' },
  { id: 'hotellerie', base: 'restaurant', business: 'Hôtel Les Palmiers' },
  { id: 'immobilier', base: 'immobilier' },
  { id: 'btp', base: 'immobilier', business: 'Bâti Pro' },
  { id: 'formation', base: 'formation' },
  { id: 'logistique', base: 'commerce', business: 'Trans-Express' },
  { id: 'distribution', base: 'commerce', business: 'Dépôt Central' },
  { id: 'ecommerce', base: 'commerce', business: 'Nala Shop' },
  { id: 'agriculture', base: 'commerce', business: 'Coop Agri Nord' },
  { id: 'garage', base: 'beaute', business: 'Garage Auto Plus' },
  { id: 'sport', base: 'beaute', business: 'FitZone' },
  { id: 'evenementiel', base: 'restaurant', business: 'Nyota Events' },
  { id: 'finance', base: 'formation', business: 'Crédit Solidaire' },
];

export const carouselStory = (id: string): CarouselStory => EXTRA_STORY[id] ?? STORY[id];

/** Nom du métier dans la région du visiteur (hors Afrique, la finance = courtage, pas microfinance). */
export const kickerFor = (id: string, region: Region) =>
  region === 'world' && id === 'finance' ? 'Courtage & services financiers' : carouselStory(id).kicker;

// Sélection éditoriale parmi nos métiers. Afrique : usages commerciaux ITC–CPCCAF
// 2026. Europe : branches couvertes par Eurostat isoc_eb_ain2 (2025).
export const FEATURED_SECTORS = {
  africa: ['commerce', 'restaurant', 'immobilier', 'sante', 'formation', 'logistique'],
  world: ['immobilier', 'hotellerie', 'commerce', 'sante', 'btp', 'finance'],
};
