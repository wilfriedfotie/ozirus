'use client';

// Landing CDC (cdc.ozirus.agency) — contenu, stratégie, croissance pour les PME camerounaises :
// restaurants, salons, salles de sport, boutiques. DA inspirée d'une affiche sportswear :
// orange brûlé granuleux, flou de mouvement, noir profond, cartes photo inclinées.
// Grand écran : pagination section par section (usePagedScroll de la home, header flottant → offset 0).

import CookieSettingsLink from '@/components/CookieSettingsLink';
import { ArrowUpRight, BarChart3, Bot, CalendarDays, Clapperboard, FileText, Flame, LayoutDashboard, MapPin, MessageCircle, Radar, Sparkles, Store } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePagedScroll } from '@/components/home/usePagedScroll';
import styles from './cdc.module.css';
import { type Demo, TradeDemo } from './TradeDemo';

const img = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const PHOTOS = {
  hero: img('1539701938214-0d9736e1c16b', 1600), // silhouette de profil sur fond clair (multipliée sur l'orange)
  offer: img('1717089256239-dc2ed4d9dfc6', 1600), // barbier au travail
};

/** Roue de cartes de la page « Secteurs » : commerces (PME) et entrepreneurs indépendants
    (`solo`), alternés. Photos Unsplash de vraies scènes afro, vérifiées une à une. */
const FAN = [
  { src: img('1566554273541-37a9ca77b91f', 600), label: 'Restaurant & maquis', alt: 'Chef en tenue dressant un plat dans une cuisine professionnelle' },
  { src: img('1742436448781-fe5eb077abd4', 600), label: 'Traiteur & événements', alt: 'Buffet traiteur dressé sous cloches argentées', solo: true },
  { src: img('1762745103094-6760fab8eb50', 600), label: 'Salon de coiffure', alt: 'Cliente dans un salon de coiffure' },
  { src: img('1649532349871-b5b10b5ab9c4', 600), label: 'Photographe', alt: 'Photographe souriante, appareil à la main', solo: true },
  { src: img('1635863872991-040c52b4cfbe', 600), label: 'Salle de sport', alt: 'Coach sportive en tenue orange' },
  { src: img('1632828172055-942e6b7dd511', 600), label: 'Tresses à domicile', alt: 'Femme aux tresses rousses', solo: true },
  { src: img('1567894340315-735d7c361db0', 600), label: 'Barbershop', alt: 'Barbier coupant les cheveux d’un client' },
  { src: img('1563132337-f159f484226c', 600), label: 'Consultante', alt: 'Femme en blazer orange, bras croisés', solo: true },
  { src: img('1610851467843-fe4a65aea9c0', 600), label: 'Pâtisserie', alt: 'Pâtissier décorant des cupcakes' },
  { src: img('1674762734613-071186dae644', 600), label: 'Plats faits maison', alt: 'Cuisinière servant ses plats, lumière chaude', solo: true },
  { src: img('1687422808311-a776f467a468', 600), label: 'Boutique', alt: 'Commerçante au comptoir de sa boutique' },
  { src: img('1611432579402-7037e3e2c1e4', 600), label: 'Créatrice de marque', alt: 'Entrepreneure en blazer jaune, tablette en main', solo: true },
  { src: img('1773858440696-f16e86f2af4a', 600), label: 'Marché & épicerie', alt: 'Commerçante en robe satinée devant son étal de fruits' },
  { src: img('1573497019418-b400bb3ab074', 600), label: 'Coach & formatrice', alt: 'Femme souriante assise, lunettes', solo: true },
];
/** Position d'une carte sur la roue : 0 = au centre, négatif à gauche ; bornée à ±3 (hors champ). */
const fanSlot = (k: number, spin: number) => {
  const n = FAN.length;
  const rel = (((k - spin) % n) + n) % n;
  const slot = rel <= n / 2 ? rel : rel - n;
  return Math.max(-3, Math.min(3, slot));
};

/** Métiers qui défilent dans la promesse du héros (« Votre … , en pleine lumière »). */
const HERO_WORDS = ['restaurant', 'salon', 'boutique', 'pâtisserie', 'maquis'];
const HERO_CYCLE = 'Être vu • Attirer • Convertir • Fidéliser • ';

const SECTORS_LINE = ['Restaurants & maquis', 'Salons de beauté', 'Barbershops', 'Salles de sport & Pilates', 'Boutiques & prêt-à-porter', 'Pâtisseries', 'Épiceries', 'Traiteurs', 'Couture', 'Photographes', 'Coiffeuses à domicile', 'Coachs & formateurs', 'Consultants', 'Créateurs de marque'];

