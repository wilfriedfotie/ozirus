/**
 * Home (Ozirus OS, carrousel « Secteurs ») pour un visiteur hors Afrique : ce qui se fait vraiment en
 * Europe. Pas de WhatsApp, pas de Mobile Money, pas de FCFA, pas de lieux africains. Canaux : site
 * (chat, click & collect), Instagram, Facebook, TikTok ; paiement : carte, Apple Pay, Google Pay ;
 * rappels par SMS et e-mail. Noms de commerce cohérents avec les pages secteur (lib/sectors/ozia.ts).
 *
 * Données africaines d'origine : osData.ts et sectorStory.ts ; ici, uniquement ce qui change.
 */
import type { ChannelId, Sector } from './osData';
import type { CarouselStory, SectorStory } from './sectorStory';
import type { Region } from '@/lib/currency';

/** Canaux proposés dans la démo, dans l'ordre ; le premier est celui affiché par défaut. */
export const OS_CHANNELS: Record<Region, ChannelId[]> = {
  africa: ['whatsapp', 'instagram', 'facebook', 'web'],
  world: ['web', 'instagram', 'facebook', 'tiktok'],
};

type OsPatch = Partial<Pick<Sector, 'business' | 'contacts' | 'thread' | 'posts' | 'events' | 'scenario' | 'loyalty'>>;

