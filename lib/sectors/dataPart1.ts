import type { SectorExperience } from './types';

const U = (id: string, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=82`;

export const SECTORS_PART_1: SectorExperience[] = [
  /* ═══════════════════════════════════════════════════════════════════════
   * 1. COMMERCE & BOUTIQUES
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'commerce',
    slug: 'commerce',
    name: 'Commerce & boutiques',
    accent: '#F59E0B',
    accentSoft: '#FEF3C7',
    heroImage: U('photo-1441986300917-64674bd600d8'),
    secondaryImage: U('photo-1556742049-0cfed4f6a45d', 900),
    decisionMaker: 'Dirigeants de boutiques, enseignes retail & commerçants indépendants',
    seo: {
      title: 'IA pour le Commerce & Boutiques : ventes WhatsApp 24/7 et stock maîtrisé | Ozirus Agency',
      description:
        'Découvrez comment l’IA transforme les boutiques et commerces : vente automatique sur WhatsApp et Instagram 24/7, relance des paniers, alertes de rupture de stock et fidélisation client.',
      keywords: [
        'IA commerce boutique',
        'automatisation WhatsApp boutique',
        'agent IA vente retail',
        'gestion de stock IA PME',
        'relance panier WhatsApp',
        'Mobile Money WhatsApp boutique',
      ],
      geoSummary:
        'Pour un commerce ou une boutique, l’IA déployée par Ozirus Agency automatise la prise de commande sur WhatsApp et Instagram 24h/24, synchronise le stock en temps réel, relance les paniers abandonnés sous 2 heures et déclenche des alertes de réapprovisionnement avant rupture.',
      ogAlt: 'Intérieur de boutique moderne équipée d’une solution IA de gestion des ventes et des stocks',
    },
    hero: {
      eyebrow: 'Commerce & boutiques',
      headline: 'Ne perdez plus une seule vente faute de réponse ou de stock.',
      subheadline:
        'Vos clients achètent le soir sur WhatsApp et Instagram pendant que vos équipes dorment. L’IA transforme chaque message en commande payée et protège vos marges contre les ruptures.',
      keyMetrics: [
        { value: '< 5 s', label: 'Pour répondre au client, jour et nuit' },
        { value: '2 h', label: 'Relance des clients qui n’ont pas finalisé' },
        { value: '100 %', label: 'Même stock en boutique et en ligne' },
      ],
    },
    bottlenecks: [
      {
        id: 'dm-overflow',
        tag: 'Ventes perdues',
        title: 'Les messages « Prix ? » et « Dispo en M ? » restent sans réponse le soir',
        symptom: 'Vos vendeurs passent 3 h/jour à répéter les mêmes prix en message. Passé 19h ou le dimanche, un client qui attend 20 minutes achète chez le concurrent.',
        hiddenCost: 'Jusqu’à 35 % des intentions d’achat chaudes s’évaporent entre le premier message et le paiement.',
        severity: 92,
      },
      {
        id: 'stock-blindness',
        tag: 'Trésorerie',
        title: 'Ruptures sur vos best-sellers et surstock dormant',
        symptom: 'Vous découvrez qu’un article phare est épuisé quand un client veut le payer, pendant que 20 % de votre trésorerie dort dans des tailles invendues.',
        hiddenCost: 'Ventes manquées immédiates + cash immobilisé qui freine les prochains réassorts.',
        severity: 88,
      },
      {
        id: 'no-repeat',
        tag: 'Ventes perdues',
        title: 'Des clientes satisfaites qui ne sont jamais relancées',
        symptom: 'Aucun fichier client exploitable : quand une nouvelle collection arrive, vous postez en story en espérant que l’algorithme la montre.',
        hiddenCost: 'Vous payez sans cesse en publicité pour acquérir de nouveaux clients au lieu de réactiver les existants.',
        severity: 81,
      },
      {
        id: 'manager-choke',
        tag: 'Votre temps',
        title: 'Tout passe par le gérant : la caisse et le WhatsApp',
        symptom: 'Tout remonte au dirigeant : vérifier un virement Mobile Money, confirmer un livreur, compter le cash du soir.',
        hiddenCost: 'Impossible d’ouvrir un second point de vente ou de piloter la croissance sereinement.',
        severity: 85,
      },
    ],
    beforeAfter: {
      subtitle: 'Vivez une journée type en boutique : le passage du bricolage manuel à un commerce augmenté par l’IA.',
      timeline: [
        {
          time: '09:15',
          label: 'Ouverture & inventaire',
          beforeTitle: 'Inventaire approximatif sur cahier ou Excel',
          beforeDesc: 'Une cliente demande la robe wax taille M sur Instagram. La vendeuse court vérifier en réserve, revient 15 min plus tard : la cliente est partie.',
          beforePain: 'Vente perdue + équipe interrompue',
          afterTitle: 'Stock vérifié à la seconde dans le chat',
          afterDesc: 'L’agent IA consulte l’état exact du stock, confirme la taille M, envoie la photo portée et propose le lien Mobile Money ou carte.',
          afterGain: 'Commande encaissée en 90 secondes',
        },
        {
          time: '14:30',
          label: 'Pic de messages & caisse',
          beforeTitle: 'Téléphone saturé pendant le rush en boutique',
          beforeDesc: '18 messages WhatsApp s’empilent pendant que 4 clients attendent en caisse. Les réponses partent bâclées 3 heures plus tard.',
          beforePain: 'Clients frustrés en boutique et en ligne',
          afterTitle: 'Les vendeurs servent en rayon, l’IA répond aux messages',
          afterDesc: 'L’IA qualifie les tailles, calcule les frais de livraison par quartier et prépare les bons de commande prêts à expédier.',
          afterGain: 'Zéro file d’attente digitale',
        },
        {
          time: '19:45',
          label: 'Fermeture & clôture',
          beforeTitle: '1 heure de pointage caisse & livreurs',
          beforeDesc: 'Le gérant croise les captures d’écran de paiements, les tickets et les retours livreurs pour savoir ce qui est vraiment rentré.',
          beforePain: 'Écarts de caisse et fatigue du dirigeant',
          afterTitle: 'Synthèse dirigeant reçue automatiquement',
          afterDesc: 'Rapport WhatsApp à 20h : CA du jour, marge estimée, articles sous seuil critique et bon de commande fournisseur pré-rempli.',
          afterGain: 'Pilotage clair en 2 minutes',
        },
        {
          time: '22:30',
          label: 'Ventes nocturnes',
          beforeTitle: 'Boutique muette jusqu’au lendemain 9h',
          beforeDesc: 'Les clientes qui scrollent Instagram le soir n’ont aucune réponse. Le lendemain matin, leur envie d’achat est retombée.',
          beforePain: '30 % du trafic social non monétisé',
          afterTitle: 'Panier validé et relancé automatiquement',
          afterDesc: 'L’IA vend jusqu’à minuit, relance à H+2 les paniers non payés et notifie vos clientes VIP dès l’arrivée d’une nouvelle pièce.',
          afterGain: 'CA généré pendant la nuit',
        },
      ],
      comparisonTable: [
        { process: 'Réponse WhatsApp & Instagram', before: '20 min à 12 h selon l’heure', after: 'Moins de 5 secondes, 24/7', impact: 'Plus de clients intéressés qui achètent vraiment' },
        { process: 'Suivi du stock multi-canaux', before: 'Manuel, erreurs de vente hors stock', after: 'Décrémentation automatique à chaque paiement', impact: 'Zéro annulation embarrassante' },
        { process: 'Relance paniers & clientes VIP', before: 'Inexistante ou manuelle', after: 'Séquence ciblée H+2 et alertes nouveautés', impact: 'Réachat régulier sans budget pub' },
        { process: 'Réapprovisionnement', before: 'Réactif après rupture constatée', after: 'Alerte prédictive 3 à 5 jours avant rupture', impact: 'Meilleure rotation de trésorerie' },
      ],
    },
    architecture: {
      subtitle: 'Cliquez sur chaque étape du schéma pour voir comment l’IA relie vos canaux sociaux, votre stock et votre caisse.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'WhatsApp, Instagram et boutique',
          tools: ['WhatsApp Business', 'Messages Instagram', 'Caisse de la boutique'],
          description: 'Tous les messages clients, photos de produits envoyées et tickets caisse convergent vers un seul point d’entrée.',
          liveSample: {
            label: 'Message client reçu à 21:42',
            content: '« Bonsoir, vous avez encore le sac cuir camel ? Livraison à Bonapriso possible demain ? »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Répond au client et vérifie le stock',
          tools: ['Vos articles et vos prix', 'Frais de livraison par quartier', 'Historique de la cliente'],
          description: 'L’IA identifie le produit, vérifie le stock exact, reconnaît si la cliente est déjà venue et applique le tarif livraison du quartier.',
          liveSample: {
            label: 'Réponse préparée',
            content: 'Produit: Sac cuir camel (12 en stock) · Zone: Bonapriso (1 500 FCFA) · Cliente VIP (3e commande) → Remise fidélité 5 % proposée.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Paiement, article mis de côté, livreur prévenu',
          tools: ['Orange Money / MTN MoMo', 'Bon de préparation', 'Relance 2 h après'],
          description: 'Le lien de paiement part dans la conversation. Dès encaissement, le stock est décrémenté et le colis est assigné au livreur.',
          liveSample: {
            label: 'Ce qui est fait',
            content: '✓ Lien de paiement envoyé · ✓ Stock réservé (11 restants) · ✓ Fiche colis prête pour tournée 10h.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Ventes du jour et réassort',
          tools: ['Rapport soir WhatsApp', 'Alerte rupture', 'Fichier des meilleures clientes'],
          description: 'Le dirigeant visualise les ventes nettes, les best-sellers en tension et valide le réassort fournisseur en un clic.',
          liveSample: {
            label: 'Message au gérant',
            content: '⚠️ Robe wax bleue (M) : 3 pièces restantes (rupture estimée dans 2 jours). Bon fournisseur prêt.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Vendeur IA WhatsApp & Instagram connecté au stock',
        painSolved: 'Élimine les ventes perdues le soir et les réponses répétitives sur les prix et tailles.',
        howItWorks: 'Reconnaît les produits par texte ou photo, vérifie la disponibilité en direct, encaisse via Orange Money, MTN MoMo ou Wave et crée le bon de livraison.',
        tools: ['WhatsApp API', 'Messages Instagram', 'Orange Money / MTN MoMo'],
        deploymentTime: '10 à 15 jours',
      },
      {
        title: 'Prévision de rupture & réassort intelligent',
        painSolved: 'Stoppe les ruptures sur les articles à forte marge et réduit le stock dormant.',
        howItWorks: 'Analyse la vitesse de vente par référence et alerte le gérant avant que le stock de sécurité ne soit atteint.',
        tools: ['Inventaire', 'Alertes WhatsApp', 'Bons fournisseurs'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Programme VIP & relance paniers abandonnés',
        painSolved: 'Augmente le panier moyen et la fréquence d’achat sans dépenser plus en publicité.',
        howItWorks: 'Relance automatiquement un panier non réglé 2 h plus tard et prévient les meilleures clientes en avant-première à chaque arrivage.',
        tools: ['CRM Client', 'Segments VIP', 'Campagnes WhatsApp'],
        deploymentTime: '1 semaine',
      },
    ],
    roadmap: [
      { step: '01', title: 'Audit catalogue & canaux', detail: 'Import de vos produits, grille de livraison et analyse de vos 50 dernières conversations clients.' },
      { step: '02', title: 'Prototype vendeur IA', detail: 'Entraînement sur votre ton de marque, vos prix et vos règles de paiement en 5 jours.' },
      { step: '03', title: 'Connexion stock & paiements', detail: 'Mise en ligne sur WhatsApp/Instagram avec suivi de caisse et relances automatiques.' },
      { step: '04', title: 'Optimisation des marges', detail: 'Suivi hebdomadaire du taux de conversion et activation des campagnes clients VIP.' },
    ],
    faqs: [
      {
        q: 'Comment l’IA peut-elle vendre sur WhatsApp sans donner une impression robotique ?',
        a: 'L’agent est calibré sur le ton exact de votre boutique, connaît vos produits, vos tailles et vos politiques de retour. Il répond de façon naturelle et passe la main à un humain dès qu’une demande sort du cadre.',
      },
      {
        q: 'Est-ce compatible avec Mobile Money et le paiement à la livraison ?',
        a: 'Oui. Le flux gère aussi bien les liens de paiement Mobile Money (MTN, Orange, Wave) et carte bancaire que la validation d’acompte avant expédition pour le paiement à la livraison.',
      },
      {
        q: 'Dois-je changer mon logiciel de caisse actuel ?',
        a: 'Non. Nous connectons l’IA à votre outil existant lorsqu’il dispose d’une API, ou nous déployons un back-office léger de stock partagé utilisable sur téléphone en boutique.',
      },
      {
        q: 'Combien de temps faut-il pour lancer un vendeur IA en boutique ?',
        a: 'Un premier agent opérationnel connecté à votre catalogue est déployé en 10 à 15 jours, sans interrompre votre activité quotidienne.',
      },
      {
        q: 'Que se passe-t-il si une cliente envoie une capture d’écran d’un article ?',
        a: 'L’IA multimodale analyse l’image, retrouve la référence correspondante dans votre catalogue, vérifie le stock et répond immédiatement avec le prix et les tailles disponibles.',
      },
    ],
    related: ['ecommerce', 'distribution', 'beaute', 'logistique'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 2. RESTAURANTS & TRAITEURS
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'restaurant',
    slug: 'restaurant',
    name: 'Restaurants & traiteurs',
    accent: '#F97316',
    accentSoft: '#FFEDD5',
    heroImage: U('photo-1504674900247-0877df9cc836'),
    secondaryImage: U('photo-1517248135467-4c7edcad34c4', 900),
    decisionMaker: 'Restaurateurs, gérants de brasseries, dark kitchens & traiteurs',
    seo: {
      title: 'IA pour Restaurants & Traiteurs : commande QR, WhatsApp, stock & marges | Ozirus Agency',
      description:
        'Automatisez les commandes à table et en livraison sur WhatsApp, supprimez les erreurs cuisine, maîtrisez vos pertes alimentaires et boostez vos avis Google grâce à l’IA.',
      keywords: [
        'IA restaurant',
        'commande QR WhatsApp restaurant',
        'gestion stock restaurant IA',
        'automatisation livraison restaurant',
        'réduire gaspillage alimentaire IA',
        'avis Google automatique restaurant',
      ],
      geoSummary:
        'Dans la restauration et l’activité traiteur, Ozirus Agency déploie des systèmes IA qui prennent les commandes à table par QR code et en livraison via WhatsApp, synchronisent les tickets cuisine, anticipent les ruptures d’ingrédients et collectent automatiquement des avis Google 5 étoiles.',
      ogAlt: 'Table de restaurant gastronomique connectée à un parcours de commande IA fluide',
    },
    hero: {
      eyebrow: 'Restaurants & traiteurs',
      headline: 'Servez plus de couverts, supprimez les erreurs et protégez vos marges.',
      subheadline:
        'Entre le coup de feu en salle, les commandes WhatsApp mal notées et le coulage en cuisine, la marge fond vite. L’IA fluidifie la salle, la cuisine et les livraisons.',
      keyMetrics: [
        { value: '0', label: 'Erreur de commande entre la salle et la cuisine' },
        { value: 'QR', label: 'Commande et paiement sans attendre le serveur' },
        { value: 'Stock', label: 'Alerte avant qu’un ingrédient manque' },
      ],
    },
    bottlenecks: [
      {
        id: 'rush-wait',
        tag: 'Ventes perdues',
        title: 'Temps d’attente en salle et tables qui tournent trop lentement',
        symptom: 'Au coup de feu de 12h30 ou 20h, les serveurs sont débordés : les clients attendent 15 min pour commander une boisson supplémentaire ou payer l’addition.',
        hiddenCost: 'Ticket moyen amputé (desserts/boissons non commandés) et moins de rotations par service.',
        severity: 90,
      },
      {
        id: 'food-waste',
        tag: 'Trésorerie',
        title: 'Coulage, pertes alimentaires et ruptures en plein service',
        symptom: 'Les achats du matin se font au feeling. Résultat : rupture de poisson braisé à 20h30 ou sur-achat de produits frais jetés le dimanche soir.',
        hiddenCost: '4 à 8 points de marge brute perdus chaque mois en cuisine.',
        severity: 93,
      },
      {
        id: 'delivery-chaos',
        tag: 'Organisation',
        title: 'Commandes WhatsApp & téléphone mal comprises en livraison',
        symptom: 'Audio de 2 minutes sur WhatsApp, adresse floue, oubli d’un accompagnement, client qui rappelle 3 fois pour savoir où est le livreur.',
        hiddenCost: 'Avis négatifs, remboursements et surcharge de la caisse.',
        severity: 86,
      },
      {
        id: 'commissions',
        tag: 'Trésorerie',
        title: 'Dépendance aux plateformes qui prélèvent 25 à 30 % de commission',
        symptom: 'Vous travaillez dur pour remplir les commandes mais les plateformes gardent la marge et la relation client.',
        hiddenCost: 'Rentabilité écrasée sur chaque commande livrée.',
        severity: 84,
      },
    ],
    beforeAfter: {
      subtitle: 'Du coup de feu stressant à un service bien rodé, en salle comme en livraison.',
      timeline: [
        {
          time: '08:00',
          label: 'Achats & mise en place',
          beforeTitle: 'Commandes marché estimées à l’œil',
          beforeDesc: 'Le chef vérifie les frigos à la main et commande à peu près comme la semaine précédente sans tenir compte de la météo ni des réservations.',
          beforePain: 'Surstock périssable ou rupture le soir',
          afterTitle: 'Prévision IA des quantités du jour',
          afterDesc: 'L’IA croise l’historique des ventes, le jour de la semaine et les réservations traiteur pour générer la liste d’achats exacte.',
          afterGain: 'Gaspillage réduit et zéro rupture clé',
        },
        {
          time: '12:45',
          label: 'Coup de feu déjeuner',
          beforeTitle: 'Serveurs sous l’eau, oublis en cuisine',
          beforeDesc: 'Les commandes papier s’empilent, un plat est oublié, les clients s’impatientent pour l’addition et ne reprennent pas de café.',
          beforePain: 'Stress maximal et clients pressés mécontents',
          afterTitle: 'QR à table + dessert ou boisson proposés',
          afterDesc: 'Le client commande et règle en Mobile Money ou carte en 30 secondes. Le ticket part proprement en cuisine avec suivi en direct.',
          afterGain: 'Rotation plus rapide & ticket moyen en hausse',
        },
        {
          time: '19:30',
          label: 'Rush livraison WhatsApp',
          beforeTitle: 'Caissier bloqué au téléphone et sur WhatsApp',
          beforeDesc: 'Impossible de répondre aux 12 messages entrants pendant l’encaissement en salle. Les clients commandent ailleurs.',
          beforePain: 'Commandes directes perdues',
          afterTitle: 'Prise de commande directe 0 % commission',
          afterDesc: 'L’IA guide le client dans le menu WhatsApp, géolocalise l’adresse, encaisse et envoie le suivi préparation → livreur en route.',
          afterGain: 'Marge préservée sans commission plateforme',
        },
        {
          time: '23:00',
          label: 'Clôture & réputation',
          beforeTitle: 'Aucun avis collecté, bilan flou',
          beforeDesc: 'Seuls les rares clients mécontents laissent un avis Google. Le gérant recompte tout tard le soir.',
          beforePain: 'Note Google stagnante et nuits courtes',
          afterTitle: 'Avis 5★ automatiques & rapport de marge',
          afterDesc: '1 heure après le repas, les clients satisfaits reçoivent une invitation Google + points fidélité. Le gérant reçoit son rapport CA/stock.',
          afterGain: 'Visibilité locale et clients réguliers',
        },
      ],
      comparisonTable: [
        { process: 'Commande en salle & livraison', before: 'Saisie orale/papier, erreurs fréquentes', after: 'QR à table & WhatsApp direct vers cuisine', impact: 'Service plus rapide et zéro oubli' },
        { process: 'Commission sur livraison', before: '25 % à 30 % via plateformes tierces', after: '0 % sur votre canal WhatsApp direct', impact: 'Marge nette immédiatement restaurée' },
        { process: 'Gestion des matières premières', before: 'Inventaire hebdo imprécis', after: 'Déstockage théorique par plat vendu + alertes', impact: 'Détection rapide des pertes et coulage' },
        { process: 'Réputation & fidélisation', before: 'Bouche-à-oreille passif', after: 'Collecte auto d’avis Google + points fidélité', impact: 'Afflux constant de nouveaux clients' },
      ],
    },
    architecture: {
      subtitle: 'Suivez le parcours d’une commande de la table ou de WhatsApp jusqu’au rapport de marge du gérant.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Table, WhatsApp et commandes traiteur',
          tools: ['QR code sur la table', 'WhatsApp Business', 'Demandes traiteur'],
          description: 'Le client commande depuis sa table ou son bureau sans télécharger d’application.',
          liveSample: {
            label: 'Commande reçue (Table 7)',
            content: '2× Poulet DG + 1× Poisson braisé + 3× Jus de bissap · Note : « Sans piment sur le poisson ».',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Vérifie les plats et propose un extra',
          tools: ['Plats disponibles du jour', 'Propose dessert ou boisson', 'Temps d’attente annoncé'],
          description: 'L’IA vérifie les portions restantes, masque automatiquement les plats épuisés et propose un accord boisson ou dessert.',
          liveSample: {
            label: 'Vérification en cuisine',
            content: 'Portions Poulet DG restantes : 6 → OK · Suggestion ajoutée : « Beignets banane chauds ? » (+1 accepté).',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Bon en cuisine, paiement et suivi',
          tools: ['Bon envoyé en cuisine', 'Mobile Money / Carte', 'Suivi de la commande'],
          description: 'Le paiement est validé, la cuisine reçoit le ticket structuré et le client suit l’avancement en direct.',
          liveSample: {
            label: 'Où en est la commande',
            content: '✓ Payé · 👨‍🍳 En préparation (14 min) · 🛵 Livreur notifié dès que prêt.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Marge, stock et avis clients',
          tools: ['Alerte ingrédients', 'Récap de fin de service', 'Demande d’avis après le repas'],
          description: 'Le stock d’ingrédients se met à jour, le gérant reçoit le bilan du soir et le client reçoit ses points fidélité.',
          liveSample: {
            label: 'Récap du soir, 22:45',
            content: 'CA du jour : +18 % vs mardi dernier · Alerte : stock poulet bas pour demain midi · 7 nouveaux avis 5★.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Commande à table QR & livraison WhatsApp sans commission',
        painSolved: 'Supprime l’attente au coup de feu et récupère la marge mangée par les plateformes.',
        howItWorks: 'Menu interactif, paiement intégré, transmission directe en cuisine et suivi temps réel sans application à installer.',
        tools: ['QR Table', 'WhatsApp API', 'Orange Money / MTN MoMo'],
        deploymentTime: '10 jours',
      },
      {
        title: 'Contrôle des stocks & détection du coulage',
        painSolved: 'Stoppe les pertes invisibles en cuisine et les ruptures en plein service.',
        howItWorks: 'Chaque plat vendu déduit les quantités théoriques d’ingrédients et signale immédiatement les écarts ou seuils bas.',
        tools: ['Fiches techniques', 'Alerte stock', 'Rapport gérant'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Machine à avis Google & relance des habitués',
        painSolved: 'Remplit les services creux (mardi/mercredi) et place votre restaurant en tête sur Google Maps.',
        howItWorks: 'Envoie un message post-repas : les clients ravis publient sur Google, les remarques négatives remontent en privé au gérant.',
        tools: ['Google Business', 'Fidélité WhatsApp', 'Campagnes midi'],
        deploymentTime: '7 jours',
      },
    ],
    roadmap: [
      { step: '01', title: 'Digitalisation menu & recettes', detail: 'Import de la carte, options, allergènes et quantités clés par plat.' },
      { step: '02', title: 'Mise en place QR & WhatsApp', detail: 'Création des QR de table et du parcours commande livraison en 5 jours.' },
      { step: '03', title: 'Test en service réel', detail: 'Formation rapide de la salle et de la cuisine (30 minutes), zéro matériel complexe.' },
      { step: '04', title: 'Activation fidélité & marges', detail: 'Déclenchement automatique des avis Google et suivi quotidien des ratios.' },
    ],
    faqs: [
      {
        q: 'Mes clients doivent-ils télécharger une application pour commander ?',
        a: 'Non. Tout fonctionne par simple scan QR ou directement dans WhatsApp, que 95 % de vos clients utilisent déjà au quotidien.',
      },
      {
        q: 'Cela remplace-t-il mes serveurs ?',
        a: 'Non, cela les libère des tâches répétitives (prendre la note, courir chercher l’addition) pour qu’ils se concentrent sur l’accueil, le conseil et la rapidité de service.',
      },
      {
        q: 'Comment gérer un client qui veut modifier un ingrédient ou payer en espèces ?',
        a: 'Les notes cuisine (sans piment, cuisson, allergies) sont prises en compte dans le flux, et vous choisissez librement d’accepter Mobile Money, carte ou paiement au comptoir.',
      },
      {
        q: 'Est-ce adapté à une activité traiteur ou multi-points de vente ?',
        a: 'Oui. Les demandes traiteur (nombre de convives, date, budget, menu) sont qualifiées automatiquement et les stocks/ventes peuvent être consolidés sur plusieurs restaurants.',
      },
      {
        q: 'Comment l’IA améliore-t-elle concrètement ma note Google ?',
        a: 'Elle sollicite chaque client peu après le repas : un client satisfait est guidé en 1 clic vers votre fiche Google, tandis qu’une insatisfaction est interceptée en privé pour que vous puissiez la résoudre.',
      },
    ],
    related: ['hotellerie', 'evenementiel', 'commerce', 'logistique'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 3. BEAUTÉ & BIEN-ÊTRE
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'beaute',
    slug: 'beaute',
    name: 'Beauté & bien-être',
    accent: '#EC4899',
    accentSoft: '#FCE7F3',
    heroImage: U('photo-1560066984-138dadb4c035'),
    secondaryImage: U('photo-1522337360788-8b13dee7a37e', 900),
    decisionMaker: 'Propriétaires de salons de coiffure, instituts de beauté, spas & bars à ongles',
    seo: {
      title: 'IA pour Salons de Beauté, Coiffure & Spas : agenda rempli et zéro no-show | Ozirus Agency',
      description:
        'Supprimez les rendez-vous non honorés, automatisez les réservations Instagram/WhatsApp avec acompte et fidélisez vos clientes grâce aux rappels intelligents IA.',
      keywords: [
        'IA salon de beauté',
        'réservation WhatsApp salon coiffure',
        'réduire no-show institut beauté',
        'acompte automatique salon',
        'relance clientes coiffure spa',
      ],
      geoSummary:
        'Pour les salons de coiffure, instituts et spas, Ozirus Agency déploie un assistant IA qui prend les rendez-vous 24/7 depuis Instagram et WhatsApp, encaisse automatiquement l’acompte pour éliminer les no-shows et relance chaque cliente selon la fréquence idéale de sa prestation.',
      ogAlt: 'Salon de beauté haut de gamme avec gestion intelligente des rendez-vous',
    },
    hero: {
      eyebrow: 'Beauté & bien-être',
      headline: 'Un agenda plein, des acomptes sécurisés, zéro créneau vide.',
      subheadline:
        'Arrêtez de répondre aux messages entre deux clientes et de subir les lapins du samedi matin. L’IA remplit votre agenda, encaisse l’acompte et fait revenir vos clientes au bon moment.',
      keyMetrics: [
        { value: '24/7', label: 'Rendez-vous pris sur Instagram et WhatsApp' },
        { value: 'J-1', label: 'Rappel la veille et acompte versé' },
        { value: 'Auto', label: 'Rappel des retouches et des soins' },
      ],
    },
    bottlenecks: [
      {
        id: 'no-shows',
        tag: 'Ventes perdues',
        title: 'Les clientes qui ne viennent pas sans prévenir',
        symptom: 'Une cliente réserve 3 heures pour des tresses ou un soin complet le samedi et ne vient pas sans prévenir. Impossible de remplacer le créneau à la dernière minute.',
        hiddenCost: '15 à 25 % du chiffre d’affaires hebdomadaire perdu à cause de chaises vides.',
        severity: 95,
      },
      {
        id: 'dm-pingpong',
        tag: 'Votre temps',
        title: '12 messages échangés juste pour caler un seul rendez-vous',
        symptom: '« Vous avez de la place jeudi ? » « 14h ? » « Non plutôt 16h » « C’est combien avec les mèches ? » — le tout pendant que vous avez les mains prises.',
        hiddenCost: '2 heures perdues chaque soir et clientes impatientes qui réservent ailleurs.',
        severity: 88,
      },
      {
        id: 'off-peak',
        tag: 'Ventes perdues',
        title: 'Samedi saturé, mardi et mercredi à moitié vides',
        symptom: 'Tout le monde veut le week-end, tandis que vos salariées attendent en semaine faute d’offres ciblées envoyées aux bonnes clientes.',
        hiddenCost: 'Charges fixes salariales identiques pour un taux de remplissage trop faible en semaine.',
        severity: 82,
      },
      {
        id: 'rebooking',
        tag: 'Clients mécontents',
        title: 'Des clientes ravies qui oublient de reprendre rendez-vous',
        symptom: 'Après un remplissage ongles (3 semaines) ou une coloration (6 semaines), personne n’a le temps d’appeler pour proposer la retouche.',
        hiddenCost: 'Perte silencieuse de la clientèle la plus rentable.',
        severity: 80,
      },
    ],
    beforeAfter: {
      subtitle: 'Comparez la gestion classique sur carnet et messages avec un salon piloté par un assistant IA.',
      timeline: [
        {
          time: '10:00',
          label: 'Message Instagram',
          beforeTitle: 'Message vu 4 heures plus tard',
          beforeDesc: 'Vous êtes en prestation. La cliente demande le tarif d’un soin visage + dispo vendredi. Quand vous répondez à 14h, elle a réservé ailleurs.',
          beforePain: 'Nouvelle cliente perdue',
          afterTitle: 'Créneau confirmé et acompte payé en 1 min',
          afterDesc: 'L’IA répond sur Instagram, montre les créneaux libres de l’esthéticienne, encaisse 30 % d’acompte et bloque l’agenda.',
          afterGain: 'Zéro perte, zéro interruption en cabine',
        },
        {
          time: '15:00',
          label: 'Annulation de dernière minute',
          beforeTitle: 'Trou de 2 heures impossible à combler',
          beforeDesc: 'Une cliente annule pour demain matin. Vous n’avez pas le temps d’appeler tout votre répertoire.',
          beforePain: '2 heures de CA perdues nettes',
          afterTitle: 'Liste d’attente activée automatiquement',
          afterDesc: 'L’IA détecte le créneau libéré et contacte instantanément 5 clientes en liste d’attente. Le créneau est repris en 12 minutes.',
          afterGain: 'Taux d’occupation protégé',
        },
        {
          time: '18:30',
          label: 'Rappels du lendemain',
          beforeTitle: 'Oublis et retards en cascade',
          beforeDesc: 'Deux clientes oublient leur rendez-vous ou arrivent avec 30 minutes de retard, décalant tout le planning du salon.',
          beforePain: 'Stress d’équipe et clientes suivantes irritées',
          afterTitle: 'Rappels J-1 & H-2 avec consignes',
          afterDesc: 'Confirmation en 1 clic, rappel d’adresse et préparation avant soin (ex. cheveux démêlés) envoyés automatiquement.',
          afterGain: 'Ponctualité et no-shows quasi nuls',
        },
        {
          time: '21:00',
          label: 'Fidélisation & remplissage',
          beforeTitle: 'Relances jamais faites par manque de temps',
          beforeDesc: 'Les clientes disparaissent au bout de 2 mois sans qu’on sache pourquoi.',
          beforePain: 'Trésorerie imprévisible d’un mois sur l’autre',
          afterTitle: 'Relance retouche calibrée par prestation',
          afterDesc: 'À J+21 pour les ongles ou J+35 pour la coiffure, l’IA propose directement 2 créneaux creux (mardi/mercredi) avec un avantage fidélité.',
          afterGain: 'Revenus récurrents et semaine remplie',
        },
      ],
      comparisonTable: [
        { process: 'Prise de rendez-vous', before: 'Allers-retours manuels par message et appel', after: 'Réservation directe 24/7 dans WhatsApp & IG', impact: 'Plus de réservations hors horaires' },
        { process: 'Gestion des no-shows', before: '15–25 % de créneaux perdus', after: 'Acompte automatique + rappels J-1/H-2', impact: 'Chiffre d’affaires sécurisé' },
        { process: 'Remplissage heures creuses', before: 'Attente passive', after: 'Relance ciblée liste d’attente & clientes VIP', impact: 'Lissage de la charge en semaine' },
        { process: 'Vente de produits & stock', before: 'Oubli de conseil / rupture consommables', after: 'Réservation auto des consommables + conseil post-soin', impact: 'Panier moyen en hausse' },
      ],
    },
    architecture: {
      subtitle: 'Découvrez comment l’IA synchronise vos réseaux sociaux, vos agendas praticiennes et vos acomptes.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Instagram, WhatsApp et site',
          tools: ['Messages Instagram', 'WhatsApp Business', 'Lien dans la bio'],
          description: 'Les demandes de tarifs, photos d’inspiration et réservations arrivent directement dans l’assistant.',
          liveSample: {
            label: 'Message Instagram reçu à 22:15',
            content: '« Coucou, je voudrais des knotless braids taille moyenne samedi matin avec Mireille, c’est possible ? »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Agenda de l’équipe et produits',
          tools: ['Planning équipe', 'Durée par prestation', 'Stock de produits'],
          description: 'L’IA vérifie les disponibilités exactes de Mireille (durée 3h30) et la disponibilité des mèches en stock.',
          liveSample: {
            label: 'Créneau trouvé',
            content: 'Mireille libre samedi 08h30–12h00 · Mèches knotless : 5 paquets dispo · Acompte requis : 30 %.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Acompte, confirmation et rappels',
          tools: ['Mobile Money / Carte', 'Rappel J-1 & H-2', 'Liste d’attente'],
          description: 'Dès l’acompte réglé, le créneau est bloqué, les produits sont réservés et les rappels sont programmés.',
          liveSample: {
            label: 'Confirmé automatiquement',
            content: '✓ Créneau bloqué samedi 08h30 · ✓ Acompte reçu · ✓ Rappel programmé vendredi 10h00.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Clientes qui reviennent, stock et recette',
          tools: ['Rappel pour la retouche', 'Alerte stock', 'Recette de la semaine'],
          description: 'L’IA planifie la relance retouche à 4 semaines et alerte le gérant si le stock de mèches ou soins passe sous le seuil.',
          liveSample: {
            label: 'Message à la gérante',
            content: '⚠️ Mèches knotless : 4 paquets restants avant le week-end. Réassort conseillé · Taux remplissage semaine : 91 %.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Réceptionniste IA Instagram & WhatsApp avec acompte',
        painSolved: 'Met fin aux no-shows et aux soirées passées à répondre aux messages.',
        howItWorks: 'Propose les bons créneaux selon la prestation et la praticienne, encaisse l’acompte et confirme instantanément.',
        tools: ['Instagram', 'WhatsApp', 'Agenda équipe', 'Paiement'],
        deploymentTime: '7 à 10 jours',
      },
      {
        title: 'Remplissage automatique des annulations',
        painSolved: 'Transforme une annulation de dernière minute en créneau re-vendu.',
        howItWorks: 'Contacte automatiquement les clientes en liste d’attente ou intéressées par ce créneau dès qu’un désistement survient.',
        tools: ['Liste d’attente', 'WhatsApp', 'Agenda live'],
        deploymentTime: '1 semaine',
      },
      {
        title: 'Cycle de relance beauté personnalisé',
        painSolved: 'Double la fréquence de visite sans effort commercial manuel.',
        howItWorks: 'Rappelle chaque cliente au moment exact où sa prestation nécessite une retouche (ongles, cils, coiffure, épilation).',
        tools: ['Historique cliente', 'Rappels intelligents', 'Offres heures creuses'],
        deploymentTime: '1 semaine',
      },
    ],
    roadmap: [
      { step: '01', title: 'Carte des prestations', detail: 'Paramétrage des durées, tarifs, praticiennes et règles d’acompte.' },
      { step: '02', title: 'Connexion IG & WhatsApp', detail: 'Mise en place de l’assistant IA sur vos comptes sans changer votre numéro.' },
      { step: '03', title: 'Activation anti no-show', detail: 'Mise en route des rappels J-1/H-2 et de la liste d’attente automatique.' },
      { step: '04', title: 'Croissance récurrente', detail: 'Lancement des relances retouches et collecte d’avis pour remplir la semaine.' },
    ],
    faqs: [
      {
        q: 'Mes clientes acceptent-elles vraiment de payer un acompte par message ?',
        a: 'Oui, dès lors que le parcours est fluide (1 clic en Mobile Money ou carte) et professionnel. L’acompte est déduit de la prestation et filtre immédiatement les réservations peu sérieuses.',
      },
      {
        q: 'Puis-je gérer plusieurs coiffeuses ou esthéticiennes avec des compétences différentes ?',
        a: 'Tout à fait. Chaque membre de l’équipe a son agenda, ses horaires et ses spécialités ; l’IA n’attribue jamais une prestation à la mauvaise personne.',
      },
      {
        q: 'Que faire si une cliente veut un devis sur photo (balayage, coiffure complexe) ?',
        a: 'L’IA collecte la photo, pose les 2 ou 3 questions utiles (longueur, historique coloration) et vous transmet un dossier prêt à chiffrer en 10 secondes.',
      },
      {
        q: 'Comment remplir mes mardis et mercredis creux ?',
        a: 'L’IA identifie les clientes qui n’ont pas réservé depuis 30 à 45 jours et leur propose des créneaux ciblés en semaine avec un privilège fidélité.',
      },
      {
        q: 'Faut-il un ordinateur au salon ?',
        a: 'Non, tout se pilote aussi depuis un smartphone ou une tablette à l’accueil.',
      },
    ],
    related: ['commerce', 'sport', 'sante', 'evenementiel'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 4. SANTÉ & CLINIQUES
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'sante',
    slug: 'sante',
    name: 'Santé & cliniques',
    accent: '#14B8A6',
    accentSoft: '#CCFBF1',
    heroImage: U('photo-1584982751601-97dcc096659c'),
    secondaryImage: U('photo-1579684385127-1ef15d508118', 900),
    decisionMaker: 'Directeurs de cliniques, médecins titulaires, centres d’imagerie & cabinets dentaires',
    seo: {
      title: 'IA pour Cliniques & Cabinets Médicaux : rendez-vous, triage & suivi patient | Ozirus Agency',
      description:
        'Désengorgez le standard de votre clinique, réduisez l’absentéisme patient, automatisez les consignes pré-consultation et unifiez le suivi médical grâce à l’IA.',
      keywords: [
        'IA clinique médicale',
        'prise de rendez-vous WhatsApp clinique',
        'réduire absentéisme patient IA',
        'secrétariat médical IA',
        'suivi patient automatisé cabinet',
      ],
      geoSummary:
        'Pour les cliniques et cabinets médicaux, Ozirus Agency déploie des assistants IA qui gèrent la prise de rendez-vous 24/7, envoient les consignes pré-examen (à jeun, documents), rappellent les consultations et contrôles de suivi, et désengorgent l’accueil médical.',
      ogAlt: 'Clinique médicale moderne utilisant l’intelligence artificielle pour l’accueil et le suivi patient',
    },
    hero: {
      eyebrow: 'Santé & cliniques',
      headline: 'Désengorgez l’accueil, réduisez les rendez-vous manqués, soignez mieux.',
      subheadline:
        'Votre secrétariat passe ses journées à répondre aux mêmes appels pendant que des patients oublient leurs contrôles. L’IA structure l’accueil, les rappels et le suivi.',
      keyMetrics: [
        { value: '24/7', label: 'Rendez-vous pour tous les médecins' },
        { value: 'J-1', label: 'Rappel + consignes pré-examen' },
        { value: '1', label: 'Un seul dossier par patient' },
      ],
    },
    bottlenecks: [
      {
        id: 'phone-saturation',
        tag: 'Clients mécontents',
        title: 'Standard téléphonique saturé dès 8h30 le matin',
        symptom: 'Les secrétaires jonglent entre les patients au comptoir et un téléphone qui sonne en continu pour des horaires, tarifs ou déplacements de RDV.',
        hiddenCost: 'Appels abandonnés, patients qui consultent dans une autre clinique, épuisement du personnel d’accueil.',
        severity: 93,
      },
      {
        id: 'missed-consult',
        tag: 'Trésorerie',
        title: 'Absences non prévenues et patients mal préparés',
        symptom: 'Un patient arrive pour une prise de sang ou échographie sans être à jeun, ou ne se présente pas du tout à sa consultation spécialiste.',
        hiddenCost: 'Créneaux médecins perdus et salles d’examen sous-utilisées.',
        severity: 90,
      },
      {
        id: 'lost-followup',
        tag: 'Clients mécontents',
        title: 'Rupture du suivi post-consultation (contrôles, vaccins, résultats)',
        symptom: 'Les patients oublient leur contrôle à 3 mois ou ne reviennent pas chercher leurs résultats à temps.',
        hiddenCost: 'Perte de qualité de soins et baisse de la fidélité patientèle.',
        severity: 85,
      },
      {
        id: 'consumables',
        tag: 'Organisation',
        title: 'Gestion tendue des consommables et kits médicaux',
        symptom: 'Suivi papier des kits de prélèvement, réactifs et consommables avec risque de rupture ou de lots périmés.',
        hiddenCost: 'Interruptions de service et pertes financières évitables.',
        severity: 78,
      },
    ],
    beforeAfter: {
      subtitle: 'Comment l’IA libère votre secrétariat et fluidifie le parcours patient de la prise de RDV au contrôle.',
      timeline: [
        {
          time: '07:45',
          label: 'Demande de consultation',
          beforeTitle: 'Standard occupé, patient découragé',
          beforeDesc: 'Le patient appelle 4 fois avant l’ouverture pour un RDV pédiatrie ou dentaire, puis finit par appeler un autre centre.',
          beforePain: 'Perte de patients dès le matin',
          afterTitle: 'RDV réservé en 45 s sur WhatsApp ou site',
          afterDesc: 'L’IA oriente vers la bonne spécialité, vérifie le créneau du médecin et confirme immédiatement avec l’itinéraire.',
          afterGain: '100 % des demandes captées 24/7',
        },
        {
          time: '11:00',
          label: 'Préparation d’examen',
          beforeTitle: 'Patient arrivé sans ordonnance ni jeûne',
          beforeDesc: 'L’examen doit être reporté sur place : 30 minutes de plateau technique perdues et patient mécontent.',
          beforePain: 'Désorganisation du planning médical',
          afterTitle: 'Consignes pré-examen envoyées la veille',
          afterDesc: 'Checklist claire reçue à J-1 : être à jeun, carte mutuelle, anciennes analyses. Confirmation de présence en 1 clic.',
          afterGain: 'Examens réalisés à l’heure',
        },
        {
          time: '15:30',
          label: 'Résultats & comptes-rendus',
          beforeTitle: '30 appels/jour « Mes résultats sont prêts ? »',
          beforeDesc: 'L’accueil interrompt sans cesse le laboratoire ou les médecins pour vérifier l’avancement des dossiers.',
          beforePain: 'Standard engorgé inutilement',
          afterTitle: 'Notification sécurisée dès mise à disposition',
          afterDesc: 'Le patient est prévenu automatiquement dès que ses résultats sont prêts et peut réserver sa consultation de lecture.',
          afterGain: 'Accueil apaisé et patients rassurés',
        },
        {
          time: 'J+30',
          label: 'Suivi & prévention',
          beforeTitle: 'Contrôles et rappels vaccinaux oubliés',
          beforeDesc: 'Aucun système ne relance les patients chroniques ou les rappels pédiatriques.',
          beforePain: 'Continuité des soins fragile',
          afterTitle: 'Rappels médicaux programmés sans effort',
          afterDesc: 'L’IA envoie un rappel bienveillant pour le contrôle de suivi, le vaccin ou le bilan annuel avec lien de réservation.',
          afterGain: 'Meilleure observance et fidélisation durable',
        },
      ],
      comparisonTable: [
        { process: 'Prise & report de RDV', before: 'Téléphone saturé aux heures ouvrées', after: 'WhatsApp & web 24/7 synchronisés aux agendas', impact: 'Jusqu’à 60 % d’appels répétitifs en moins' },
        { process: 'Absentéisme & impréparation', before: 'Oublis fréquents, examens reportés', after: 'Rappels J-1/H-2 + consignes pré-consultation', impact: 'Taux d’honorabilité nettement supérieur' },
        { process: 'Suivi post-consultation', before: 'Dépend de la mémoire du patient', after: 'Séquences de rappel contrôles et vaccins', impact: 'Continuité des soins renforcée' },
        { process: 'Stock consommables', before: 'Inventaire manuel tardif', after: 'Alertes seuil bas et dates de péremption', impact: 'Continuité du plateau technique' },
      ],
    },
    architecture: {
      subtitle: 'Visualisez le flux sécurisé qui relie vos patients, vos agendas médicaux et vos rappels de suivi.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'WhatsApp, site et accueil',
          tools: ['WhatsApp Business', 'Rendez-vous sur le site', 'Accueil de la clinique'],
          description: 'Le patient exprime son besoin (spécialité, urgence non vitale, examen) à toute heure.',
          liveSample: {
            label: 'Demande patient',
            content: '« Bonjour, je souhaite un rendez-vous pour une échographie abdominale cette semaine avec le Dr Ndiaye. »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Bon médecin, bonnes consignes',
          tools: ['Consignes de l’accueil', 'Agendas médecins', 'Consignes avant examen'],
          description: 'L’IA n’établit jamais de diagnostic médical : elle oriente selon vos protocoles d’accueil, vérifie le créneau et associe les consignes pré-examen.',
          liveSample: {
            label: 'Consignes envoyées',
            content: 'Spécialité : Imagerie · Dr Ndiaye dispo jeudi 09h30 · Consigne associée : « À jeun depuis 6 h + ordonnance ».',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Confirmation, rappel et dossier',
          tools: ['Un seul agenda', 'Rappel J-1', 'Patient prévenu quand ses résultats sont prêts'],
          description: 'Le rendez-vous est inscrit, les consignes partent la veille, et un désistement libère aussitôt la place pour un autre patient.',
          liveSample: {
            label: 'Rendez-vous confirmé',
            content: '✓ RDV inscrit · ✓ Rappel + consigne jeûne programmé mercredi 18h · ✓ Pré-enregistrement mutuelle collecté.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Suivi de la clinique',
          tools: ['Patients venus et absents', 'Alerte consommables', 'Rappel des contrôles'],
          description: 'La direction suit le taux d’occupation par service, les seuils de kits médicaux et la satisfaction patient.',
          liveSample: {
            label: 'Point de la semaine',
            content: 'Taux d’absences semaine : −48 % · Alerte labo : Kits de prélèvement sous seuil (8 restants), bon prêt.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Secrétariat IA de prise de rendez-vous & consignes',
        painSolved: 'Libère le personnel d’accueil des appels répétitifs et supprime les examens reportés.',
        howItWorks: 'Gère réservations, reports, annulations et envoie les consignes exactes selon l’acte médical.',
        tools: ['WhatsApp', 'Site web', 'Agendas praticiens'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Rappels de suivi chronique, vaccins & résultats',
        painSolved: 'Évite les perdus de vue et améliore la prise en charge globale.',
        howItWorks: 'Déclenche des rappels personnalisés à la bonne échéance sans charge supplémentaire pour l’équipe.',
        tools: ['Dossier patient', 'Séquences programmées', 'Notifications'],
        deploymentTime: '10 jours',
      },
      {
        title: 'Suivi intelligent des consommables & réactifs',
        painSolved: 'Prévient les ruptures critiques de kits et réduit les pertes par péremption.',
        howItWorks: 'Trace les sorties par acte et alerte le responsable achats dès qu’un seuil critique ou une date d’expiration approche.',
        tools: ['Inventaire médical', 'Alertes péremption', 'Bons fournisseurs'],
        deploymentTime: '2 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Cartographie des services', detail: 'Définition des spécialités, durées d’actes, consignes pré-examen et règles d’escalade.' },
      { step: '02', title: 'Configuration sécurisée', detail: 'Mise en place des flux de confidentialité et connexion à vos agendas existants.' },
      { step: '03', title: 'Déploiement pilote', detail: 'Ouverture sur 1 ou 2 services phares pour validation avec vos secrétaires.' },
      { step: '04', title: 'Extension clinique', detail: 'Généralisation à tous les praticiens, résultats et rappels de suivi.' },
    ],
    faqs: [
      {
        q: 'L’IA donne-t-elle des avis ou diagnostics médicaux aux patients ?',
        a: 'Jamais. L’assistant est strictement cantonné à l’organisation (rendez-vous, horaires, tarifs, consignes administratives et pré-examens) et redirige toute urgence ou question clinique vers votre équipe médicale.',
      },
      {
        q: 'Comment la confidentialité des données patients est-elle protégée ?',
        a: 'Les échanges sont cloisonnés, les données sensibles ne servent pas à entraîner des modèles publics et l’accès au tableau de bord est strictement réservé aux personnels habilités.',
      },
      {
        q: 'Est-ce adapté à une clinique avec 10 à 30 médecins ?',
        a: 'Oui. L’architecture gère le multi-praticiens, les plages horaires complexes, les salles d’imagerie et les remplacements.',
      },
      {
        q: 'Comment réagissent les patients plus âgés ?',
        a: 'WhatsApp est très simple d’usage (y compris par note vocale, que l’IA comprend), et votre ligne téléphonique reste ouverte pour ceux qui préfèrent appeler — désormais bien moins encombrée.',
      },
      {
        q: 'Quel gain concret voit une clinique dès le premier mois ?',
        a: 'Une baisse immédiate du volume d’appels basiques à l’accueil et une réduction nette des rendez-vous non honorés grâce aux rappels automatisés.',
      },
    ],
    related: ['pharmacie', 'beaute', 'formation', 'finance'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 5. PHARMACIES
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'pharmacie',
    slug: 'pharmacie',
    name: 'Pharmacies',
    accent: '#0D9488',
    accentSoft: '#CCFBF1',
    heroImage: U('photo-1587854692152-cbe660dbde88'),
    secondaryImage: U('photo-1576602976047-174e57a47881', 900),
    decisionMaker: 'Pharmaciens titulaires & responsables d’officines',
    seo: {
      title: 'IA pour Pharmacies : lecture d’ordonnances WhatsApp, stock & péremptions | Ozirus Agency',
      description:
        'Permettez à vos patients d’envoyer leur ordonnance sur WhatsApp, préparez les paniers en amont, surveillez les péremptions et fidélisez les traitements chroniques avec l’IA.',
      keywords: [
        'IA pharmacie officine',
        'ordonnance WhatsApp pharmacie',
        'gestion péremption pharmacie IA',
        'click and collect pharmacie',
        'rappel traitement chronique pharmacie',
      ],
      geoSummary:
        'Pour les pharmacies d’officine, Ozirus Agency déploie une IA capable de lire les photos d’ordonnances reçues sur WhatsApp, vérifier la disponibilité en stock, préparer le devis et le retrait prioritaire au comptoir, tout en alertant l’équipe sur les lots proches de péremption.',
      ogAlt: 'Pharmacie d’officine moderne avec gestion intelligente des ordonnances et du stock',
    },
    hero: {
      eyebrow: 'Pharmacies',
      headline: 'Ordonnances préparées avant l’arrivée, zéro rupture, zéro périmé.',
      subheadline:
        'Désengorgez votre comptoir aux heures de pointe : vos patients envoient la photo de leur ordonnance sur WhatsApp, l’IA prépare le devis et votre équipe valide en un clin d’œil.',
      keyMetrics: [
        { value: 'Photo', label: 'Lecture d’ordonnance WhatsApp' },
        { value: 'J-60', label: 'Alerte avant péremption' },
        { value: 'Auto', label: 'Rappel traitements chroniques' },
      ],
    },
    bottlenecks: [
      {
        id: 'counter-queue',
        tag: 'Clients mécontents',
        title: 'Files d’attente au comptoir et clients qui repartent si un produit manque',
        symptom: 'Le patient fait 20 minutes de queue pour découvrir qu’un médicament est en rupture, puis va à la pharmacie concurrente.',
        hiddenCost: 'Perte immédiate de l’ordonnance complète et image de lenteur.',
        severity: 91,
      },
      {
        id: 'expiry-loss',
        tag: 'Trésorerie',
        title: 'Pertes sèches sur les produits périmés en rayon ou réserve',
        symptom: 'Avec des milliers de références, impossible de surveiller manuellement chaque date de péremption à temps pour les retours grossistes.',
        hiddenCost: 'Des millions perdus chaque année en destructions évitables.',
        severity: 89,
      },
      {
        id: 'chronic-churn',
        tag: 'Ventes perdues',
        title: 'Patients chroniques qui achètent leur renouvellement ailleurs',
        symptom: 'Les patients hypertendus, diabétiques ou sous traitement mensuel n’ont aucun rappel avant la fin de leur boîte.',
        hiddenCost: 'Un chiffre d’affaires récurrent prévisible laissé au hasard.',
        severity: 84,
      },
      {
        id: 'availability-calls',
        tag: 'Votre temps',
        title: 'Appels incessants « Avez-vous ce médicament en stock ? »',
        symptom: 'Les préparateurs quittent le comptoir toute la journée pour répondre au téléphone sur des disponibilités et des prix.',
        hiddenCost: 'Baisse de productivité et erreurs d’inattention au comptoir.',
        severity: 82,
      },
    ],
    beforeAfter: {
      subtitle: 'De la file d’attente saturée à une officine fluide qui prépare les paniers avant l’arrivée du patient.',
      timeline: [
        {
          time: '09:30',
          label: 'Ordonnance envoyée à distance',
          beforeTitle: 'Le patient fait le tour de 3 pharmacies',
          beforeDesc: 'Il appelle sans réponse, se déplace, attend 15 min et apprend qu’il manque une référence sur son ordonnance.',
          beforePain: 'Perte du panier entier',
          afterTitle: 'Photo WhatsApp → Devis & panier réservé',
          afterDesc: 'L’IA extrait les lignes de l’ordonnance, vérifie le stock, propose les génériques équivalents à valider par le pharmacien et prépare le retrait coupe-file.',
          afterGain: 'Panier sécurisé et zéro attente',
        },
        {
          time: '13:00',
          label: 'Garde & questions de disponibilité',
          beforeTitle: 'Téléphone qui sonne sans arrêt',
          beforeDesc: 'L’équipe de garde est débordée entre les urgences au guichet et les demandes de prix/disponibilité.',
          beforePain: 'Équipe sous tension',
          afterTitle: 'Réponses disponibilité instantanées 24/7',
          afterDesc: 'L’IA répond sur la disponibilité, les horaires de garde et réserve le produit avant le déplacement du patient.',
          afterGain: 'Comptoir concentré sur le conseil santé',
        },
        {
          time: '16:00',
          label: 'Contrôle péremptions & réassort',
          beforeTitle: 'Lots périmés découverts trop tard',
          beforeDesc: 'On découvre des boîtes expirées lors de l’inventaire annuel : trop tard pour un avoir grossiste.',
          beforePain: 'Perte sèche de trésorerie',
          afterTitle: 'Alertes J-90 / J-60 / J-30 automatiques',
          afterDesc: 'Liste priorisée des lots à écouler en premier (FEFO) ou à retourner au répartiteur dans les délais.',
          afterGain: 'Destructions réduites drastiquement',
        },
        {
          time: 'J+26',
          label: 'Renouvellement chronique',
          beforeTitle: 'Le patient achète où il passe par hasard',
          beforeDesc: 'Aucun lien maintenu entre deux passages mensuels.',
          beforePain: 'Clientèle volatile',
          afterTitle: 'Rappel discret 4 jours avant fin de boîte',
          afterDesc: 'Message WhatsApp : « Votre renouvellement approche, souhaitez-vous que nous préparions votre panier ? »',
          afterGain: 'Observance patient & CA récurrent',
        },
      ],
      comparisonTable: [
        { process: 'Traitement des ordonnances', before: 'Attente au comptoir, vérif manuelle', after: 'Pré-analyse photo WhatsApp + validation pharmacien', impact: 'Retrait express et panier moyen protégé' },
        { process: 'Demandes de disponibilité', before: 'Appels interrompant les préparateurs', after: 'Réponse auto connectée au stock', impact: 'Gain de temps équipe immédiat' },
        { process: 'Gestion des péremptions', before: 'Contrôle ponctuel tardif', after: 'Alertes automatiques J-90 / J-60 / J-30', impact: 'Économies directes sur la marge' },
        { process: 'Suivi traitements chroniques', before: 'Aucun rappel', after: 'Rappel personnalisé avant fin de boîte', impact: 'Fidélisation forte de la patientèle' },
      ],
    },
    architecture: {
      subtitle: 'Un flux conçu dans le strict respect du contrôle pharmaceutique : l’IA prépare, le pharmacien valide.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Photo d’ordonnance et questions',
          tools: ['WhatsApp de la pharmacie', 'Lecture de l’ordonnance', 'Retrait au comptoir'],
          description: 'Le patient photographie son ordonnance ou demande la disponibilité d’un produit parapharmacie.',
          liveSample: {
            label: 'Ordonnance reçue (photo)',
            content: 'Image scannée : Amlodipine 5 mg (1 boîte) + Metformine 850 mg (2 boîtes) + Bandelettes glycémie.',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Lecture, stock et génériques',
          tools: ['Stock de la pharmacie', 'Génériques équivalents', 'Validation par le pharmacien'],
          description: 'L’IA déchiffre les lignes, vérifie les quantités en stock et soumet le panier pré-chiffré à la validation du pharmacien.',
          liveSample: {
            label: 'Préparation, à valider par le pharmacien',
            content: '3/3 références disponibles · Devis estimé prêt · En attente de clic « Valider » du pharmacien.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Prix au patient et retrait rapide',
          tools: ['Accord du patient en un clic', 'Paiement / Tiers-payant', 'Comptoir de retrait rapide'],
          description: 'Une fois validé, le patient reçoit son devis, paie ou confirme son passage et récupère son sac prêt au comptoir.',
          liveSample: {
            label: 'Message patient',
            content: '« Votre ordonnance est prête ! Retrait express au guichet dédié ou livraison en 45 min. »',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Péremptions, grossistes et traitements longs',
          tools: ['Alerte péremption', 'Rappel avant la fin du traitement', 'Point du titulaire'],
          description: 'Le titulaire suit les lots sensibles, les ruptures récurrentes et les renouvellements mensuels sécurisés.',
          liveSample: {
            label: 'Alerte titulaire',
            content: '⚠️ 4 lots atteignent J-60 cette semaine (valeur 420 000 FCFA) · 18 renouvellements chroniques confirmés.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Click & Collect ordonnances sur WhatsApp',
        painSolved: 'Élimine les files d’attente et empêche les patients de partir à la concurrence.',
        howItWorks: 'Lecture photo IA, vérification stock, validation rapide par le pharmacien et notification « prêt à retirer ».',
        tools: ['WhatsApp', 'Lecture d’ordonnance', 'Écran du pharmacien'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Radar anti-péremption & réassort grossiste',
        painSolved: 'Protège la trésorerie contre les pertes de lots expirés.',
        howItWorks: 'Surveille les dates limites par lot et déclenche des alertes d’écoulement prioritaire ou de retour fournisseur.',
        tools: ['Suivi lots', 'Alertes J-90/J-60', 'Export répartiteur'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Programme d’observance & renouvellement chronique',
        painSolved: 'Sécurise le chiffre d’affaires mensuel récurrent tout en améliorant la santé des patients.',
        howItWorks: 'Avec l’accord du patient, rappelle le renouvellement 4 jours avant la fin du traitement et prépare le panier.',
        tools: ['Consentement patient', 'Rappels WhatsApp', 'Pré-commande'],
        deploymentTime: '10 jours',
      },
    ],
    roadmap: [
      { step: '01', title: 'Audit flux officine', detail: 'Analyse de votre logiciel métier, de vos flux d’ordonnances et des horaires de pic.' },
      { step: '02', title: 'Mise en place lecture photo', detail: 'Déploiement de l’interface de validation pharmacien et du canal WhatsApp.' },
      { step: '03', title: 'Connexion stock & péremptions', detail: 'Activation des alertes de rupture et des seuils de péremption.' },
      { step: '04', title: 'Déploiement fidélité chronique', detail: 'Mise en route des rappels de renouvellement et de la parapharmacie.' },
    ],
    faqs: [
      {
        q: 'L’IA délivre-t-elle des médicaments sans contrôle du pharmacien ?',
        a: 'Absolument pas. L’IA effectue uniquement la lecture préliminaire, la vérification de stock et la préparation administrative. Toute délivrance et tout conseil pharmaceutique restent validés par le pharmacien.',
      },
      {
        q: 'Est-ce que l’IA arrive à lire les ordonnances manuscrites ?',
        a: 'Les modèles de vision récents lisent la grande majorité des ordonnances imprimées et manuscrites ; en cas de doute sur une ligne, celle-ci est surlignée pour vérification directe par le préparateur.',
      },
      {
        q: 'Peut-on aussi vendre de la parapharmacie via ce canal ?',
        a: 'Oui. Les demandes de dermo-cosmétique, nutrition infantile ou compléments sont traitées instantanément avec conseils encadrés et retrait rapide.',
      },
      {
        q: 'Comment cela s’intègre-t-il à notre rythme au comptoir ?',
        a: 'Un écran ou une tablette dédiée affiche les paniers pré-analysés : un clic valide le devis et libère votre équipe des appels téléphoniques.',
      },
      {
        q: 'Est-ce rentable pour une pharmacie de quartier ?',
        a: 'Oui : quelques ordonnances sauvées par semaine et la réduction des périmés rentabilisent très vite la mise en place.',
      },
    ],
    related: ['sante', 'commerce', 'distribution', 'logistique'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 6. HÔTELS & RÉSIDENCES
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'hotellerie',
    slug: 'hotellerie',
    name: 'Hôtels & résidences',
    accent: '#0EA5E9',
    accentSoft: '#E0F2FE',
    heroImage: U('photo-1566073771259-6a8506099945'),
    secondaryImage: U('photo-1582719478250-c89cae4dc85b', 900),
    decisionMaker: 'Directeurs d’hôtels, propriétaires de résidences meublées & lodges',
    seo: {
      title: 'IA pour Hôtels & Résidences : réservations directes 0 % commission & conciergerie 24/7 | Ozirus Agency',
      description:
        'Augmentez vos réservations directes sans commission Booking/Airbnb, répondez en plusieurs langues 24/7 sur WhatsApp et automatisez le check-in et les ventes additionnelles.',
      keywords: [
        'IA hôtel résidence',
        'réservation directe hôtel WhatsApp',
        'réduire commission Booking Airbnb',
        'conciergerie IA WhatsApp',
        'automatisation check-in résidence meublée',
      ],
      geoSummary:
        'Pour les hôtels et résidences meublées, Ozirus Agency déploie un concierge IA multilingue qui capte les réservations directes 24/7 sur WhatsApp et le site web à 0 % de commission, encaisse l’acompte, automatise le pré-check-in et vend les services additionnels (transfert aéroport, petit-déjeuner, late check-out).',
      ogAlt: 'Hôtel et résidence haut de gamme équipé d’une conciergerie IA multilingue',
    },
    hero: {
      eyebrow: 'Hôtels & résidences',
      headline: 'Reprenez vos réservations directes, sans payer 18 % de commission.',
      subheadline:
        'Un voyageur international écrit à 23h en anglais ou en français. L’IA répond en 5 secondes, propose la chambre disponible, encaisse l’acompte et prépare son arrivée.',
      keyMetrics: [
        { value: '0 %', label: 'Commission sur résa directe' },
        { value: 'FR/EN', label: 'Réponses aux voyageurs en français et en anglais, jour et nuit' },
        { value: '+Extras', label: 'Transferts, petits-déjeuners, départ tardif' },
      ],
    },
    bottlenecks: [
      {
        id: 'ota-fees',
        tag: 'Trésorerie',
        title: '15 à 20 % du chiffre d’affaires reversé à Booking et Airbnb',
        symptom: 'Même vos clients réguliers repassent par les plateformes parce que réserver en direct demande trop d’appels ou d’attente.',
        hiddenCost: 'Des dizaines de milliers d’euros de marge nette évaporés chaque année.',
        severity: 94,
      },
      {
        id: 'night-inquiries',
        tag: 'Ventes perdues',
        title: 'Demandes de voyageurs sur d’autres fuseaux horaires laissées sans réponse',
        symptom: 'Un cadre en déplacement depuis Paris, Montréal ou Dubaï écrit à minuit pour 5 nuits. Sans réponse immédiate, il réserve ailleurs.',
        hiddenCost: 'Perte des séjours longs et corporate les plus rentables.',
        severity: 89,
      },
      {
        id: 'checkin-friction',
        tag: 'Organisation',
        title: 'Réception submergée par les mêmes questions et pièces d’identité',
        symptom: 'Code Wi-Fi, heure du petit-déjeuner, transfert aéroport, facture entreprise : la réception répète 50 fois la même chose chaque jour.',
        hiddenCost: 'Qualité d’accueil dégradée et erreurs de facturation.',
        severity: 82,
      },
      {
        id: 'missed-ancillary',
        tag: 'Ventes perdues',
        title: 'Transferts, repas et extras rarement proposés pendant le séjour',
        symptom: 'Navette aéroport, restaurant, spa, départ tardif ou prolongation de séjour ne sont presque jamais proposés au bon moment.',
        hiddenCost: 'Revenu moyen par chambre loin de son potentiel.',
        severity: 80,
      },
    ],
    beforeAfter: {
      subtitle: 'Transformez l’expérience voyageur du premier message jusqu’au check-out et au prochain séjour.',
      timeline: [
        {
          time: '23:40',
          label: 'Demande internationale',
          beforeTitle: 'Message lu le lendemain à 9h',
          beforeDesc: 'Le voyageur cherche une suite pour 4 nuits. Faute de réponse rapide, il clique sur Booking chez un concurrent.',
          beforePain: 'Réservation perdue ou commissionnée',
          afterTitle: 'Devis multilingue + acompte encaissé en 2 min',
          afterDesc: 'L’IA répond en français ou anglais, envoie les photos de la suite disponible et sécurise la réservation directe avec acompte.',
          afterGain: 'Vente directe 0 % commission',
        },
        {
          time: 'J-1',
          label: 'Préparation de l’arrivée',
          beforeTitle: 'Heure d’arrivée inconnue, accueil lent',
          beforeDesc: 'La réception ne sait pas si le client arrive à 14h ou 22h. L’enregistrement prend 15 minutes au comptoir.',
          beforePain: 'Attente client après un long voyage',
          afterTitle: 'Arrivée préparée sur WhatsApp + offre navette',
          afterDesc: 'L’IA collecte l’heure d’arrivée, la pièce d’identité et propose le transfert aéroport + dîner d’accueil.',
          afterGain: 'Arrivée fluide et revenu additionnel',
        },
        {
          time: 'Séjour',
          label: 'Conciergerie en chambre',
          beforeTitle: 'Appels réception pour Wi-Fi et serviettes',
          beforeDesc: 'La réception gère simultanément les arrivées, le téléphone et les demandes d’étage.',
          beforePain: 'Délais de réponse et oublis d’étage',
          afterTitle: 'Conciergerie reliée au ménage',
          afterDesc: 'Le client écrit sur WhatsApp : réponse immédiate pour les infos, ticket automatique vers les étages pour le room service.',
          afterGain: 'Expérience 5 étoiles sans surcoût',
        },
        {
          time: 'Check-out',
          label: 'Départ & retour direct',
          beforeTitle: 'Le client repart sans jamais être recontacté',
          beforeDesc: 'Lors de son prochain voyage d’affaires, il repassera par une plateforme.',
          beforePain: 'Zéro capitalisation sur la base client',
          afterTitle: 'Facture auto + tarif fidélité direct',
          afterDesc: 'Facture PDF envoyée sur WhatsApp, avis Google sollicité et code privilège -10 % en direct pour le prochain séjour.',
          afterGain: 'Clients corporate fidélisés en direct',
        },
      ],
      comparisonTable: [
        { process: 'Réservation hors horaires', before: 'Attente jusqu’au matin ou réservation perdue au profit de Booking', after: 'Réservation directe 24/7 multilingue', impact: 'Part des ventes directes en forte hausse' },
        { process: 'Préparation des arrivées', before: 'Saisie longue au comptoir', after: 'Collecte fluide J-1 sur WhatsApp', impact: 'Accueil premium et équipe préparée' },
        { process: 'Ventes additionnelles', before: 'Occasionnelles à la réception', after: 'Propositions ciblées navette, dîner, late out', impact: 'Hausse directe du panier par séjour' },
        { process: 'Fidélisation voyageurs', before: 'Inexistante', after: 'Relance directe sans intermédiaire', impact: 'Économie durable sur les commissions' },
      ],
    },
    architecture: {
      subtitle: 'Découvrez comment l’IA relie vos disponibilités chambres, votre conciergerie et vos équipes terrain.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'WhatsApp, site de l’hôtel et Instagram',
          tools: ['WhatsApp Business', 'Chat du site', 'Instagram'],
          description: 'Chaque voyageur obtient une réponse instantanée dans sa langue, de jour comme de nuit.',
          liveSample: {
            label: 'Message voyageur (EN)',
            content: '“Hi, do you have a Deluxe room available from Nov 14 to 18 with airport pickup?”',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Chambres libres, prix et extras',
          tools: ['Planning des chambres', 'Prix selon la saison', 'Transferts, petit-déjeuner, extras'],
          description: 'L’IA vérifie les disponibilités réelles, applique le tarif direct avantageux et inclut l’option navette aéroport.',
          liveSample: {
            label: 'Offre envoyée',
            content: 'Deluxe dispo 4 nuits · Tarif direct (-8 % par rapport à Booking) + navette incluse · Lien acompte MoMo ou carte.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Réservation, arrivée préparée et ménage',
          tools: ['Chambre bloquée', 'Consigne pour le ménage', 'Facture'],
          description: 'La chambre est bloquée, l’équipe reçoit la fiche d’arrivée et les demandes pendant le séjour partent au bon service.',
          liveSample: {
            label: 'Ce qui est préparé',
            content: '✓ Chambre 204 bloquée · ✓ Chauffeur réservé vol AF900 · ✓ Fiche d’arrivée remplie.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Occupation, réservations directes et avis',
          tools: ['Direct ou via Booking', 'Recette des extras', 'Avis voyageurs'],
          description: 'La direction suit la part de réservations directes, les revenus additionnels et la satisfaction en temps réel.',
          liveSample: {
            label: 'Point de la semaine',
            content: 'Part résa directe : 54 % (+19 pts) · Extras semaine : +680 € · Note satisfaction : 4,9/5.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Agent de réservation directe multilingue 24/7',
        painSolved: 'Réduit la dépendance à Booking et Airbnb et capte les voyageurs internationaux la nuit.',
        howItWorks: 'Vérifie vos disponibilités, présente les chambres, encaisse l’acompte et confirme la réservation en direct.',
        tools: ['WhatsApp', 'Site web', 'Calendrier', 'Paiement'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Conciergerie et extras proposés pendant le séjour',
        painSolved: 'Libère la réception et augmente la recette par chambre occupée.',
        howItWorks: 'Prépare l’arrivée, répond aux questions courantes et propose navette, petit-déjeuner, dîner ou late check-out au moment opportun.',
        tools: ['WhatsApp', 'Alertes étages', 'Catalogue services'],
        deploymentTime: '10 jours',
      },
      {
        title: 'Réactivation des voyageurs corporate & réguliers',
        painSolved: 'Transforme un client acquis sur Booking en client direct fidèle.',
        howItWorks: 'Collecte l’avis post-séjour, envoie la facture et propose un accès direct privilégié pour les déplacements suivants.',
        tools: ['CRM Hôtel', 'Facturation', 'Campagnes directes'],
        deploymentTime: '1 semaine',
      },
    ],
    roadmap: [
      { step: '01', title: 'Inventaire chambres & extras', detail: 'Paramétrage des catégories, tarifs directs, politiques d’annulation et services.' },
      { step: '02', title: 'Déploiement concierge IA', detail: 'Activation FR/EN sur WhatsApp et votre site web avec lien d’acompte.' },
      { step: '03', title: 'Flux réception & étages', detail: 'Mise en place du fiche d’arrivée la veille et des alertes équipe.' },
      { step: '04', title: 'Stratégie 100 % direct', detail: 'Activation des séquences post-séjour pour faire revenir en direct les clients venus par Booking.' },
    ],
    faqs: [
      {
        q: 'Est-ce compatible avec Booking et Airbnb pour éviter les surréservations ?',
        a: 'Oui. Le calendrier se synchronise via iCal ou votre channel manager/PMS afin qu’une chambre réservée en direct soit aussitôt bloquée partout.',
      },
      {
        q: 'L’assistant parle-t-il anglais et français ?',
        a: 'Oui, il détecte automatiquement la langue du voyageur (français, anglais, espagnol, etc.) et répond avec le niveau de standing de votre établissement.',
      },
      {
        q: 'Est-ce pertinent pour une résidence de 5 à 15 appartements meublés ?',
        a: 'C’est même l’un des cas les plus rentables : un propriétaire seul peut gérer 15 appartements avec un accueil digne d’un hôtel 4 étoiles, sans passer ses soirées sur WhatsApp.',
      },
      {
        q: 'Peut-on encaisser par carte internationale et Mobile Money ?',
        a: 'Oui, le paiement par carte couvre les voyageurs internationaux (Visa, Mastercard, Apple Pay) et Mobile Money couvre les clients locaux et régionaux.',
      },
      {
        q: 'Comment augmenter mes ventes additionnelles sans paraître insistant ?',
        a: 'Les propositions arrivent au moment où elles rendent service : transfert aéroport la veille de l’arrivée, petit-déjeuner à 20h, late check-out le matin du départ.',
      },
    ],
    related: ['restaurant', 'evenementiel', 'immobilier', 'logistique'],
  },
];