/** Ce que l'on livre, métier par métier, avec une mini-démo animée adaptée (cf. TradeDemo).
    Photos : mêmes ids Unsplash vérifiés que la roue des secteurs. */
const TRADES: { id: string; tab: string; title: string; photo: string; alt: string; items: string[]; demo: Demo }[] = [
  {
    id: 'resto',
    tab: 'Restaurant',
    title: 'Des plats qui donnent faim avant même d’arriver.',
    photo: img('1566554273541-37a9ca77b91f', 1200),
    alt: 'Chef en tenue dressant un plat dans une cuisine professionnelle',
    items: ['Photos et vidéos des plats, prêtes pour les statuts', 'Menu et commandes directement sur WhatsApp', 'Fiche Google Maps et avis clients soignés', 'Le plat du jour diffusé chaque matin'],
    demo: { kind: 'chat', contact: 'Chez Mama Grill', msgs: [{ text: 'Bonsoir, il reste du poulet DG ?' }, { me: true, text: 'Oui ! 2 portions encore. Livraison en 25 min à Bonamoussadi.' }, { text: 'Je prends les 2 🙏' }], done: 'Commande confirmée · 9 000 FCFA' },
  },
  {
    id: 'patisserie',
    tab: 'Pâtisserie',
    title: 'Des gâteaux qu’on commande en les voyant passer.',
    photo: img('1610851467843-fe4a65aea9c0', 1200),
    alt: 'Pâtissier décorant des cupcakes',
    items: ['Vidéos de décoration en accéléré, très partagées', 'Commandes de gâteaux d’anniversaire sur WhatsApp', 'Galerie des créations avec les prix', 'Acompte par Mobile Money avant la préparation'],
    demo: { kind: 'chat', contact: 'Douceurs d’Akwa', msgs: [{ text: 'Un gâteau 20 parts pour samedi, thème bleu ?' }, { me: true, text: 'C’est noté ! 35 000 FCFA, acompte de 10 000 par MoMo.' }, { text: 'Acompte envoyé ✅' }], done: 'Commande réservée pour samedi' },
  },
  {
    id: 'traiteur',
    tab: 'Traiteur',
    title: 'Vos plats faits maison, connus bien au-delà du quartier.',
    photo: img('1674762734613-071186dae644', 1200),
    alt: 'Cuisinière servant ses plats, lumière chaude',
    items: ['Le menu de la semaine en statut chaque lundi', 'Devis rapides pour mariages et événements', 'Avis et photos de clients satisfaits', 'Liste de clients fidèles relancée par WhatsApp'],
    demo: { kind: 'chat', contact: 'Saveurs de Maman', msgs: [{ text: 'Vous faites un mariage de 150 personnes ?' }, { me: true, text: 'Oui ! Ndolé, poulet braisé, beignets. Je vous envoie le devis.' }], done: 'Devis envoyé · 1 350 000 FCFA' },
  },
  {
    id: 'salon',
    tab: 'Salon de coiffure',
    title: 'Chaque coiffure devient votre meilleure publicité.',
    photo: img('1762745103094-6760fab8eb50', 1200),
    alt: 'Cliente dans un salon de coiffure',
    items: ['Avant / après filmés en Reels et TikTok', 'Prise de rendez-vous en ligne, sans appels', 'Catalogue des coiffures avec les prix', 'Rappel WhatsApp la veille du rendez-vous'],
    demo: { kind: 'reveal', caption: 'Knotless mi-dos · 4 h · 25 000 FCFA' },
  },
  {
    id: 'barber',
    tab: 'Barbershop',
    title: 'Le dégradé parfait, vu par tout le quartier.',
    photo: img('1567894340315-735d7c361db0', 1200),
    alt: 'Barbier coupant les cheveux d’un client',
    items: ['Reels de coupes en 15 secondes, au bon rythme', 'File d’attente et rendez-vous sur WhatsApp', 'Carte de fidélité : la 10e coupe offerte', 'Tendances de coupes chaque semaine'],
    demo: { kind: 'reel', caption: 'Le dégradé du samedi ✂️', views: 18400, likes: 2300 },
  },
  {
    id: 'tresses',
    tab: 'Tresses à domicile',
    title: 'Un agenda plein, sans passer la journée au téléphone.',
    photo: img('1632828172055-942e6b7dd511', 1200),
    alt: 'Femme aux tresses rousses',
    items: ['Portfolio de vos tresses, rangé par style', 'Réservation des créneaux en ligne', 'Acompte qui évite les rendez-vous oubliés', 'Zones de déplacement et tarifs clairs'],
    demo: { kind: 'slots', title: 'Samedi · Makepe', slots: ['8 h', '10 h', '12 h', '14 h', '16 h', '18 h'], done: 'Journée complète' },
  },
  {
    id: 'sport',
    tab: 'Sport & Pilates',
    title: 'Des cours pleins, des membres qui reviennent.',
    photo: img('1635863872991-040c52b4cfbe', 1200),
    alt: 'Coach sportive en tenue orange',
    items: ['Vidéos de séances qui donnent envie d’essayer', 'Réservation des cours et des places', 'Abonnements présentés clairement', 'Relance des membres qui ne viennent plus'],
    demo: { kind: 'slots', title: 'Pilates · mardi 18 h', slots: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], done: 'Cours complet · liste d’attente ouverte' },
  },
  {
    id: 'boutique',
    tab: 'Boutique',
    title: 'Votre vitrine ouverte jour et nuit, dans la poche du client.',
    photo: img('1687422808311-a776f467a468', 1200),
    alt: 'Commerçante au comptoir de sa boutique',
    items: ['Shooting produits simple et lumineux', 'Catalogue WhatsApp toujours à jour', 'Paiement Mobile Money (Orange Money, MoMo)', 'Annonce des nouveaux arrivages'],
    demo: { kind: 'catalog', items: [{ name: 'Robe wax Ndop', price: '18 000' }, { name: 'Sac en raphia', price: '12 500' }, { name: 'Sandales cuir', price: '9 000' }], done: 'Payé par Orange Money' },
  },
  {
    id: 'marche',
    tab: 'Épicerie & marché',
    title: 'Vos clients savent ce qui est arrivé avant d’arriver.',
    photo: img('1773858440696-f16e86f2af4a', 1200),
    alt: 'Commerçante en robe satinée devant son étal de fruits',
    items: ['Arrivages du jour en statut WhatsApp', 'Commandes à préparer avant le passage', 'Livraison de quartier organisée', 'Promotions de fin de semaine'],
    demo: { kind: 'catalog', items: [{ name: 'Plantain mûr · régime', price: '3 500' }, { name: 'Huile rouge · 1 L', price: '1 500' }, { name: 'Poisson fumé · lot', price: '5 000' }], done: 'Commande prête à 17 h' },
  },
  {
    id: 'photographe',
    tab: 'Photographe',
    title: 'Votre talent vu par ceux qui vont réserver.',
    photo: img('1649532349871-b5b10b5ab9c4', 1200),
    alt: 'Photographe souriante, appareil à la main',
    items: ['Coulisses des shootings en Reels', 'Portfolio en ligne par type de séance', 'Forfaits mariage, famille, entreprise', 'Réservation des dates avec acompte'],
    demo: { kind: 'reel', caption: 'Shooting mariage à Kribi · coulisses', views: 24700, likes: 3100 },
  },
  {
    id: 'coach',
    tab: 'Coach & formateur',
    title: 'Une expertise visible, des inscriptions qui suivent.',
    photo: img('1573497019418-b400bb3ab074', 1200),
    alt: 'Femme souriante assise, lunettes',
    items: ['Conseils courts filmés, une idée par vidéo', 'Page d’inscription à vos sessions', 'Témoignages d’anciens participants', 'Relances WhatsApp avant chaque session'],
    demo: { kind: 'growth', label: 'Inscrits à la session de juin', to: 42, bars: [18, 26, 31, 44, 58, 72, 90] },
  },
  {
    id: 'createur',
    tab: 'Créatrice de marque',
    title: 'Une marque qu’on reconnaît au premier coup d’œil.',
    photo: img('1611432579402-7037e3e2c1e4', 1200),
    alt: 'Entrepreneure en blazer jaune, tablette en main',
    items: ['Ligne éditoriale et identité de vos contenus', 'Lancements de collection en teasing', 'Collaborations avec des créateurs locaux', 'Suivi des abonnés et des ventes'],
    demo: { kind: 'growth', label: 'Abonnés gagnés ce mois-ci', to: 1240, bars: [22, 30, 28, 46, 52, 70, 94] },
  },
];