const EU_OS: Record<string, OsPatch> = {
  commerce: {
    business: 'Maison Lune',
    contacts: [
      { name: 'Claire Martin', channel: 'web', value: 640, tier: 'VIP', last: 'il y a 2 h', next: 'Proposer la nouvelle collection' },
      { name: 'Kevin M.', channel: 'instagram', value: 185, tier: 'Fidèle', last: 'hier', next: 'Relancer le panier abandonné' },
      { name: 'Sarah L.', channel: 'tiktok', value: 42, tier: 'Nouveau', last: 'il y a 20 min', next: 'Envoyer le code -10 %' },
      { name: 'Paul Girard', channel: 'facebook', value: 310, tier: 'À relancer', last: 'il y a 45 j', next: 'Offre de retour personnalisée' },
      { name: 'Inès B.', channel: 'web', value: 98, tier: 'Fidèle', last: 'il y a 3 j', next: 'Demander un avis client' },
    ],
    thread: {
      name: 'Claire Martin',
      channel: 'web',
      msgs: [
        { from: 'client', text: 'Bonsoir, le pull mérinos bleu existe en M ?' },
        { from: 'ai', text: 'Bonsoir Claire ! Oui, il en reste 2 en M. Je vous le réserve ?' },
        { from: 'client', text: 'Oui, je peux le retirer demain ?' },
        { from: 'ai', text: 'C’est noté : retrait en boutique demain dès 10 h. Voici votre lien de paiement 👇' },
      ],
    },
    posts: [
      { day: 0, channel: 'instagram', title: 'Carrousel nouvelle collection' },
      { day: 1, channel: 'tiktok', title: 'Essayage en 15 s' },
      { day: 2, channel: 'facebook', title: 'Avis client de la semaine' },
      { day: 3, channel: 'web', title: 'Newsletter : arrivages' },
      { day: 4, channel: 'instagram', title: 'Story : sondage couleurs' },
      { day: 5, channel: 'tiktok', title: 'Coulisses du shooting' },
    ],
    events: [
      { channel: 'web', text: 'Commande payée · pull mérinos', amount: 45 },
      { channel: 'instagram', text: 'Question prix en DM → réponse IA' },
      { channel: 'tiktok', text: 'Nouveau contact depuis une vidéo' },
      { channel: 'web', text: 'Click & collect · 2 articles', amount: 72 },
      { channel: 'facebook', text: 'Panier relancé et récupéré', amount: 38 },
    ],
    scenario: ['Message sur le site', 'Produit trouvé par l’IA', 'Paiement par carte', 'Fiche cliente enrichie', 'Points fidélité crédités'],
  },
  restaurant: {
    business: 'Le Comptoir des Halles',
    contacts: [
      { name: 'Jean-Marc T.', channel: 'web', value: 520, tier: 'VIP', last: 'il y a 1 h', next: 'Réserver sa table du vendredi' },
      { name: 'Camille R.', channel: 'instagram', value: 140, tier: 'Fidèle', last: 'hier', next: 'Offrir le dessert anniversaire' },
      { name: 'Hugo D.', channel: 'web', value: 26, tier: 'Nouveau', last: 'il y a 10 min', next: 'Proposer la carte fidélité' },
      { name: 'Léa M.', channel: 'facebook', value: 230, tier: 'À relancer', last: 'il y a 30 j', next: 'Menu du chef -20 %' },
      { name: 'Éric F.', channel: 'tiktok', value: 18, tier: 'Nouveau', last: 'il y a 2 h', next: 'Inviter à la soirée vins' },
    ],
    thread: {
      name: 'Jean-Marc T.',
      channel: 'web',
      msgs: [
        { from: 'client', text: 'Une table pour 4 ce soir à 20 h ?' },
        { from: 'ai', text: 'Bonsoir Jean-Marc ! Il reste une table en terrasse à 20 h 15, ça vous va ?' },
        { from: 'client', text: 'Parfait. Il reste de l’entrecôte ?' },
        { from: 'ai', text: 'Oui ! Je la note en précommande pour 4. À ce soir 🙌' },
      ],
    },
    posts: [
      { day: 0, channel: 'instagram', title: 'Plat du jour en Reel' },
      { day: 1, channel: 'web', title: 'Newsletter : menu de la semaine' },
      { day: 2, channel: 'tiktok', title: 'En cuisine avec le chef' },
      { day: 3, channel: 'facebook', title: 'Événement soirée vins' },
      { day: 4, channel: 'instagram', title: 'Story : réservations ouvertes' },
      { day: 6, channel: 'facebook', title: 'Photos du week-end' },
    ],
    events: [
      { channel: 'web', text: 'Commande à emporter · 3 plats', amount: 34 },
      { channel: 'web', text: 'Table réservée pour 6 · samedi' },
      { channel: 'instagram', text: 'Demande de privatisation → devis IA' },
      { channel: 'facebook', text: 'Avis 5 ★ publié' },
      { channel: 'tiktok', text: 'Nouveau contact depuis une vidéo' },
    ],
  },
  beaute: {
    business: 'Atelier Sève',
    contacts: [
      { name: 'Chloé M.', channel: 'instagram', value: 410, tier: 'VIP', last: 'il y a 3 h', next: 'Rappel couleur à rafraîchir' },
      { name: 'Nadia S.', channel: 'web', value: 190, tier: 'Fidèle', last: 'hier', next: 'Proposer le soin hydratant' },
      { name: 'Manon E.', channel: 'tiktok', value: 0, tier: 'Nouveau', last: 'il y a 15 min', next: 'Envoyer les créneaux libres' },
      { name: 'Julie A.', channel: 'facebook', value: 260, tier: 'À relancer', last: 'il y a 50 j', next: 'Offre retour -15 %' },
      { name: 'Yasmine D.', channel: 'web', value: 75, tier: 'Fidèle', last: 'il y a 6 j', next: 'Demander un avis Google' },
    ],
    thread: {
      name: 'Chloé M.',
      channel: 'instagram',
      msgs: [
        { from: 'client', text: 'Coucou, dispo samedi pour un balayage ?' },
        { from: 'ai', text: 'Coucou Chloé ! Samedi 9 h ou 13 h avec Inès. Lequel préférez-vous ?' },
        { from: 'client', text: '9 h stp' },
        { from: 'ai', text: 'Réservé ✨ Acompte de 15 € par carte, rappel par SMS la veille.' },
      ],
    },
    posts: [
      { day: 0, channel: 'instagram', title: 'Avant / après du jour' },
      { day: 1, channel: 'tiktok', title: 'Tuto brushing en 30 s' },
      { day: 2, channel: 'web', title: 'Créneaux libres sur le site' },
      { day: 4, channel: 'instagram', title: 'Reel : nouvelle coiffeuse' },
      { day: 5, channel: 'facebook', title: 'Promo parrainage' },
      { day: 6, channel: 'tiktok', title: 'Tendance coiffure du week-end' },
    ],
    events: [
      { channel: 'instagram', text: 'Rendez-vous réservé · samedi 9 h', amount: 15 },
      { channel: 'web', text: 'Rappel J-1 confirmé par la cliente' },
      { channel: 'tiktok', text: 'Nouvelle cliente depuis une vidéo' },
      { channel: 'web', text: 'Carte cadeau achetée', amount: 50 },
      { channel: 'facebook', text: 'Parrainage validé' },
    ],
  },
  sante: {
    business: 'Centre médical Saint-Clair',
    contacts: [
      { name: 'M. Lefèvre', channel: 'web', value: 380, tier: 'Fidèle', last: 'il y a 1 h', next: 'Rappel contrôle tension' },
      { name: 'Mme Garnier', channel: 'web', value: 120, tier: 'Nouveau', last: 'il y a 30 min', next: 'Envoyer la fiche pré-consultation' },
      { name: 'Famille Roux', channel: 'facebook', value: 910, tier: 'VIP', last: 'il y a 4 j', next: 'Bilan pédiatrique annuel' },
      { name: 'Alain K.', channel: 'web', value: 60, tier: 'À relancer', last: 'il y a 90 j', next: 'Résultats à récupérer' },
      { name: 'Sophie L.', channel: 'instagram', value: 45, tier: 'Nouveau', last: 'hier', next: 'Confirmer le rendez-vous' },
    ],
    thread: {
      name: 'M. Lefèvre',
      channel: 'web',
      msgs: [
        { from: 'client', text: 'Bonjour, je voudrais voir le cardiologue.' },
        { from: 'ai', text: 'Bonjour M. Lefèvre. Le Dr Martin reçoit jeudi à 10 h ou 15 h 30.' },
        { from: 'client', text: '10 h, merci.' },
        { from: 'ai', text: 'Confirmé. Pensez à venir à jeun, je vous envoie un SMS la veille.' },
      ],
    },
    posts: [
      { day: 0, channel: 'facebook', title: 'Conseil santé : hypertension' },
      { day: 2, channel: 'instagram', title: 'Présentation de l’équipe' },
      { day: 3, channel: 'web', title: 'Horaires des gardes sur le site' },
      { day: 4, channel: 'facebook', title: 'Journée de dépistage' },
      { day: 5, channel: 'tiktok', title: '3 gestes de premiers secours' },
    ],
    events: [
      { channel: 'web', text: 'Consultation réservée · cardiologie', amount: 35 },
      { channel: 'web', text: 'Fiche pré-consultation remplie' },
      { channel: 'facebook', text: 'Inscription à la journée de dépistage' },
      { channel: 'web', text: 'Rappel de vaccin confirmé par SMS' },
      { channel: 'instagram', text: 'Question horaires → réponse IA' },
    ],
  },
  immobilier: {
    business: 'Agence Rive Gauche',
    contacts: [
      { name: 'Hervé D.', channel: 'facebook', value: 1800, tier: 'VIP', last: 'il y a 2 h', next: 'Envoyer 3 biens similaires' },
      { name: 'Claire V.', channel: 'web', value: 0, tier: 'Nouveau', last: 'il y a 5 min', next: 'Qualifier budget et secteur' },
      { name: 'Samuel O.', channel: 'web', value: 650, tier: 'Fidèle', last: 'hier', next: 'Planifier la 2ᵉ visite' },
      { name: 'Diane M.', channel: 'instagram', value: 0, tier: 'À relancer', last: 'il y a 21 j', next: 'Nouveau bien dans son budget' },
      { name: 'Thomas R.', channel: 'tiktok', value: 0, tier: 'Nouveau', last: 'il y a 1 h', next: 'Proposer une visite vidéo' },
    ],
    thread: {
      name: 'Claire V.',
      channel: 'web',
      msgs: [
        { from: 'client', text: 'Je cherche un 3 pièces à louer, budget 1 100 €.' },
        { from: 'ai', text: 'Bonjour Claire ! J’ai 4 biens dans ce budget. Quel secteur vous intéresse ?' },
        { from: 'client', text: 'Près du centre si possible.' },
        { from: 'ai', text: 'Voici 2 biens au centre. Visite possible demain à 17 h, je réserve ?' },
      ],
    },
    posts: [
      { day: 0, channel: 'facebook', title: 'Bien de la semaine' },
      { day: 1, channel: 'tiktok', title: 'Visite vidéo en 30 s' },
      { day: 2, channel: 'instagram', title: 'Carrousel : avant/après rénovation' },
      { day: 4, channel: 'web', title: 'Alerte e-mail : nouveaux biens' },
      { day: 5, channel: 'facebook', title: 'Guide : acheter son premier bien' },
    ],
    events: [
      { channel: 'web', text: 'Prospect qualifié · budget validé' },
      { channel: 'facebook', text: 'Visite planifiée · maison 4 pièces' },
      { channel: 'web', text: 'Dossier locataire complet reçu' },
      { channel: 'tiktok', text: 'Nouveau prospect depuis une vidéo' },
      { channel: 'web', text: 'Honoraires de location encaissés', amount: 900 },
    ],
  },
  formation: {
    business: 'Institut Horizon',
    contacts: [
      { name: 'Parents Moreau', channel: 'web', value: 850, tier: 'VIP', last: 'il y a 1 h', next: 'Rappel échéance du trimestre' },
      { name: 'Lucas A.', channel: 'tiktok', value: 0, tier: 'Nouveau', last: 'il y a 25 min', next: 'Inviter à la séance d’essai' },
      { name: 'Emma N.', channel: 'instagram', value: 240, tier: 'Fidèle', last: 'hier', next: 'Proposer le module avancé' },
      { name: 'Olivier P.', channel: 'web', value: 120, tier: 'À relancer', last: 'il y a 40 j', next: 'Relancer l’inscription' },
      { name: 'Marion T.', channel: 'facebook', value: 380, tier: 'Fidèle', last: 'il y a 5 j', next: 'Demander un témoignage' },
    ],
    thread: {
      name: 'Lucas A.',
      channel: 'tiktok',
      msgs: [
        { from: 'client', text: 'C’est combien la formation en dev web ?' },
        { from: 'ai', text: 'Salut Lucas ! 3 mois, 390 € par mois. Une séance d’essai gratuite samedi ?' },
        { from: 'client', text: 'Oui je veux bien' },
        { from: 'ai', text: 'Inscrit pour samedi 10 h 🎓 Je t’envoie le programme par e-mail.' },
      ],
    },
    posts: [
      { day: 0, channel: 'tiktok', title: 'Un jour à l’institut' },
      { day: 1, channel: 'instagram', title: 'Projet d’élève du mois' },
      { day: 2, channel: 'facebook', title: 'Portes ouvertes samedi' },
      { day: 3, channel: 'web', title: 'Newsletter : places restantes' },
      { day: 5, channel: 'tiktok', title: 'Astuce code en 20 s' },
    ],
    events: [
      { channel: 'tiktok', text: 'Séance d’essai réservée' },
      { channel: 'web', text: 'Mensualité payée par prélèvement', amount: 390 },
      { channel: 'web', text: 'Inscription complète en ligne', amount: 390 },
      { channel: 'facebook', text: 'Inscription aux portes ouvertes' },
      { channel: 'instagram', text: 'Question programme → réponse IA' },
    ],
  },
};

