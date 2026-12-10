// Tokens de la landing MVP, partagés entre page.tsx, la Product Experience et la modale de
// réservation. Fichier séparé : un page.tsx ne peut exporter que ce que Next attend d'une page.

export const OFFER = {
  price: 5000,
  days: 30,
  years: 5,
  email: 'info.ozirus@gmail.com',
};

// Les deux formats de l'offre (landing /mvp + section « Projet IA » de la home).
export const OFFERS = [
  {
    days: 15,
    price: 3000,
    priceXaf: 650000,
    name: 'Sprint MVP',
    label: 'Pour valider une idée rapidement',
    desc: 'Le cœur de votre produit, cadré, construit et mis entre les mains de vos premiers utilisateurs.',
    features: ['Cadrage du produit et des priorités', 'Une livraison fonctionnelle tous les 2 jours', 'Itérations continues pendant tout le sprint', 'Prototype en ligne dès les premiers jours', 'Code source et accès remis à votre nom'],
  },
  {
    days: 30,
    price: 5000,
    priceXaf: 1100000,
    name: 'MVP complet',
    label: 'Pour lancer et commencer à vendre',
    desc: 'Une première version prête pour vos utilisateurs, vos premiers paiements et vos premiers apprentissages.',
    features: ['Atelier produit et maquettes UI/UX', 'Une livraison fonctionnelle tous les 2 jours', 'MVP web, mobile ou desktop', 'Authentification, base de données et back-office', 'Itérations continues jusqu’à la mise en ligne', 'Landing page + vidéo de lancement 60 s', 'Mise en production et déploiement', 'Code source et accès remis à votre nom'],
  },
];

// Promo en cours (aussi affichée par la section « Projet IA » de la home) : prix barré + prix remisé sur les deux offres. `percent: 0` coupe la promo.
export const PROMO = { percent: 30 };
export const promoPrice = (price: number) => Math.round(price * (1 - PROMO.percent / 100));

// Grille Afrique (visiteur d'un pays africain, cf. lib/currency.tsx) : prix dédiés en FCFA (`priceXaf`),
// pas une conversion. Ailleurs : `price` en euros.
export const offerPrice = (o: { price: number; priceXaf: number }, cur: 'EUR' | 'XAF') => (cur === 'XAF' ? o.priceXaf : o.price);
export const formatOfferPrice = (n: number, cur: 'EUR' | 'XAF') =>
  `${new Intl.NumberFormat('fr-FR').format(n).replace(/\u202f|\u00a0/g, ' ')}${cur === 'XAF' ? ' FCFA' : ' €'}`;

// Page de réservation (/admin/bookings) qui alimente la modale.
export const BOOKING_SLUG = 'mvp-appel';

export const ACCENT = '#7967FF';
export const DISPLAY = 'var(--font-display-loaded), Clash Display, sans-serif';
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ─── palette claire ────────────────────────────────── */
export const INK = '#0E0E10';
export const MUTED = '#62626D';
export const FAINT = '#9A9AA5';
export const LINE = '#E9E9EC';
export const ACCENT_INK = '#5B47F5';
export const ACCENT_SOFT = '#EFECFF';
export const GREEN = '#16A34A';
export const AMBER = '#D97706';
export const RED = '#DC2626';