/** Formules mensuelles (prix validés par Ozirus, nov. 2026). Budget publicitaire payé à part. */
const fcfa = (amount: number) => amount.toLocaleString('fr-FR').replace(/\s/g, ' ');
const PLANS = [
  {
    id: 'presence',
    name: 'Présence',
    price: 75_000,
    pitch: 'On vous demande souvent vos prix, vos horaires ou votre adresse ?',
    replaces: 'Vos clients vous trouvent sur Google Maps et consultent votre catalogue sur WhatsApp.',
    items: ['Suivi du projet avec CDC Studio', 'Fiche Google Maps optimisée et avis clients', 'WhatsApp Business avec catalogue', '1 shooting photo par mois', '4 statuts vidéo par mois, filmés pendant le shooting', '8 publications par mois'],
  },
  {
    id: 'croissance',
    name: 'Croissance',
    price: 150_000,
    pitch: 'Vous aimeriez montrer votre travail en vidéo, mais le temps vous manque ?',
    replaces: 'On filme vos gestes, on monte les vidéos et on répond aux messages sur vos pages.',
    featured: true,
    items: ['Tout Présence, plus :', '4 vidéos Reels / TikTok montées par mois', 'Accroches testées : on garde celles qui retiennent', 'Page web de votre entreprise', 'Gestion de vos pages et réponses aux messages', 'Bilan mensuel des résultats'],
  },
  {
    id: 'pilote',
    name: 'Pilote auto',
    price: 250_000,
    pitch: 'Les demandes s’accumulent sur WhatsApp pendant que vous servez vos clients ?',
    replaces: 'Un assistant prend les demandes sur WhatsApp et vos clients peuvent réserver en ligne.',
    items: ['Tout Croissance, plus :', 'Assistant IA WhatsApp : commandes et rendez-vous', 'Réservation en ligne', 'Campagnes publicitaires gérées', 'Veille de vos concurrents chaque mois'],
  },
];