/** Données de démo Ozirus OS pour la région du visiteur. */
export function osSectorFor(s: Sector, region: Region): Sector {
  return region === 'africa' ? s : { ...s, ...EU_OS[s.id] };
}

const EU_STORY: Record<string, Partial<SectorStory>> = {
  commerce: {
    title: 'Vendre sur votre site et Instagram, même la nuit',
    body: 'Vos clients posent leurs questions sur votre site ou sur Instagram et reçoivent le lien de paiement sans attendre. Un panier abandonné est relancé 2 h plus tard, et vos clientes fidèles découvrent les nouveautés en avant-première.',
    usages: ['Commandes et paiements par carte, depuis la conversation', 'Relance automatique des paniers abandonnés', 'Points fidélité crédités à chaque achat'],
    stock: {
      note: '📦 Commande en préparation',
      items: [{ name: 'Pull mérinos bleu (M)', qty: 3, max: 20, unit: 'pcs' }, { name: 'Sac cuir camel', qty: 12, max: 15, unit: 'pcs' }, { name: 'Baskets cuir blanc', qty: 9, max: 24, unit: 'paires' }, { name: 'Foulard soie', qty: 18, max: 30, unit: 'pcs' }],
      alert: 'Pull mérinos bleu : rupture dans 2 jours, commande fournisseur prête',
    },
  },
  restaurant: {
    body: 'Le client scanne le QR de sa table, choisit ses plats et paie par carte ou Apple Pay depuis son téléphone. La commande part en cuisine, il suit sa préparation, puis laisse un avis et gagne des points.',
    stats: [{ v: 'QR', l: 'Commande à table' }, { v: 'CB', l: 'Paiement intégré' }, { v: 'Live', l: 'Suivi en cuisine' }],
    usages: ['Menu, panier et paiement par carte depuis le QR de la table', 'Avis 5★ envoyés sur Google, points fidélité après le repas', 'Alerte stock et rapport du soir pour le gérant'],
    stock: {
      note: '👨‍🍳 Commande transmise en cuisine',
      items: [{ name: 'Entrecôte (portions)', qty: 6, max: 40, unit: 'portions' }, { name: 'Pommes de terre', qty: 14, max: 30, unit: 'kg' }, { name: 'Dos de cabillaud', qty: 9, max: 25, unit: 'pcs' }, { name: 'Citronnade maison', qty: 22, max: 40, unit: 'L' }],
      alert: 'Entrecôte : stock bas pour ce soir, commande au fournisseur suggérée',
    },
  },
  beaute: {
    usages: ['Rendez-vous et acomptes pris en DM Instagram et sur le site', 'Rappel des couleurs et des soins à prévoir', 'Avant / après publiés chaque semaine'],
    stock: {
      note: '✨ Créneau confirmé, produits réservés',
      items: [{ name: 'Coloration blond doré', qty: 5, max: 30, unit: 'tubes' }, { name: 'Gel coiffant', qty: 11, max: 20, unit: 'pots' }, { name: 'Soin hydratant', qty: 7, max: 15, unit: 'flacons' }, { name: 'Huile capillaire', qty: 13, max: 20, unit: 'flacons' }],
      alert: 'Coloration blond doré : réassort conseillé avant samedi',
    },
  },
  sante: {
    usages: ['Agenda des médecins réservable en ligne, rappels par SMS', 'Rappels de contrôles, vaccins et résultats', 'Conseils santé publiés sur Facebook'],
  },
  immobilier: {
    body: 'L’IA recueille le budget, le secteur et les pièces du prospect, puis réserve la visite avec un rappel la veille et 2 h avant. Fiches de bien et documents partent par e-mail, prêts à signer en ligne.',
    stock: {
      note: '🔑 Visite planifiée',
      items: [{ name: 'Studios disponibles', qty: 2, max: 12, unit: 'lots' }, { name: '3 pièces centre', qty: 4, max: 10, unit: 'lots' }, { name: 'Maisons avec jardin', qty: 3, max: 6, unit: 'lots' }, { name: 'Bureaux', qty: 5, max: 8, unit: 'lots' }],
      alert: 'Studios : forte demande, 2 lots restants à mettre en avant',
    },
  },
  formation: {
    body: 'Les familles reçoivent frais et programmes, déposent les pièces et réservent le test d’entrée en ligne. Ensuite, reçus, rappels d’échéance et absences leur sont envoyés automatiquement.',
  },
  pharmacie: {
    stats: [{ v: '24/7', l: 'Disponibilités' }, { v: 'J-0', l: 'Alerte péremption' }, { v: 'Photo', l: 'Ordonnance en ligne' }],
  },
  logistique: {
    body: 'Le client est prévenu à chaque étape, choisit son créneau ou un point relais et reçoit la photo de preuve. Le soir, vous recevez le bilan de chaque chauffeur : courses, retours et incidents.',
  },
  garage: {
    body: 'Le client prend rendez-vous en ligne, reçoit son devis avec photo et le valide par lien. Un rappel d’entretien revient au bon moment, pour garder le contact après la réparation.',
    stats: [{ v: 'En ligne', l: 'Rendez-vous' }, { v: 'Devis', l: 'Validé par lien' }, { v: 'Rappel', l: 'Entretien' }],
  },
  finance: {
    kicker: 'Courtage & services financiers',
    body: 'Les pièces sont déposées dans un espace client et chaque dossier garde son historique. Les échéances sont rappelées automatiquement, pour limiter les oublis côté client comme côté cabinet.',
  },
  distribution: {
    body: 'Vos clients pros commandent par e-mail ou sur le portail et voient ce qui est réellement disponible. Le stock, la préparation et la livraison restent liés, du bon de commande jusqu’à la réception.',
  },
};

export function storyFor<T extends CarouselStory>(id: string, story: T, region: Region): T {
  return region === 'africa' ? story : { ...story, ...(EU_STORY[id] as Partial<T>) };
}

/** Nom du commerce des secteurs du carrousel sans données propres (cf. CAROUSEL). */
export const EU_BUSINESS: Record<string, string> = {
  pharmacie: 'Pharmacie des Tilleuls',
  hotellerie: 'Hôtel des Remparts',
  btp: 'Rénov’ Duval',
  logistique: 'Coursiers du Vieux-Port',
  distribution: 'Dépôt Lambert',
  ecommerce: 'Maison Infuse',
  agriculture: 'Domaine des Cèdres',
  garage: 'Garage Moreau',
  sport: 'Studio Ancre',
  evenementiel: 'Maison Opale',
  finance: 'Cabinet Mercier',
};

/** Nom de commerce européen des secteurs Ozirus OS (ex. restaurant : parcours « commande à table »). */
export const EU_OS_BUSINESS: Record<string, string | undefined> = Object.fromEntries(Object.entries(EU_OS).map(([k, v]) => [k, v.business]));