const QUESTIONS = [
  ['01', 'Que dois-je préparer ?', 'Choisissez un produit ou un service à mettre en avant. Donnez-nous vos tarifs, vos horaires et un créneau pour le shooting. On prépare les prises de vue et les publications.'],
  ['02', 'Pourquoi trois mois ?', 'Le premier mois, on publie vos contenus. Les mois suivants, on compare les réactions et les demandes pour ajuster les sujets. Le budget publicitaire reste à part.'],
  ['03', 'Comment juger les résultats ?', 'Une vidéo peut faire des vues sans générer de commandes. Notez les demandes, les réservations et les ventes avant le lancement pour pouvoir comparer. Dès Croissance, un bilan est inclus chaque mois.'],
];

const STUDIO_ITEMS = [
  { label: 'Vues', value: '12,4 k', detail: '30 derniers jours', tone: 'orange' },
  { label: 'Rétention', value: '68 %', detail: 'À 3 secondes', tone: 'violet' },
  { label: 'Leads', value: '34', detail: 'WhatsApp & réservations', tone: 'green' },
  { label: 'Vidéos', value: '8', detail: 'Publiées ce mois-ci', tone: 'blue' },
];

const STUDIO_NAV = [
  ['Studio', LayoutDashboard], ['Idées du mois', Sparkles], ['Terrain', MapPin], ['Labo à hooks', Flame],
  ['Vidéos', Clapperboard], ['Publication', CalendarDays], ['Analytics', BarChart3], ['Veille de niche', Radar],
  ['Bilan', FileText], ['Ozia', Bot], ['Fiche client', Store],
] as const;

const PAGES = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'secteurs', label: 'Secteurs' },
  { id: 'offre', label: 'L’offre' },
  { id: 'metiers', label: 'Par métier' },
  { id: 'tarifs', label: 'Tarifs' },
  { id: 'studio', label: 'CDC Studio' },
  { id: 'methode', label: 'Questions' },
  { id: 'contact', label: 'Contact' },
];

const NAV_LINKS = [
  { id: 'secteurs', label: 'Secteurs' },
  { id: 'metiers', label: 'Par métier' },
  { id: 'tarifs', label: 'Tarifs' },
  { id: 'studio', label: 'CDC Studio' },
  { id: 'methode', label: 'Questions' },
];

const openWhatsApp = (text = 'Bonjour Ozirus, je souhaite parler de l’offre CDC pour mon entreprise.') =>
  window.open(`https://wa.me/237694086571?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');

export default function CdcPage() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [planId, setPlanId] = useState('');
  const plan = PLANS.find(p => p.id === planId);
  function start(id = '') {
    setPlanId(id);
    dialog.current?.showModal();
  }

  function prepareMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key) ?? '').trim();
    openWhatsApp([
      'Bonjour Ozirus, je souhaite discuter de votre offre CDC.',
      `Entreprise : ${field('business')}`,
      `Activité : ${field('activity')}`,
      `Ville : ${field('city')}`,
      field('goal') && `Objectif : ${field('goal')}`,
      plan ? `Formule envisagée : ${plan.name} à ${fcfa(plan.price)} FCFA/mois, soit ${fcfa(plan.price * 3)} FCFA sur 3 mois, hors budget publicitaire.` : 'Pouvez-vous me conseiller une formule ?',
      'Quelles sont les prochaines étapes ?',
    ].filter(Boolean).join('\n'));
  }

  const { active, paged, goTo } = usePagedScroll({ navOffset: 0 });
  const [trade, setTrade] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [word, setWord] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [spin, setSpin] = useState(0);
  const [fanPaused, setFanPaused] = useState(false);

  // Promesse du héros : le métier change toutes les 2,4 s (sortie floue, puis entrée floue).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let swap = 0;
    const tick = window.setInterval(() => {
      setLeaving(true);
      swap = window.setTimeout(() => { setWord(w => (w + 1) % HERO_WORDS.length); setLeaving(false); }, 380);
    }, 2400);
    return () => { window.clearInterval(tick); window.clearTimeout(swap); };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (e: React.MouseEvent, id: string) => {
    const idx = PAGES.findIndex(p => p.id === id);
    if (!paged || idx < 0) return; // défilement natif (scroll-margin gère le header)
    e.preventDefault();
    goTo(idx);
  };

  const isActive = (id: string) => PAGES[active]?.id === id;
  const secteursOn = isActive('secteurs') || !paged;

  // Roue des secteurs : un cran toutes les 2,6 s quand la page est visible (pause au survol).
  useEffect(() => {
    if (!secteursOn || fanPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setSpin(v => v + 1), 2600);
    return () => window.clearInterval(id);
  }, [secteursOn, fanPaused]);
  const current = TRADES[trade];
  const metiersOn = isActive('metiers') || !paged;

  return (
    <div className={styles.page}>
      <dialog ref={dialog} className={styles.brief} aria-labelledby="brief-title" data-free-scroll data-lenis-prevent>
        <form onSubmit={prepareMessage}>
          <button type="button" className={styles.close} aria-label="Fermer" onClick={() => dialog.current?.close()}>×</button>
          <h2 id="brief-title">Votre projet CDC</h2>
          <label>Formule
            <select value={planId} onChange={e => setPlanId(e.target.value)}>
              <option value="">Je souhaite être conseillé</option>
              {PLANS.map(p => <option key={p.id} value={p.id}>{p.name} · {fcfa(p.price)} FCFA/mois</option>)}
            </select>
          </label>
          <small>{plan ? `Total sur 3 mois : ${fcfa(plan.price * 3)} FCFA` : 'Engagement de 3 mois'}, hors budget publicitaire.</small>
          <label>Nom de l’entreprise<input name="business" autoComplete="organization" required pattern=".*\S.*" maxLength={80} /></label>
          <label>Activité<input name="activity" placeholder="Ex. Salon de coiffure" required pattern=".*\S.*" maxLength={80} /></label>
          <label>Ville<input name="city" autoComplete="address-level2" required pattern=".*\S.*" maxLength={60} /></label>
          <label>Objectif (facultatif)<input name="goal" placeholder="Ex. Remplir les créneaux du samedi" maxLength={180} /></label>
          <small>Vous pourrez modifier le message dans WhatsApp avant de l’envoyer à Ozirus. Cette demande ne vous engage pas.</small>
          <button type="submit" className={styles.lightBtn}>Continuer sur WhatsApp <ArrowUpRight size={16} /></button>
        </form>
      </dialog>
      <header className={styles.header} data-solid={scrolled ? '' : undefined}>
        <div className={styles.headerInner}>
          <a href="#accueil" className={styles.logo} onClick={e => go(e, 'accueil')}>
            <img src="/logo.png" alt="Ozirus" className={styles.logoImg} />
          </a>
          <nav className={styles.headerLinks} aria-label="Sections">
            {NAV_LINKS.map(l => (
              <a key={l.id} href={`#${l.id}`} onClick={e => go(e, l.id)}>{l.label}</a>
            ))}
          </nav>
          <button type="button" className={styles.headerCta} onClick={() => openWhatsApp()}>Parler à Ozirus</button>
        </div>
      </header>

      {paged && (
        <nav className={styles.rail} aria-label="Pages">
          {PAGES.map((p, i) => (
            <button key={p.id} type="button" onClick={() => goTo(i)} aria-current={i === active ? 'true' : undefined} aria-label={p.label} />
          ))}
        </nav>
      )}

      <main>
        {/* ══ 01 · Héros ══ */}
        <section id="accueil" data-page className={`${styles.section} ${styles.hero}`} data-active={isActive('accueil') ? '' : undefined}>
          <div aria-hidden className={styles.heroMedia}>
            <img src={PHOTOS.hero} alt="" className={styles.heroImg} />
            <img src={PHOTOS.hero} alt="" className={styles.heroGhost} />
          </div>
          <div aria-hidden className={styles.heroTint} />
          <div aria-hidden className={styles.grain} />
          <div className={`${styles.container} ${styles.heroCopy}`}>
            <h1 className={styles.heroTitle} aria-label="Votre business, en pleine lumière">
              <span aria-hidden>
                Votre{' '}
                <span key={word} className={styles.heroWord} data-leaving={leaving ? '' : undefined}>{HERO_WORDS[word]},</span>
                <br />en pleine lumière
              </span>
            </h1>
            <p className={styles.heroLead}>
              De la première photo à la demande de prix sur WhatsApp, Ozirus prépare vos publications et votre catalogue dès 75 000 FCFA par mois.
            </p>
            <button type="button" className={styles.ghostBtn} onClick={() => start()}>
              Présenter mon activité
            </button>
          </div>
          {/* Badge circulaire : la proposition de valeur en cycle, la promesse au centre. */}
          <button type="button" className={styles.cycle} onClick={() => openWhatsApp()} aria-label="Être vu, attirer, convertir, fidéliser : plus de clients. Écrire à Ozirus">
            <svg viewBox="0 0 200 200" aria-hidden className={styles.cycleRing}>
              <defs><path id="cdc-cycle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
              <text><textPath href="#cdc-cycle" textLength="488">{HERO_CYCLE.repeat(2)}</textPath></text>
            </svg>
            <span className={styles.cycleCore} aria-hidden>
              <span>Plus de<br />clients</span>
              <ArrowUpRight size={18} />
            </span>
          </button>
        </section>

        {/* ══ 02 · Secteurs ══ */}
        <section id="secteurs" data-page className={`${styles.section} ${styles.dark}`} data-active={isActive('secteurs') || !paged ? '' : undefined}>
          <div className={styles.container}>
            <div className={styles.fan} data-spinning={spin ? '' : undefined} onMouseEnter={() => setFanPaused(true)} onMouseLeave={() => setFanPaused(false)}>
              {FAN.map((f, k) => {
                const slot = fanSlot(k, spin);
                return (
                  <figure
                    key={f.label}
                    className={styles.fanCard}
                    style={{ ['--i' as string]: slot, zIndex: 10 - Math.abs(slot) }}
                    data-d={Math.abs(slot)}
                    aria-hidden={Math.abs(slot) > 2}
                    onClick={() => setSpin(v => v + slot)}
                  >
                    <img src={f.src} alt={f.alt} loading="lazy" />
                    <figcaption>
                      {f.solo && <small>Indépendant</small>}
                      {f.label}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
            <p className={styles.fanCaption}>Un look moderne pour{' '}<br />les business du quotidien</p>
            <p className={styles.fanSub}>Commerces, PME et entrepreneurs indépendants</p>
            <div className={styles.marquee} aria-label="Secteurs accompagnés">
              <div className={styles.marqueeTrack}>
                {[...SECTORS_LINE, ...SECTORS_LINE].map((s, i) => <span key={i} aria-hidden={i >= SECTORS_LINE.length}>{s}</span>)}
              </div>
            </div>
          </div>
        </section>

        {/* ══ 03 · L'offre ══ */}
        <section id="offre" data-page className={`${styles.section} ${styles.dark}`} data-active={isActive('offre') || !paged ? '' : undefined}>
          <div className={styles.container}>
            <article className={styles.offerCard}>
              <div aria-hidden className={styles.offerMedia}>
                <img src={PHOTOS.offer} alt="" className={styles.offerImg} />
                <img src={PHOTOS.offer} alt="" className={styles.offerGhost} />
              </div>
              <div aria-hidden className={styles.offerTint} />
              <div aria-hidden className={styles.grain} />
              <div className={styles.offerBody}>
                <div className={styles.tags}><span>Accompagnement CDC</span><span data-filled>3 mois</span></div>
                <h2 className={styles.offerTitle}>Un shooting.<br />8 publications.</h2>
                <p className={styles.offerText}>
                  Pendant que vous travaillez, on photographie vos produits et on filme vos gestes. Dès la formule Présence, vous avez chaque mois 8 publications et 4 statuts vidéo pour WhatsApp.
                </p>
                <button type="button" className={styles.lightBtn} onClick={() => paged ? goTo(PAGES.findIndex(p => p.id === 'tarifs')) : document.getElementById('tarifs')?.scrollIntoView()}>
                  Voir les tarifs <ArrowUpRight size={16} />
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* ══ 04 · Par métier ══ */}
        <section id="metiers" data-page className={`${styles.section} ${styles.dark}`} data-active={metiersOn ? '' : undefined}>
          <div className={`${styles.container} ${styles.trades}`}>
            <div className={styles.tradesCopy}>
              <h2 className={styles.h2}>Et pour<br /><span>votre métier ?</span></h2>
              <div className={styles.tabs} role="tablist" aria-label="Métiers">
                {TRADES.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`tab-${t.id}`}
                    aria-selected={i === trade}
                    aria-controls="trade-panel"
                    className={styles.tab}
                    onClick={() => setTrade(i)}
                    onKeyDown={e => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const next = (trade + (e.key === 'ArrowRight' ? 1 : TRADES.length - 1)) % TRADES.length;
                        setTrade(next);
                        document.getElementById(`tab-${TRADES[next].id}`)?.focus();
                      }
                    }}
                  >
                    {t.tab}
                  </button>
                ))}
              </div>
              <div id="trade-panel" role="tabpanel" aria-labelledby={`tab-${current.id}`} key={current.id} className={styles.tradePanel}>
                <p className={styles.exampleNote}>Scénario fictif · Services selon la formule</p>
                <h3>{current.title}</h3>
                <ul>{current.items.map(it => <li key={it}>{it}</li>)}</ul>
              </div>
            </div>
            <div className={styles.tradePhoto}>
              {TRADES.map((t, i) => (
                <img key={t.id} src={t.photo} alt={t.alt} loading="lazy" data-on={i === trade ? '' : undefined} />
              ))}
              {metiersOn && <TradeDemo key={current.id} demo={current.demo} photo={current.photo} run={metiersOn} />}
            </div>
          </div>
        </section>

        {/* ══ 05 · Tarifs ══ */}
        <section id="tarifs" data-page className={`${styles.section} ${styles.dark}`} data-active={isActive('tarifs') || !paged ? '' : undefined}>
          <div className={styles.container}>
            <div className={styles.plansHead}>
              <h2 className={styles.h2}>Que voulez-vous<br /><span>nous confier ?</span></h2>
              <p className={styles.plansNote}>Tarifs mensuels en FCFA. Engagement de 3 mois. Le budget publicitaire (Facebook, Instagram, TikTok) est réglé à part, directement par vous.</p>
            </div>
            <div className={styles.plans}>
              {PLANS.map(p => (
                <article key={p.id} className={styles.plan} data-featured={p.featured ? '' : undefined}>
                  <div className={styles.planTop}>
                    <h3>{p.name}</h3>
                    {p.featured && <span className={styles.planBadge}>Reels inclus</span>}
                  </div>
                  <p className={styles.planPitch}>{p.pitch}</p>
                  <p className={styles.planReplaces}>{p.replaces}</p>
                  <p className={styles.planPrice}><strong>{fcfa(p.price)}</strong> FCFA<span>/mois</span></p>
                  <p className={styles.total}>Soit {fcfa(p.price * 3)} FCFA sur 3 mois</p>
                  <ul>{p.items.map(it => <li key={it}>{it}</li>)}</ul>
                  <button
                    type="button"
                    className={p.featured ? styles.lightBtn : styles.outlineBtn}
                    onClick={() => start(p.id)}
                  >
                    Choisir {p.name} <ArrowUpRight size={16} />
                  </button>
                </article>
              ))}
            </div>
            <div className={styles.osBand}>
              <span className={styles.osIcon}><LayoutDashboard size={20} /></span>
              <span className={styles.osDeal}>Inclus</span>
              <p>
                <strong>Suivi avec CDC Studio dans chaque formule.</strong> L’équipe Ozirus y organise vos tournages et vos publications et fait le point avec vous sur leur avancement.
              </p>
            </div>
          </div>
        </section>

        {/* ══ 06 · CDC Studio ══ */}
        <section id="studio" data-page className={`${styles.section} ${styles.dark}`} data-active={isActive('studio') || !paged ? '' : undefined}>
          <div className={`${styles.container} ${styles.studioGrid}`}>
            <div className={styles.studioCopy}>
              <p className={styles.eyebrow}>CDC Studio</p>
              <h2 className={styles.h2}>Tout ce qui avance,<br /><span>au même endroit.</span></h2>
              <p className={styles.studioLead}>
                Avec CDC Studio, nous suivons ensemble le calendrier de vos contenus, de la première idée à la publication.
              </p>
              <ul className={styles.studioList}>
                <li><span className={styles.studioDot} />Planning des tournages et prochaines actions</li>
                <li><span className={styles.studioDot} />Vidéos en montage et publications programmées</li>
                <li><span className={styles.studioDot} />Bilan mensuel dès la formule Croissance</li>
              </ul>
              <button type="button" className={styles.lightBtn} onClick={() => openWhatsApp('Bonjour Ozirus, je souhaite découvrir CDC Studio pour mon entreprise.')}>Demander une démo <ArrowUpRight size={16} /></button>
            </div>
            <div className={styles.studioWindow} aria-label="Aperçu de CDC Studio">
              <div className={styles.studioWindowTop}>
                <span className={styles.studioBrand}><span className={styles.studioBrandMark}>C</span> CDC STUDIO</span>
                <span className={styles.studioStatus}><i /> Démo fictive</span>
              </div>
              <div className={styles.studioShell}>
                <aside className={styles.studioSide}>
                  <div className={styles.studioSideClient}><span>M</span><strong>Maquis Chez Tantine</strong><small>Restaurant · Douala</small></div>
                  <nav>{STUDIO_NAV.map(([label, Icon], i) => <div key={label} className={styles.studioNavItem} data-current={i === 0 ? '' : undefined}><Icon size={12} />{label}</div>)}</nav>
                  <div className={styles.studioSideFoot}><i /> Démo fictive</div>
                </aside>
                <div className={styles.studioWindowBody}>
                  <div className={styles.studioWelcome}>
                    <div><small>TABLEAU DE BORD</small><strong>Maquis Chez Tantine</strong><em>Objectif du mois : remplir le samedi soir</em></div>
                    <span className={styles.studioMonth}>30 DERNIERS JOURS</span>
                  </div>
                  <div className={styles.studioCards}>
                    {STUDIO_ITEMS.map(item => (
                      <article key={item.label} className={styles.studioCard} data-tone={item.tone}>
                        <span>{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small>
                      </article>
                    ))}
                  </div>
                  <div className={styles.studioLowerGrid}>
                    <div className={styles.studioTimeline}>
                      <div className={styles.studioTimelineHead}><strong>Prochains tournages</strong><span>Planning</span></div>
                      <div className={styles.studioActivity}><i data-kind="shoot" /><span><strong>Samedi · 17:00</strong><small>Maquis Chez Tantine, Akwa</small></span><b data-planned>Prévu</b></div>
                    </div>
                    <div className={styles.studioTimeline}>
                      <div className={styles.studioTimelineHead}><strong>Top vidéos · 30 j</strong><span>Analytics</span></div>
                      <div className={styles.studioActivity}><i data-kind="video" /><span><strong>Le secret du poulet DG</strong><small>Instagram · 4,8 k vues</small></span><b>+28 %</b></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══ 07 · Méthode ══ */}
        <section id="methode" data-page className={`${styles.section} ${styles.dark}`} data-active={isActive('methode') || !paged ? '' : undefined}>
          <div className={styles.container}>
            <h2 className={styles.h2}>Avant de<br /><span>vous engager</span></h2>
            <div className={styles.steps}>
              {QUESTIONS.map(([n, title, body]) => (
                <article key={n} className={styles.step}>
                  <span className={styles.stepNum}>{n}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ══ 08 · Contact ══ */}
        <section id="contact" data-page className={`${styles.section} ${styles.cta}`}>
          <div aria-hidden className={styles.grain} />
          <div className={`${styles.container} ${styles.ctaInner}`}>
            <h2 className={styles.ctaTitle}>Parlons de<br />votre activité.</h2>
            <p className={styles.ctaText}>
              Dites-nous ce qui vous prend le plus de temps. On vous aide à choisir une formule sur WhatsApp. Ce premier échange est sans engagement.
            </p>
            <button type="button" className={styles.darkBtn} onClick={() => start()}>
              <MessageCircle size={17} /> Préparer ma demande
            </button>
          </div>
          <footer className={styles.footer}>
            <div className={`${styles.container} ${styles.footerInner}`}>
              <img src="/logo.png" alt="Ozirus" className={styles.footerLogo} />
              <span>Contenu · Stratégie · Croissance</span>
              <span>Douala · Yaoundé</span>
              <CookieSettingsLink />
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
