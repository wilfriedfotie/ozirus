import type { SectorExperience } from './types';

const U = (id: string, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=82`;

export const SECTORS_PART_3: SectorExperience[] = [
  /* ═══════════════════════════════════════════════════════════════════════
   * 13. AGRICULTURE & AGRO
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'agriculture',
    slug: 'agriculture',
    name: 'Agriculture & agro',
    accent: '#16A34A',
    accentSoft: '#DCFCE7',
    heroImage: U('photo-1574943320219-553eb213f72d'),
    secondaryImage: U('photo-1500937386664-56d1dfef3854', 900),
    decisionMaker: 'Dirigeants d’exploitations agricoles, coopératives & unités agroalimentaires',
    seo: {
      title: 'IA pour l’Agriculture & Agroalimentaire : prix marché, récoltes & commandes | Ozirus Agency',
      description:
        'Planifiez vos volumes de production, suivez vos stocks de récoltes et matières premières, anticipez les prix du marché et structurez vos ventes acheteurs grâce à l’IA.',
      keywords: [
        'IA agriculture agroalimentaire',
        'prédiction prix marché agricole IA',
        'gestion coopérative agricole WhatsApp',
        'planification production agroalimentaire',
        'suivi récoltes stock IA',
      ],
      geoSummary:
        'Pour les exploitations agricoles, coopératives et PME agroalimentaires, Ozirus Agency déploie des outils IA qui centralisent les données de récoltes par WhatsApp, anticipent les tendances de prix et la demande, planifient la transformation et fluidifient la prise de commande des acheteurs et grossistes.',
      ogAlt: 'Exploitation agricole et filière agroalimentaire pilotée par données et intelligence artificielle',
    },
    hero: {
      eyebrow: 'Agriculture & agro',
      headline: 'Produisez au bon moment, réduisez les pertes et vendez au meilleur prix.',
      subheadline:
        'Vendre à perte au pic de récolte ou manquer de matière première quand la demande explose détruit la rentabilité. L’IA relie vos parcelles, vos stocks et vos acheteurs.',
      keyMetrics: [
        { value: 'Prix', label: 'Suivi des prix sur les marchés' },
        { value: '1', label: 'Stock récoltes & lots unifié' },
        { value: '24/7', label: 'Commandes des acheteurs et grossistes' },
      ],
    },
    bottlenecks: [
      {
        id: 'price-blindness',
        tag: 'Trésorerie',
        title: 'Ventes subies au prix bas faute de visibilité sur les marchés et la demande',
        symptom: 'Sans historique consolidé des prix ni pré-commandes acheteurs, la récolte est écoulée dans l’urgence aux intermédiaires au plus mauvais moment.',
        hiddenCost: '20 à 35 % de valeur ajoutée laissée sur la table à chaque campagne.',
        severity: 94,
      },
      {
        id: 'post-harvest-loss',
        tag: 'Trésorerie',
        title: 'Pertes post-récolte et désynchronisation entre collecte et transformation',
        symptom: 'Des tonnes arrivent au magasin sans plan de transformation ni acheteurs prêts, entraînant avaries et déclassements.',
        hiddenCost: 'Pertes sèches de matières périssables et coûts de stockage inutiles.',
        severity: 92,
      },
      {
        id: 'scattered-coop',
        tag: 'Organisation',
        title: 'Données dispersées entre producteurs, collecteurs et usine',
        symptom: 'Les pesées, avances intrants et livraisons sont notées sur des cahiers éparpillés : impossible de connaître le stock exact disponible à vendre.',
        hiddenCost: 'Erreurs de paiement producteurs et promesses acheteurs non tenues.',
        severity: 88,
      },
      {
        id: 'buyer-followup',
        tag: 'Ventes perdues',
        title: 'Acheteurs et distributeurs peu relancés entre deux récoltes',
        symptom: 'Aucun suivi structuré des besoins récurrents des supermarchés, hôtels et exportateurs.',
        hiddenCost: 'Débouchés instables d’une saison à l’autre.',
        severity: 83,
      },
    ],
    beforeAfter: {
      subtitle: 'Du pilotage à l’instinct sur cahiers au pilotage prédictif des récoltes, stocks et débouchés.',
      timeline: [
        {
          time: 'Collecte',
          label: 'Remontée des pesées terrain',
          beforeTitle: 'Carnets papier consolidés 10 jours plus tard',
          beforeDesc: 'La direction ne sait pas combien de tonnes exactes sont en stock ni leur qualité avant la fin du mois.',
          beforePain: 'Décisions commerciales à l’aveugle',
          afterTitle: 'Pesée envoyée par WhatsApp → Stock temps réel',
          afterDesc: 'Le collecteur envoie poids, producteur et qualité par vocal ou photo ; l’IA met à jour le stock consolidé et le compte producteur.',
          afterGain: 'Visibilité immédiate sur chaque tonne',
        },
        {
          time: 'Planification',
          label: 'Arbitrage transformation & vente',
          beforeTitle: 'Production au feeling, surstock ou rupture',
          beforeDesc: 'L’unité de transformation produit sans alignement avec la demande réelle ni l’évolution saisonnière des prix.',
          beforePain: 'Pertes post-récolte et trésorerie bloquée',
          afterTitle: 'Prévision IA des volumes et prix marchés',
          afterDesc: 'L’IA croise historique saisonnier, prix relevés et commandes pré-engagées pour planifier la transformation optimale.',
          afterGain: 'Marge nette protégée sur chaque campagne',
        },
        {
          time: 'Vente aux acheteurs',
          label: 'Commercialisation auprès des acheteurs',
          beforeTitle: 'Démarchage dans l’urgence une fois la récolte là',
          beforeDesc: 'Les acheteurs sentent l’urgence et négocient les prix vers le bas.',
          beforePain: 'Pouvoir de négociation faible',
          afterTitle: 'Pré-alertes acheteurs & commandes WhatsApp',
          afterDesc: 'Avant même la sortie de ligne, vos acheteurs qualifiés reçoivent les disponibilités prévues et réservent leurs lots.',
          afterGain: 'Débouchés sécurisés au juste prix',
        },
        {
          time: 'Bilan',
          label: 'Traçabilité & marges campagne',
          beforeTitle: 'Impossible de calculer la rentabilité par lot',
          beforeDesc: 'Coûts intrants, transport, pertes et prix de vente sont mélangés en fin d’année.',
          beforePain: 'Difficulté à convaincre banques et partenaires',
          afterTitle: 'Tableau de bord marge par filière et lot',
          afterDesc: 'Synthèse claire des rendements, pertes, coûts et marges pour piloter la saison suivante et sécuriser les financements.',
          afterGain: 'Pilotage professionnel et crédibilité financière',
        },
      ],
      comparisonTable: [
        { process: 'Collecte & suivi des récoltes', before: 'Cahiers terrain consolidés trop tard', after: 'Remontée WhatsApp photo/vocal en temps réel', impact: 'Stock fiable à la tonne près' },
        { process: 'Planification & prix de vente', before: 'Estimations empiriques', after: 'Analyse tendances prix + carnet pré-commandes', impact: 'Meilleure valorisation des récoltes' },
        { process: 'Pertes post-récolte', before: 'Élevées par manque de coordination', after: 'Alertes lots sensibles & débouchés préparés', impact: 'Casse fortement réduite' },
        { process: 'Relation avec les acheteurs', before: 'Opportuniste au coup par coup', after: 'Catalogue disponibilités & réachat programmé', impact: 'Revenus plus stables toute l’année' },
      ],
    },
    architecture: {
      subtitle: 'Un outil pensé pour le terrain (WhatsApp, faible bande passante) qui donne à la direction une vue complète.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Collecteurs, parcelles et prix du marché',
          tools: ['WhatsApp Terrain', 'Vocaux / Photos', 'Prix relevés au marché'],
          description: 'Les agents terrain remontent pesées, humidité, incidents et prix observés sur les marchés locaux.',
          liveSample: {
            label: 'Remontée magasinier',
            content: '« Lot #24 Manioc frais réceptionné : 3,4 tonnes, coopérative Nord, qualité A. Prix marché Douala : +12 % cette semaine. »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Prix à venir, rendement et répartition des récoltes',
          tools: ['Campagnes passées', 'Évolution des prix', 'Capacité usine'],
          description: 'L’IA évalue le meilleur arbitrage (vente frais vs transformation), détecte les lots prioritaires et ajuste le planning.',
          liveSample: {
            label: 'Conseil de vente',
            content: 'Priorité transformation 2,5 t en farine (marge +28 % vs brut) · 0,9 t à livrer aux 2 acheteurs pré-réservés.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Commandes des acheteurs et reçus des producteurs',
          tools: ['Acheteurs prévenus', 'Reçu producteur', 'Planning livraison'],
          description: 'Les producteurs reçoivent leur reçu de pesée clair, les acheteurs confirment leurs lots et la logistique est calée.',
          liveSample: {
            label: 'Ce qui est fait',
            content: '✓ Reçu pesée envoyé au producteur · ✓ 2 lots confirmés acheteurs · ✓ Planning transformation mis à jour.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Marge de la campagne et trésorerie',
          tools: ['Rendement par tonne', 'Taux de perte', 'Trésorerie de la campagne'],
          description: 'La direction suit en temps réel le volume traité, la marge dégagée et la trésorerie disponible pour les prochains achats.',
          liveSample: {
            label: 'Point de la campagne',
            content: 'Volume mois : 42 tonnes · Pertes : −39 % vs saison N-1 · Marge nette additionnelle : +2,8 M FCFA/mois.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Collecte terrain & gestion de stock coopérative par WhatsApp',
        painSolved: 'Met fin aux cahiers perdus et donne une vision exacte des tonnes disponibles.',
        howItWorks: 'Les collecteurs envoient pesées et photos ; l’IA met à jour stock, traçabilité et décomptes producteurs.',
        tools: ['WhatsApp', 'Vocal et photo', 'Base lots'],
        deploymentTime: '2 à 3 semaines',
      },
      {
        title: 'Aide à la décision prix & planification de transformation',
        painSolved: 'Évite de brader les récoltes et aligne la production sur les débouchés les plus rentables.',
        howItWorks: 'Consolide vos relevés de prix, la saisonnalité et la demande acheteurs pour guider vos volumes hebdomadaires.',
        tools: ['Données marchés', 'Modèle prévision', 'Planning prod'],
        deploymentTime: '3 semaines',
      },
      {
        title: 'Pré-commandes pour grossistes & distributeurs',
        painSolved: 'Sécurise l’écoulement avant la récolte et réduit les pertes post-récolte.',
        howItWorks: 'Notifie automatiquement vos acheteurs des lots à venir et enregistre leurs réservations en un clic.',
        tools: ['Fichier acheteurs', 'WhatsApp acheteurs', 'Facturation'],
        deploymentTime: '2 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Cartographie filière & lots', detail: 'Définition de vos produits, unités de pesée, pertes critiques et acheteurs.' },
      { step: '02', title: 'Remontée terrain simple', detail: 'Déploiement WhatsApp pour vos collecteurs et magasiniers.' },
      { step: '03', title: 'Module prix & planification', detail: 'Consolidation des historiques et tableaux d’aide à la décision.' },
      { step: '04', title: 'Vente aux acheteurs', detail: 'Mise en place des alertes disponibilités et pré-commandes acheteurs.' },
    ],
    faqs: [
      {
        q: 'Est-ce que cela fonctionne dans les zones rurales avec une connexion internet instable ?',
        a: 'Oui. Les messages WhatsApp (texte, vocal, photo) se mettent en file d’attente hors ligne et partent automatiquement dès que le réseau revient, sans application lourde.',
      },
      {
        q: 'Faut-il déjà avoir des années de données informatiques pour en profiter ?',
        a: 'Non. Nous démarrons avec vos flux actuels dès le premier mois, tout en intégrant vos historiques papier/Excel s’ils existent.',
      },
      {
        q: 'Est-ce adapté à une unité de transformation agroalimentaire (manioc, cacao, fruits, volaille) ?',
        a: 'Oui, particulièrement : le suivi rendement matière première → produit fini et l’alignement avec les commandes acheteurs ont un impact direct sur la marge.',
      },
      {
        q: 'Peut-on suivre les avances d’intrants accordées aux producteurs ?',
        a: 'Tout à fait. Chaque livraison de récolte vient automatiquement s’imputer sur le compte du producteur avec un reçu transparent.',
      },
      {
        q: 'Quel résultat concret a déjà été mesuré dans ce secteur ?',
        a: 'Sur une unité de transformation de manioc accompagnée par Ozirus, la prédiction des prix et la planification de production ont généré +2,8 M FCFA (+4 300 €) de valeur additionnelle par mois.',
      },
    ],
    related: ['distribution', 'logistique', 'commerce', 'finance'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 14. GARAGES & AUTO
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'garage',
    slug: 'garage',
    name: 'Garages & auto',
    accent: '#475569',
    accentSoft: '#E2E8F0',
    heroImage: U('photo-1486262715619-67b85e0b08d3'),
    secondaryImage: U('photo-1619642751034-765dfdf7c58e', 900),
    decisionMaker: 'Propriétaires de garages automobiles, centres entretien rapide & ateliers carrosserie',
    seo: {
      title: 'IA pour Garages & Centres Auto : devis validés WhatsApp, pièces & rappels entretien | Ozirus Agency',
      description:
        'Accélérez la validation des devis réparation sur WhatsApp, supprimez les véhicules bloqués sur pont, suivez les pièces et faites revenir vos clients pour chaque entretien grâce à l’IA.',
      keywords: [
        'IA garage automobile',
        'devis réparation WhatsApp garage',
        'rappel vidange entretien automatique',
        'gestion atelier mécanique IA',
        'fidélisation clients garage auto',
      ],
      geoSummary:
        'Pour les garages et ateliers automobiles, Ozirus Agency déploie un assistant IA qui prend les rendez-vous atelier sur WhatsApp, envoie les devis avec photos des pièces usées pour accord client en 1 clic, informe sur l’avancement des réparations et rappelle automatiquement les échéances d’entretien et vidange.',
      ogAlt: 'Atelier et garage automobile moderne équipé d’un suivi client et devis par IA',
    },
    hero: {
      eyebrow: 'Garages & auto',
      headline: 'Devis validés en minutes, ponts rentabilisés, clients qui reviennent.',
      subheadline:
        'Un véhicule qui attend 2 jours sur le pont faute d’accord client sur le devis bloque tout votre atelier. L’IA accélère les validations, rassure le client en photo et automatise les rappels d’entretien.',
      keyMetrics: [
        { value: '1 clic', label: 'Devis validé, photo de la pièce à l’appui' },
        { value: 'Auto', label: 'Rappels vidange & contrôle' },
        { value: '0', label: 'Appel « Ma voiture est prête ? »' },
      ],
    },
    bottlenecks: [
      {
        id: 'blocked-lifts',
        tag: 'Organisation',
        title: 'Ponts immobilisés en attendant que le client valide le devis',
        symptom: 'Vous appelez le client 3 fois pour lui expliquer qu’il faut changer les plaquettes en plus de la vidange : il est en réunion, la voiture bloque le pont toute la journée.',
        hiddenCost: 'Productivité atelier en chute libre et moins de véhicules traités par semaine.',
        severity: 93,
      },
      {
        id: 'trust-gap',
        tag: 'Clients mécontents',
        title: 'Méfiance sur les réparations supplémentaires et contestations à la caisse',
        symptom: 'Les automobilistes redoutent les mauvaises surprises sur la facture et contestent les travaux s’ils n’ont pas vu la pièce usée ni validé le montant avant.',
        hiddenCost: 'Remises forcées à la caisse et mauvais bouche-à-oreille.',
        severity: 90,
      },
      {
        id: 'no-maintenance-loop',
        tag: 'Ventes perdues',
        title: 'Des clients satisfaits qui vont ailleurs pour la vidange suivante',
        symptom: 'Aucun suivi kilométrique ni rappel à 6 mois / 10 000 km : le client oublie votre garage et va au centre auto le plus proche.',
        hiddenCost: 'Base client sous-exploitée malgré un coût d’acquisition déjà payé.',
        severity: 87,
      },
      {
        id: 'status-calls',
        tag: 'Votre temps',
        title: 'Le chef d’atelier dérangé 20 fois par jour au téléphone',
        symptom: '« Ma voiture est prête ? », « Vous faites la climatisation ? », « C’est combien une révision ? » interrompent sans cesse le diagnostic mécanique.',
        hiddenCost: 'Erreurs, retards de restitution et journées rallongées.',
        severity: 84,
      },
    ],
    beforeAfter: {
      subtitle: 'Transformez votre atelier en un centre auto transparent qui inspire confiance et remplit ses ponts.',
      timeline: [
        {
          time: '08:30',
          label: 'Prise de rendez-vous',
          beforeTitle: 'Appels manqués les mains dans le moteur',
          beforeDesc: 'Un client veut prendre RDV pour un diagnostic freins. Personne ne décroche : il appelle le garage suivant.',
          beforePain: 'Nouveau client perdu',
          afterTitle: 'RDV qualifié (modèle, plaque, symptôme) sur WhatsApp',
          afterDesc: 'L’IA collecte marque, modèle, année, symptôme ou photo du voyant et réserve le bon créneau atelier.',
          afterGain: 'Véhicule accueilli avec fiche déjà prête',
        },
        {
          time: '11:15',
          label: 'Validation travaux supplémentaires',
          beforeTitle: 'Voiture bloquée 4 heures faute de réponse téléphonique',
          beforeDesc: 'Le mécanicien découvre un amortisseur fuyard. Impossible de joindre le propriétaire au bureau.',
          beforePain: 'Pont bloqué et planning décalé',
          afterTitle: 'Photo de la pièce + devis validé en 1 clic sur WhatsApp',
          afterDesc: 'Le mécanicien envoie 1 photo + 1 vocal ; l’IA génère le devis clair et le client valide en 2 minutes depuis sa réunion.',
          afterGain: 'Confiance totale et réparation lancée aussitôt',
        },
        {
          time: '16:30',
          label: 'Restitution du véhicule',
          beforeTitle: '4 appels du client dans l’après-midi',
          beforeDesc: 'Le client appelle toutes les heures pour savoir s’il peut récupérer sa voiture avant 18h.',
          beforePain: 'Interruptions constantes à l’atelier',
          afterTitle: 'Notification « Véhicule prêt » + facture & paiement',
          afterDesc: 'Dès l’essai routier terminé, le client reçoit la notif de retrait, le récap des travaux et peut régler à l’avance.',
          afterGain: 'Retrait express en 2 minutes',
        },
        {
          time: 'M+6',
          label: 'Entretien périodique',
          beforeTitle: 'Client perdu de vue après la réparation',
          beforeDesc: 'Aucun rappel pour la vidange, la climatisation avant saison chaude ou le contrôle technique.',
          beforePain: 'Chiffre d’affaires récurrent perdu',
          afterTitle: 'Rappel entretien intelligent par véhicule',
          afterDesc: '6 mois plus tard, l’IA rappelle au propriétaire l’échéance vidange/révision pour sa voiture exacte avec 2 créneaux disponibles.',
          afterGain: 'Atelier rempli par des clients fidèles',
        },
      ],
      comparisonTable: [
        { process: 'Prise de rendez-vous atelier', before: 'Téléphone manqué pendant le travail', after: 'Qualification véhicule + créneau 24/7 sur WhatsApp', impact: 'Plus d’entrées atelier sans secrétaire en plus' },
        { process: 'Accord devis réparations', before: 'Appels longs, ponts immobilisés', after: 'Devis + photo pièce validés en 1 clic', impact: 'Rotation des ponts accélérée' },
        { process: 'Suivi avancement client', before: 'Appels entrants répétitifs', after: 'Mises à jour proactives jusqu’à restitution', impact: 'Chef d’atelier concentré sur la technique' },
        { process: 'Fidélisation entretien', before: 'Inexistante', after: 'Rappels automatiques vidange, clim, contrôle', impact: 'Revenu récurrent prévisible' },
      ],
    },
    architecture: {
      subtitle: 'Du diagnostic mécanique à la fidélisation 6 mois plus tard, tout s’enchaîne sans paperasse.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Demandes des clients et fiche du véhicule',
          tools: ['WhatsApp du garage', 'Photo carte grise', 'Symptômes'],
          description: 'Le client décrit son besoin ou envoie une photo de son voyant tableau de bord pour réserver.',
          liveSample: {
            label: 'Demande client',
            content: '« Bonjour, bruit métallique au freinage avant sur Toyota RAV4 2019, dispo demain matin ? »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Planning des ponts, devis et pièces',
          tools: ['Agenda atelier', 'Catalogue pièces', 'Devis dicté par le mécanicien'],
          description: 'L’IA cale le diagnostic, puis transforme le vocal du chef d’atelier en devis chiffré (pièces + main-d’œuvre).',
          liveSample: {
            label: 'Devis avec photo de la pièce',
            content: 'Plaquettes AV + disques AV Toyota RAV4 · Photo pièce usée jointe · Total TTC : 145 000 FCFA · Délai : 16h30.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Accord du client, suivi et paiement',
          tools: ['Le client valide en un clic', 'Message « Votre voiture est prête »', 'Facture'],
          description: 'Le client valide sur WhatsApp (preuve écrite anti-litige), suit l’avancement et récupère son véhicule avec carnet numérique.',
          liveSample: {
            label: 'Où en est la réparation',
            content: '✓ Devis validé à 11:22 · ✓ Pièces sorties du stock · ✓ Notification « Véhicule prêt » envoyée à 16:15.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Rentabilité de l’atelier et rappels d’entretien',
          tools: ['Rappel de vidange à 6 mois', 'Véhicules d’entreprises', 'Stock pièces'],
          description: 'Le gérant suit le panier moyen, le stock de filtres/huiles et les rappels programmés sur les véhicules particuliers et flottes.',
          liveSample: {
            label: 'Bilan atelier',
            content: 'Temps moyen validation devis : 9 min · 14 rappels vidange convertis cette semaine · Filtres huile Toyota sous seuil.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Validation de devis illustrés par photo sur WhatsApp',
        painSolved: 'Débloque les ponts en quelques minutes et élimine toute contestation de facture.',
        howItWorks: 'Le mécanicien prend la pièce en photo et dicte les travaux ; l’IA envoie un devis propre validable en 1 clic.',
        tools: ['WhatsApp', 'Vocal/Photo', 'Devis PDF'],
        deploymentTime: '10 à 14 jours',
      },
      {
        title: 'Rappels automatiques d’entretien (vidange, clim, contrôle)',
        painSolved: 'Remplit les semaines creuses grâce à votre base de véhicules déjà servis.',
        howItWorks: 'Enregistre chaque véhicule et déclenche le rappel au bon intervalle de temps ou de kilométrage.',
        tools: ['Base véhicules', 'Rappels auto', 'Agenda atelier'],
        deploymentTime: '10 jours',
      },
      {
        title: 'Suivi dédié aux flottes d’entreprises',
        painSolved: 'Sécurise des contrats récurrents avec des PME, VTC et sociétés de transport.',
        howItWorks: 'Centralise l’historique par véhicule, envoie les devis au gestionnaire de flotte et édite la facturation consolidée.',
        tools: ['Portail flotte', 'Historique plaques', 'Facturation entreprises'],
        deploymentTime: '2 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Forfaits & tarifs atelier', detail: 'Paramétrage de vos forfaits courants (vidange, freins, clim, diag) et taux horaire.' },
      { step: '02', title: 'Prise de RDV & devis photo', detail: 'Mise en ligne WhatsApp pour les clients et le chef d’atelier.' },
      { step: '03', title: 'Carnet véhicules & stock', detail: 'Enregistrement automatique des plaques et alertes pièces courantes.' },
      { step: '04', title: 'Rappels entretien & flottes', detail: 'Activation des relances automatiques à 6 mois et offres entreprises.' },
    ],
    faqs: [
      {
        q: 'Mes mécaniciens n’ont pas le temps de taper sur un ordinateur : comment créent-ils les devis ?',
        a: 'Ils n’ont rien à taper : une photo de la pièce + une note vocale de 15 secondes sur WhatsApp suffisent pour que l’IA prépare le devis prêt à envoyer.',
      },
      {
        q: 'La validation par WhatsApp a-t-elle une vraie valeur en cas de désaccord ?',
        a: 'Oui : chaque accord est horodaté, archivé avec le détail chiffré et les photos, ce qui supprime pratiquement tous les litiges au moment du paiement.',
      },
      {
        q: 'Est-ce utile pour un garage qui gère des flottes de taxis, VTC ou véhicules d’entreprise ?',
        a: 'Très utile : le gestionnaire de flotte reçoit un suivi propre par immatriculation et valide les devis à distance sans immobiliser ses chauffeurs.',
      },
      {
        q: 'Comment fonctionne le suivi des pièces détachées ?',
        a: 'Pour les consommables courants (huiles, filtres, plaquettes), les sorties sont déduites à chaque ordre de réparation avec alerte de réassort avant rupture.',
      },
      {
        q: 'Combien de temps faut-il pour lancer le dispositif ?',
        a: 'En moins de 2 semaines, votre garage dispose de la prise de RDV, des devis photo WhatsApp et des rappels d’entretien.',
      },
    ],
    related: ['logistique', 'btp', 'commerce', 'beaute'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 15. SALLES DE SPORT
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'sport',
    slug: 'sport',
    name: 'Salles de sport',
    accent: '#EF4444',
    accentSoft: '#FEE2E2',
    heroImage: U('photo-1534438327276-14e5300c3a48'),
    secondaryImage: U('photo-1517836357463-d25dfeac3438', 900),
    decisionMaker: 'Propriétaires de salles de sport, clubs de fitness, studios Pilates & boxes CrossFit',
    seo: {
      title: 'IA pour Salles de Sport & Fitness : anti-churn, renouvellements & inscriptions | Ozirus Agency',
      description:
        'Réduisez la perte d’adhérents en détectant les membres inactifs avant qu’ils ne résilient, automatisez les renouvellements d’abonnements et convertissez vos prospects 24/7 grâce à l’IA.',
      keywords: [
        'IA salle de sport fitness',
        'réduire churn salle de sport',
        'renouvellement abonnement WhatsApp',
        'relance membres inactifs fitness',
        'inscription salle de sport automatisée',
      ],
      geoSummary:
        'Pour les salles de sport et studios fitness, Ozirus Agency déploie un système IA qui convertit les demandes d’essai 24/7 sur WhatsApp et Instagram, automatise les rappels et paiements de renouvellement d’abonnement et réactive les membres inactifs dès 10 jours d’absence pour freiner le churn.',
      ogAlt: 'Salle de sport moderne optimisant la rétention de ses membres grâce à l’IA',
    },
    hero: {
      eyebrow: 'Salles de sport',
      headline: 'Stoppez l’hémorragie d’abonnés et automatisez vos renouvellements.',
      subheadline:
        'Un membre qui ne vient plus pendant 14 jours est un abonnement perdu le mois suivant. L’IA repère les signaux de décrochage, réengage vos membres et encaisse les renouvellements sans friction.',
      keyMetrics: [
        { value: 'J+10', label: 'Repère le membre qui ne vient plus' },
        { value: 'Auto', label: 'Lien de renouvellement envoyé' },
        { value: '24/7', label: 'Réservation séances d’essai' },
      ],
    },
    bottlenecks: [
      {
        id: 'silent-dropout',
        tag: 'Trésorerie',
        title: 'Décrochage silencieux des membres dès le 2e mois',
        symptom: 'Vous recrutez 40 nouveaux membres en janvier, mais 25 arrêtent de venir en mars sans que personne ne les ait relancés à temps.',
        hiddenCost: 'Un seau percé qui vous oblige à dépenser sans arrêt en publicité pour stagner.',
        severity: 95,
      },
      {
        id: 'manual-renewals',
        tag: 'Trésorerie',
        title: 'Renouvellements mensuels suivis sur Excel et paiements en retard',
        symptom: 'L’accueil passe des heures à vérifier qui a payé son mois, relancer les expirés et gérer des accès contestés au tourniquet.',
        hiddenCost: 'Jours gratuits involontaires et revenus récurrents instables.',
        severity: 91,
      },
      {
        id: 'unconverted-trials',
        tag: 'Ventes perdues',
        title: 'Prospects Instagram/WhatsApp qui demandent les tarifs et disparaissent',
        symptom: 'Le prospect demande « C’est combien le mois ? » le soir, reçoit la grille 12 h plus tard sans invitation à une séance d’essai.',
        hiddenCost: 'Taux de conversion des prospects chauds inférieur à 15 %.',
        severity: 86,
      },
      {
        id: 'pt-underused',
        tag: 'Ventes perdues',
        title: 'Coaching privé et cours collectifs trop peu proposés',
        symptom: 'Vos membres stagnent ou s’ennuient faute de proposition personnalisée de coaching ou de programme adapté.',
        hiddenCost: 'Panier moyen par adhérent plafonné à l’abonnement de base.',
        severity: 80,
      },
    ],
    beforeAfter: {
      subtitle: 'Passez du recrutement permanent à une machine de rétention et de revenus récurrents.',
      timeline: [
        {
          time: 'Prospect',
          label: 'Demande de tarifs sur Instagram',
          beforeTitle: 'Réponse tardive avec juste un prix brut',
          beforeDesc: 'Le prospect trouve ça cher sans avoir visité la salle et ne répond plus.',
          beforePain: 'Prospect chaud perdu',
          afterTitle: 'Objectif qualifié + séance d’essai réservée en 1 min',
          afterDesc: 'L’IA demande son objectif (perte de poids, prise de masse, remise en forme), présente la bonne formule et bloque sa séance découverte.',
          afterGain: 'Visite en salle sécurisée avec rappel J-1',
        },
        {
          time: 'J-3',
          label: 'Échéance d’abonnement',
          beforeTitle: 'Membre bloqué à l’entrée ou mois oublié',
          beforeDesc: 'Scène gênante à l’accueil le matin quand la carte ne passe plus, ou retards de 10 jours sur le règlement.',
          beforePain: 'Friction client et trésorerie décalée',
          afterTitle: 'Renouvellement en 1 clic sur WhatsApp',
          afterDesc: '3 jours avant expiration, le membre reçoit son lien Mobile Money ou carte et prolonge son accès en 15 secondes.',
          afterGain: 'Encaissements ponctuels sans gêne',
        },
        {
          time: 'J+10 absent',
          label: 'Membre qui décroche',
          beforeTitle: 'Personne ne remarque son absence',
          beforeDesc: 'Le membre perd sa routine, culpabilise et décide de ne pas renouveler le mois suivant.',
          beforePain: 'Résiliation évitable',
          afterTitle: 'Message coach motivant + créneau proposé',
          afterDesc: 'L’IA repère 10 jours sans passage et envoie un message chaleureux proposant un bilan rapide ou un cours collectif adapté.',
          afterGain: 'Membre remobilisé avant d’abandonner',
        },
        {
          time: 'M+2',
          label: 'Montée en gamme & parrainage',
          beforeTitle: 'Revenu bloqué au tarif mensuel minimum',
          beforeDesc: 'Aucune offre trimestrielle, coaching privé ou parrainage proposée au moment où le membre est le plus motivé.',
          beforePain: 'Potentiel CA inexploité',
          afterTitle: 'Offre trimestre / coaching / parrainage ciblée',
          afterDesc: 'Aux membres assidus, l’IA propose le passage en forfait trimestriel avantageux ou un pass invité pour parrainer un ami.',
          afterGain: 'Membres qui restent plus longtemps et acquisition organique',
        },
      ],
      comparisonTable: [
        { process: 'Conversion prospects', before: 'Tarifs envoyés sans suivi', after: 'Qualification objectif + séance d’essai + relance', impact: 'Plus d’inscriptions à budget pub égal' },
        { process: 'Renouvellements', before: 'Pointage Excel & relances manuelles', after: 'Rappel J-3 + paiement 1 clic Mobile Money/Carte', impact: 'Trésorerie récurrente stabilisée' },
        { process: 'Membres qui décrochent', before: 'Aucune détection des absents', after: 'Alerte & relance motivation à J+10 d’absence', impact: 'Durée de vie moyenne membre allongée' },
        { process: 'Cours & coaching privé', before: 'Gestion manuelle WhatsApp', after: 'Réservation auto + propositions coaching ciblées', impact: 'Revenu additionnel par membre' },
      ],
    },
    architecture: {
      subtitle: 'Reliez vos contrôles d’accès, vos abonnements et WhatsApp pour garder chaque membre actif.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Instagram, WhatsApp et badge à l’entrée',
          tools: ['Messages Instagram', 'WhatsApp Club', 'Passages au badge'],
          description: 'Les demandes prospects et les passages réels des membres alimentent le système en continu.',
          liveSample: {
            label: 'Absence repérée',
            content: 'Membre #318 (Kévin M.) : 11 jours sans venir · Abonnement expire dans 6 jours.',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Membres qui décrochent et suivi de chacun',
          tools: ['Fréquence de venue', 'Fin d’abonnement', 'Planning cours'],
          description: 'L’IA identifie le risque de décrochage, adapte le message selon l’historique du membre et prépare l’offre pertinente.',
          liveSample: {
            label: 'Relance choisie',
            content: 'Risque de départ élevé → Envoi message bienveillant + invitation gratuite séance HIIT jeudi 18h30.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Relance, paiement et réservation',
          tools: ['Message WhatsApp personnel', 'Lien pour renouveler', 'Réservation des cours'],
          description: 'Le membre réserve sa séance de reprise, puis reçoit son lien de renouvellement fluide au bon moment.',
          liveSample: {
            label: 'Résultat',
            content: '✓ Kévin inscrit au cours HIIT jeudi · ✓ Renouvellement 3 mois payé (Mobile Money) · ✓ Accès prolongé.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Abonnements, départs et cours remplis',
          tools: ['Recette des abonnements', 'Abonnements renouvelés', 'Membres qui ne viennent plus'],
          description: 'Le gérant visualise chaque semaine le revenu récurrent sécurisé, les membres réactivés et les coachs les plus demandés.',
          liveSample: {
            label: 'Point du club',
            content: 'Taux renouvellement mois : 84 % (+16 pts) · 19 membres inactifs revenus · 12 séances d’essai converties.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Repérage et relance des membres inactifs',
        painSolved: 'Retient les adhérents qui allaient résilier en silence.',
        howItWorks: 'Détecte automatiquement les absences prolongées et lance un suivi personnalisé (invitation cours, point avec un coach).',
        tools: ['Suivi présence', 'WhatsApp', 'Alertes coachs'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Renouvellements d’abonnements automatisés en 1 clic',
        painSolved: 'Supprime les impayés, les fichiers Excel et les frictions à l’accueil.',
        howItWorks: 'Envoie les rappels J-3 et J-0 avec lien de paiement intégré et met à jour le statut d’abonnement automatiquement.',
        tools: ['Échéancier membres', 'Orange Money / MTN MoMo', 'Reçus'],
        deploymentTime: '10 jours',
      },
      {
        title: 'Tunnel IA d’inscription & séances d’essai 24/7',
        painSolved: 'Convertit le trafic Instagram/TikTok en visites physiques puis en abonnements.',
        howItWorks: 'Qualifie l’objectif sportif, réserve la séance d’essai, envoie le rappel H-2 et relance après la visite.',
        tools: ['Instagram', 'WhatsApp', 'Agenda essais'],
        deploymentTime: '10 jours',
      },
    ],
    roadmap: [
      { step: '01', title: 'Import membres & formules', detail: 'Intégration de vos abonnements, cours collectifs et dates d’échéance.' },
      { step: '02', title: 'Automatisation renouvellements', detail: 'Mise en place des rappels J-3 et liens de paiement fluides.' },
      { step: '03', title: 'Repérage des membres absents', detail: 'Connexion des présences et scénarios de réengagement à J+10.' },
      { step: '04', title: 'Acquisition & parrainage', detail: 'Tunnel séances d’essai 24/7 et campagnes parrainage membres.' },
    ],
    faqs: [
      {
        q: 'Comment savoir qu’un membre est inactif si je n’ai pas de tourniquet connecté ?',
        a: 'Un simple QR code scanné à l’accueil ou une tablette de pointage rapide suffit à enregistrer les présences et déclencher automatiquement le repérage des membres absents.',
      },
      {
        q: 'Est-ce que cela gère aussi la réservation des cours collectifs (Zumba, Pilates, Boxe) ?',
        a: 'Oui, les membres réservent et annulent leur place directement sur WhatsApp avec gestion automatique des places limitées et listes d’attente.',
      },
      {
        q: 'Les relances ne risquent-elles pas d’agacer nos adhérents ?',
        a: 'Non : le ton est celui d’un coach attentif qui prend des nouvelles, jamais d’un robot commercial. Les membres apprécient de se sentir suivis.',
      },
      {
        q: 'Peut-on pousser des forfaits trimestriels ou annuels pour sécuriser la trésorerie ?',
        a: 'Oui, l’IA propose automatiquement le passage au forfait supérieur aux membres réguliers au moment optimal de leur cycle.',
      },
      {
        q: 'Combien de membres sauvés faut-il pour rentabiliser le système ?',
        a: 'Sauver ne serait-ce que 5 à 10 abonnements mensuels par mois couvre largement l’investissement et s’accumule mois après mois.',
      },
    ],
    related: ['beaute', 'sante', 'formation', 'commerce'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 16. ÉVÉNEMENTIEL
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'evenementiel',
    slug: 'evenementiel',
    name: 'Événementiel',
    accent: '#DB2777',
    accentSoft: '#FCE7F3',
    heroImage: U('photo-1511795409834-ef04bbd61622'),
    secondaryImage: U('photo-1505373877841-8d25f7d46678', 900),
    decisionMaker: 'Agences événementielles, wedding planners, loueurs de salles & prestataires événementiels',
    seo: {
      title: 'IA pour l’Événementiel : qualification demandes, devis express & planning | Ozirus Agency',
      description:
        'Qualifiez automatiquement date, budget et nombre d’invités, générez des pré-devis en quelques minutes, suivez vos acomptes et coordonnez vos prestataires grâce à l’IA.',
      keywords: [
        'IA agence événementielle',
        'devis événementiel rapide IA',
        'qualification client mariage séminaire',
        'gestion acomptes événementiel',
        'automatisation wedding planner',
      ],
      geoSummary:
        'Pour les agences événementielles, loueurs de salles et wedding planners, Ozirus Agency déploie un assistant IA qui qualifie 24/7 chaque demande (type d’événement, date, invités, budget), vérifie la disponibilité du planning, prépare le pré-devis en moins de 5 minutes et automatise le suivi des acomptes et prestataires.',
      ogAlt: 'Réception et événement d’entreprise orchestré avec qualification et devis IA',
    },
    hero: {
      eyebrow: 'Événementiel',
      headline: 'Qualifiez vos demandes en minutes, signez les gros budgets en priorité.',
      subheadline:
        'Entre les demandes sans budget réaliste et les week-ends sur le terrain, vous perdez les meilleurs contrats faute de réponse rapide. L’IA trie, pré-chiffre et suit chaque acompte.',
      keyMetrics: [
        { value: '< 5 min', label: 'Pour un premier devis' },
        { value: '100 %', label: 'Dates & budgets filtrés' },
        { value: '1', label: 'Un seul planning salles et prestataires' },
      ],
    },
    bottlenecks: [
      {
        id: 'unqualified-rfps',
        tag: 'Votre temps',
        title: 'Des heures perdues à chiffrer des demandes sans budget ni date ferme',
        symptom: 'Vous passez 3 heures sur un devis détaillé mariage ou séminaire, puis le prospect disparaît parce que son budget était 3 fois inférieur.',
        hiddenCost: 'Énergie créative gaspillée et dossiers rentables traités trop tard.',
        severity: 94,
      },
      {
        id: 'weekend-blindspot',
        tag: 'Ventes perdues',
        title: 'Demandes entrantes le week-end pendant que vous êtes en prestation',
        symptom: 'C’est précisément le samedi et le dimanche que les futurs mariés et entreprises envoient leurs demandes — quand toute votre équipe est sur le terrain.',
        hiddenCost: 'Le premier prestataire qui répond proprement remporte le contrat.',
        severity: 91,
      },
      {
        id: 'deposit-chasing',
        tag: 'Trésorerie',
        title: 'Acomptes et soldes avant J-7 compliqués à suivre',
        symptom: 'Dates bloquées sans acompte encaissé, relances de solde oubliées dans le rush de la préparation, tensions avec les sous-traitants.',
        hiddenCost: 'Dates bloquées pour rien et avances de trésorerie risquées.',
        severity: 88,
      },
      {
        id: 'vendor-coordination',
        tag: 'Organisation',
        title: 'Coordination éclatée entre traiteur, son, déco, photographe et client',
        symptom: 'Changements d’horaires et d’effectifs perdus dans 15 fils WhatsApp différents à la veille de l’événement.',
        hiddenCost: 'Stress maximal le jour J et risques d’erreurs visibles par le client.',
        severity: 85,
      },
    ],
    beforeAfter: {
      subtitle: 'De la noyade dans les demandes floues au pilotage serein des contrats à forte marge.',
      timeline: [
        {
          time: 'Samedi 21h',
          label: 'Demande de devis entrante',
          beforeTitle: 'Message lu lundi après-midi, sans infos utiles',
          beforeDesc: '« Bonjour, c’est combien pour un mariage ? » — 4 jours d’échanges avant même de connaître la date et le budget.',
          beforePain: 'Prospect déjà engagé ailleurs',
          afterTitle: 'Brief complet + fourchette budgétaire en 3 min',
          afterDesc: 'L’IA recueille type d’événement, date, lieu, nombre d’invités et budget cible, vérifie votre planning et propose un créneau visio.',
          afterGain: 'Priorité immédiate aux gros dossiers',
        },
        {
          time: 'Lundi 09h',
          label: 'Préparation de la proposition',
          beforeTitle: '3 heures de copier-coller sur Word/Excel',
          beforeDesc: 'Calcul manuel des postes (salle, déco, traiteur, son) avec risque d’oubli de marge ou de frais logistiques.',
          beforePain: 'Lenteur commerciale',
          afterTitle: 'Pré-devis structuré prêt à ajuster',
          afterDesc: 'L’IA assemble vos packs et tarifs unitaires selon le nombre d’invités pour produire une proposition élégante en quelques minutes.',
          afterGain: 'Devis envoyé avant tous les concurrents',
        },
        {
          time: 'J-30 / J-7',
          label: 'Acomptes & rétroplanning',
          beforeTitle: 'Relances oubliées, date bloquée sans acompte',
          beforeDesc: 'Vous réalisez à J-5 que le solde n’est pas viré alors que vous devez régler les prestataires.',
          beforePain: 'Tension de trésorerie',
          afterTitle: 'Échéancier acomptes & solde automatisé',
          afterDesc: 'Option libérée automatiquement sans acompte sous 72h, rappels d’échéances fluides et validation des effectifs définitifs à J-10.',
          afterGain: '100 % des événements payés avant le jour J',
        },
        {
          time: 'Jour J',
          label: 'Coordination & post-événement',
          beforeTitle: 'Feuille de route papier et zéro suivi après',
          beforeDesc: 'Prestataires qui appellent pour l’heure d’installation ; après l’événement, on passe au suivant sans récolter témoignage ni photos.',
          beforePain: 'Stress opérationnel et peu de recommandations',
          afterTitle: 'Brief prestataires auto + collecte avis/témoignage',
          afterDesc: 'Chaque prestataire reçoit sa feuille de route horaire à J-2 ; à J+3, le client reçoit un mot de suivi et laisse un avis 5★.',
          afterGain: 'Exécution fluide et bouche-à-oreille amplifié',
        },
      ],
      comparisonTable: [
        { process: 'Qualification des demandes', before: 'Allers-retours manuels sur plusieurs jours', after: 'Brief complet (date, invités, budget) en 3 min', impact: 'Tri instantané des projets rentables' },
        { process: 'Édition des devis', before: '2 à 4 heures par proposition', after: 'Pré-devis assemblé par l’IA en < 5 min', impact: 'Taux de signature fortement amélioré' },
        { process: 'Suivi acomptes & soldes', before: 'Relances manuelles irrégulières', after: 'Échéancier auto + libération options non payées', impact: 'Trésorerie protégée avant le jour J' },
        { process: 'Réputation & corporate', before: 'Suivi post-événement rare', after: 'Avis auto + relance annuelle clients corporate', impact: 'Contrats récurrents (séminaires, galas)' },
      ],
    },
    architecture: {
      subtitle: 'De la première demande Instagram/WhatsApp jusqu’au rétroplanning validé, tout est centralisé.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Instagram, WhatsApp et site de l’agence',
          tools: ['Messages Instagram', 'WhatsApp Business', 'Formulaire de demande'],
          description: 'Mariages, séminaires d’entreprise, lancements produits ou locations de salles arrivent sur un flux unifié.',
          liveSample: {
            label: 'Demande d’entreprise (dimanche 19h)',
            content: '« Bonjour, nous organisons un séminaire de 120 personnes le 18 novembre avec dîner de gala. Êtes-vous disponibles ? »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Date libre, budget et premier devis',
          tools: ['Dates libres', 'Vos formules', 'Budget vérifié'],
          description: 'L’IA vérifie la disponibilité de la date, qualifie les besoins techniques/traiteur et prépare le pré-devis.',
          liveSample: {
            label: 'Demande sérieuse, à traiter en premier',
            content: '18 nov : Libre · 120 pax · Budget confirmé : 12 000 € · Pré-devis Pack Séminaire + Gala généré.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Proposition, acompte et planning',
          tools: ['Proposition', 'Lien pour l’acompte de 40 %', 'Feuilles de route'],
          description: 'Après votre validation rapide, la proposition part, l’acompte verrouille la date et le rétroplanning se crée.',
          liveSample: {
            label: 'Contrat signé',
            content: '✓ Date bloquée après acompte 40 % · ✓ Rappel solde J-10 programmé · ✓ Briefs traiteur/son prêts.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Dates réservées et marge par événement',
          tools: ['Demandes devenues contrats', 'Acomptes reçus', 'Relance des entreprises'],
          description: 'La direction suit son carnet de dates confirmées, les options à relancer et la rentabilité par événement.',
          liveSample: {
            label: 'Point de l’agence',
            content: '14 dates confirmées T4 · 3 options expirent demain (relance auto envoyée) · Marge moyenne : 34 %.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Assistant IA de qualification & pré-chiffrage 24/7',
        painSolved: 'Ne laisse plus aucun prospect chaud attendre pendant vos prestations du week-end.',
        howItWorks: 'Recueille tous les critères clés, vérifie vos dates et génère un pré-devis calibré sur vos tarifs.',
        tools: ['WhatsApp', 'Instagram', 'Calendrier', 'Vos formules'],
        deploymentTime: '10 à 14 jours',
      },
      {
        title: 'Gestion automatisée des options, acomptes & soldes',
        painSolved: 'Évite les dates bloquées sans paiement et sécurise votre trésorerie avant l’événement.',
        howItWorks: 'Relance automatiquement les options non confirmées et les échéances de solde avec lien de règlement.',
        tools: ['Échéancier', 'Paiement en ligne', 'Relances auto'],
        deploymentTime: '10 jours',
      },
      {
        title: 'Coordination prestataires & réactivation clients corporate',
        painSolved: 'Allège la charge mentale avant le jour J et fidélise les entreprises d’une année sur l’autre.',
        howItWorks: 'Diffuse les feuilles de route horaires aux prestataires et relance vos clients corporate 3 mois avant leur prochain événement annuel.',
        tools: ['Rétroplanning', 'CRM Corporate', 'Rappels annuels'],
        deploymentTime: '2 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Packs & grille de qualification', detail: 'Structuration de vos offres types, fourchettes de prix et critères de priorité.' },
      { step: '02', title: 'Déploiement assistant 24/7', detail: 'Mise en ligne sur WhatsApp, Instagram et votre site web.' },
      { step: '03', title: 'Workflow pré-devis & acomptes', detail: 'Automatisation des propositions, relances d’options et échéanciers.' },
      { step: '04', title: 'Rétroplanning & fidélisation', detail: 'Activation des briefs prestataires et du suivi clients corporate.' },
    ],
    faqs: [
      {
        q: 'Nos événements sont sur mesure : l’IA peut-elle vraiment aider sur les devis ?',
        a: 'Oui. Elle ne remplace pas votre touche créative : elle collecte 100 % du brief, élimine les demandes hors budget et assemble 80 % de la base chiffrée pour que vous n’ayez plus qu’à affiner.',
      },
      {
        q: 'Comment éviter de perdre un prospect haut de gamme qui veut un échange humain ?',
        a: 'Dès qu’un dossier dépasse votre seuil budget ou est identifié « VIP / Corporate », l’IA qualifie l’essentiel en 2 minutes et lui propose directement un créneau d’appel avec vous.',
      },
      {
        q: 'Est-ce adapté à un loueur de salle ou de matériel événementiel ?',
        a: 'Parfaitement : vérification de disponibilité de la salle ou du stock (chaises, tentes, sonorisation), devis rapide et caution/acompte encaissé en ligne.',
      },
      {
        q: 'Puis-je gérer plusieurs événements en parallèle sans confusion ?',
        a: 'Oui, chaque événement a son dossier dédié (client, date, acomptes, prestataires affectés, checklist J-30 à J-1).',
      },
      {
        q: 'Combien de temps faut-il pour mettre le système en place ?',
        a: 'Moins de 2 semaines pour lancer la qualification 24/7, le pré-chiffrage et le suivi des acomptes.',
      },
    ],
    related: ['restaurant', 'hotellerie', 'beaute', 'immobilier'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 17. MICROFINANCE & SERVICES FINANCIERS
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'finance',
    slug: 'finance',
    name: 'Microfinance & services financiers',
    accent: '#7967FF',
    accentSoft: '#EDE9FE',
    heroImage: U('photo-1554224155-6726b3ff858f'),
    secondaryImage: U('photo-1450101499163-c8848c66ca85', 900),
    decisionMaker: 'Directeurs d’institutions de microfinance, cabinets de courtage, assurances & fintechs',
    seo: {
      title: 'IA pour Microfinance & Services Financiers : dossiers KYC, échéances & recouvrement | Ozirus Agency',
      description:
        'Accélérez la constitution des dossiers de crédit et KYC sur WhatsApp, réduisez les impayés grâce aux rappels préventifs et désengorgez vos agences avec l’IA.',
      keywords: [
        'IA microfinance',
        'collecte dossier crédit WhatsApp',
        'réduire impayés microfinance IA',
        'automatisation KYC PME finance',
        'rappel échéance crédit WhatsApp',
      ],
      geoSummary:
        'Pour les institutions de microfinance, courtiers et services financiers, Ozirus Agency déploie des workflows IA qui collectent et pré-vérifient les pièces KYC et dossiers de crédit via WhatsApp, répondent 24/7 aux questions de solde/procédures et réduisent les retards de remboursement via des rappels préventifs automatisés.',
      ogAlt: 'Institution financière et microfinance modernisée par l’intelligence artificielle',
    },
    hero: {
      eyebrow: 'Microfinance & services financiers',
      headline: 'Dossiers complets 3× plus vite, échéances respectées, risque maîtrisé.',
      subheadline:
        'Vos chargés de clientèle passent 70 % de leur temps à courir après des pièces manquantes et à rappeler des échéances simples. L’IA structure la collecte des pièces et le recouvrement préventif.',
      keyMetrics: [
        { value: 'J-3', label: 'Rappel avant chaque échéance' },
        { value: 'Photo', label: 'Pièces d’identité vérifiées depuis WhatsApp' },
        { value: '24/7', label: 'Réponses sur les démarches et le suivi du prêt' },
      ],
    },
    bottlenecks: [
      {
        id: 'incomplete-kyc',
        tag: 'Conformité',
        title: 'Dossiers de crédit bloqués des semaines pour 2 pièces manquantes',
        symptom: 'CNI floue, justificatif d’activité manquant, plan de localisation incomplet : le dossier fait 4 allers-retours entre le client, l’agent et le comité de crédit.',
        hiddenCost: 'Délais d’octroi trop longs qui poussent les bons emprunteurs chez la concurrence.',
        severity: 94,
      },
      {
        id: 'par-risk',
        tag: 'Trésorerie',
        title: 'Retards de remboursement qui s’accumulent faute de relance à temps',
        symptom: 'Les agents de crédit ne peuvent pas appeler 300 clients chacun avant chaque échéance : les premiers retards s’installent en silence.',
        hiddenCost: 'Provisions en hausse et coût de recouvrement contentieux élevé.',
        severity: 95,
      },
      {
        id: 'branch-queues',
        tag: 'Organisation',
        title: 'Guichets encombrés par des demandes basiques de suivi et d’éligibilité',
        symptom: 'Les clients se déplacent en agence juste pour savoir où en est leur dossier, connaître les pièces à fournir ou vérifier leur prochaine date d’échéance.',
        hiddenCost: 'Files d’attente interminables et agents surchargés.',
        severity: 87,
      },
      {
        id: 'agent-turnover',
        tag: 'Organisation',
        title: 'Historique client dispersé dans les téléphones personnels des agents',
        symptom: 'Quand un chargé de portefeuille change d’agence ou quitte la structure, les échanges et engagements clients disparaissent avec lui.',
        hiddenCost: 'Perte de traçabilité, risque opérationnel et fraude.',
        severity: 89,
      },
    ],
    beforeAfter: {
      subtitle: 'Accélérez l’instruction des dossiers et protégez la qualité de votre portefeuille sans alourdir vos équipes.',
      timeline: [
        {
          time: 'Demande',
          label: 'Pré-éligibilité & collecte pièces',
          beforeTitle: '3 déplacements en agence pour déposer un dossier complet',
          beforeDesc: 'Le client arrive avec des photocopies incomplètes, repart, revient 5 jours plus tard. L’agent ressaisit tout à la main.',
          beforePain: 'Instruction lente et abandon des bons profils',
          afterTitle: 'Collecte guidée + contrôle lisibilité sur WhatsApp',
          afterDesc: 'L’IA vérifie l’éligibilité de base, guide l’envoi photo de chaque pièce (CNI, justificatif, localisation) et signale aussitôt une photo floue ou expirée.',
          afterGain: 'Dossier complet prêt pour l’analyste en 1 heure',
        },
        {
          time: 'Instruction',
          label: 'Suivi de l’avancement',
          beforeTitle: 'Appels quotidiens « Mon dossier est accepté ? »',
          beforeDesc: 'Les agents perdent un temps précieux à répondre aux demandes de statut au téléphone ou au guichet.',
          beforePain: 'Standard et guichets saturés',
          afterTitle: 'Statut transparent poussé à chaque étape',
          afterDesc: 'Dossier reçu → En étude comité → Validé → Rendez-vous signature : le client est notifié automatiquement.',
          afterGain: 'Expérience moderne et guichets libérés',
        },
        {
          time: 'J-3 / J-0',
          label: 'Recouvrement préventif',
          beforeTitle: 'Relance seulement après 15 jours de retard',
          beforeDesc: 'Les agents découvrent l’impayé une fois la date largement dépassée, quand la trésorerie du client est déjà partie ailleurs.',
          beforePain: 'Hausse du PAR30 et recouvrement conflictuel',
          afterTitle: 'Rappels courtois J-3 & J-0 + paiement Mobile Money',
          afterDesc: 'Rappel automatique du montant exact et de la date, avec option de remboursement mobile ou déclaration précoce de difficulté.',
          afterGain: 'Amélioration nette du taux de remboursement à temps',
        },
        {
          time: 'Renouvellement',
          label: 'Fidélisation des bons payeurs',
          beforeTitle: 'Vos meilleurs clients sollicités par la concurrence',
          beforeDesc: 'Un client qui a remboursé 100 % à l’heure n’est pas relancé automatiquement à la fin de son cycle.',
          beforePain: 'Érosion du meilleur segment du portefeuille',
          afterTitle: 'Proposition proactive de renouvellement express',
          afterDesc: 'À l’avant-dernière échéance, les bons payeurs reçoivent une invitation à renouveler avec dossier déjà pré-rempli.',
          afterGain: 'Croissance saine sur un risque maîtrisé',
        },
      ],
      comparisonTable: [
        { process: 'Constitution du dossier et des pièces', before: 'Allers-retours agence, pièces manquantes', after: 'Collecte WhatsApp + pièces vérifiées automatiquement', impact: 'Instruction 3× plus rapide' },
        { process: 'Suivi des échéances', before: 'Appels manuels après retard constaté', after: 'Rappels préventifs J-3/J-0 + escalade ciblée', impact: 'Baisse directe du portefeuille à risque' },
        { process: 'Traçabilité des échanges', before: 'Dispersée sur téléphones des agents', after: 'Centralisée par dossier client auditable', impact: 'Conformité et gouvernance renforcées' },
        { process: 'Support & guichet', before: 'Files d’attente pour questions simples', after: 'Réponses 24/7 sur procédures et statuts', impact: 'Agents dédiés à l’analyse et au conseil' },
      ],
    },
    architecture: {
      subtitle: 'Une architecture auditable et cloisonnée : l’IA assiste la collecte et le suivi, vos comités gardent 100 % de la décision.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'WhatsApp, agences et agents de terrain',
          tools: ['WhatsApp de l’institution', 'Photos des pièces d’identité', 'Agents de terrain'],
          description: 'Demandes de crédit, épargne, assurance ou renouvellements arrivent sur un canal institutionnel tracé.',
          liveSample: {
            label: 'Dossier envoyé par le client',
            content: 'Demande micro-crédit commerce 1 500 000 FCFA (12 mois) · CNI + relevé MoMo 3 mois envoyés par photo.',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Pièces vérifiées, dossier complet',
          tools: ['Lecture des pièces', 'Liste des pièces exigées', 'Résumé pour l’analyste crédit'],
          description: 'L’IA vérifie la présence, la lisibilité et la validité des pièces, puis rédige une fiche de synthèse prête pour le comité.',
          liveSample: {
            label: 'Dossier vérifié',
            content: 'CNI valide (exp. 2029) ✓ · Justificatif activité ✓ · Flux moyen mensuel extrait · Dossier complet à 100 %.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Comité de crédit, décaissement et échéancier',
          tools: ['Dossiers à étudier', 'Rappel avant échéance', 'Reçus de paiement'],
          description: 'L’analyste décide ; une fois validé, le calendrier de remboursement déclenche rappels préventifs et reçus automatiques.',
          liveSample: {
            label: 'Prêt en cours',
            content: '✓ Dossier validé comité · ✓ 12 échéances programmées · ✓ Rappel automatique J-3 activé.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Retards de remboursement et suivi des agences',
          tools: ['Prêts en retard', 'Délai de traitement des dossiers', 'Historique de chaque dossier'],
          description: 'La direction suit le délai moyen d’octroi, les alertes précoces de retard et la performance par agence.',
          liveSample: {
            label: 'Point sur les retards',
            content: 'Délai moyen dossier complet : −64 % · Remboursements à date : +14 pts · 100 % échanges archivés.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Collecte des pièces et dossiers de crédit guidée par WhatsApp',
        painSolved: 'Élimine les dossiers incomplets et réduit les files d’attente en agence.',
        howItWorks: 'Guide l’emprunteur pièce par pièce, vérifie la lisibilité en direct et remet un dossier propre à l’analyste.',
        tools: ['WhatsApp', 'Lecture des pièces', 'Dossier numérique'],
        deploymentTime: '2 à 3 semaines',
      },
      {
        title: 'Recouvrement préventif & rappels d’échéances automatisés',
        painSolved: 'Freine la hausse des retards de remboursement avant que les retards ne deviennent contentieux.',
        howItWorks: 'Envoie des rappels courtois J-3 et J-0, facilite le règlement mobile et alerte l’agent uniquement sur les cas à risque.',
        tools: ['Échéancier', 'Mobile Money', 'Alertes agents'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Renouvellement express des meilleurs clients & support 24/7',
        painSolved: 'Fidélise les bons payeurs et décharge les guichets des questions répétitives.',
        howItWorks: 'Répond 24/7 sur les produits/conditions et propose proactivement le renouvellement aux clients sans incident.',
        tools: ['Fichier clients', 'Historique de remboursement', 'Campagnes ciblées'],
        deploymentTime: '2 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Cadrage conformité & produits', detail: 'Revue des grilles d’éligibilité, listes de pièces et règles de sécurité.' },
      { step: '02', title: 'Déploiement collecte & rappels', detail: 'Mise en place des flux WhatsApp sur une agence pilote.' },
      { step: '03', title: 'Connexion échéanciers', detail: 'Intégration avec votre Core Banking ou exports échéances.' },
      { step: '04', title: 'Déploiement réseau', detail: 'Extension à toutes les agences avec tableau de bord direction risque.' },
    ],
    faqs: [
      {
        q: 'L’IA décide-t-elle seule d’accorder ou de refuser un crédit ?',
        a: 'Non. La décision d’octroi reste 100 % sous le contrôle de vos analystes et comités de crédit. L’IA accélère la collecte, contrôle la complétude des pièces et prépare la synthèse.',
      },
      {
        q: 'Comment garantissez-vous la sécurité et la traçabilité des pièces d’identité ?',
        a: 'Les pièces sont chiffrées, stockées dans un espace cloisonné dédié à votre institution avec journal d’accès, et ne sont jamais réutilisées pour entraîner des modèles externes.',
      },
      {
        q: 'Est-ce compatible avec notre Core Banking System (CBS) actuel ?',
        a: 'Oui, via API ou connecteurs d’import/export sécurisés, sans remplacer votre système cœur existant.',
      },
      {
        q: 'Est-ce aussi pertinent pour un cabinet d’assurance ou de courtage ?',
        a: 'Tout à fait : collecte de pièces pour devis auto/santé, renouvellements annuels de polices et pré-déclaration de sinistres photo fonctionnent sur le même principe.',
      },
      {
        q: 'Quel est le premier impact mesurable pour une institution ?',
        a: 'La réduction immédiate du temps d’instruction des dossiers et une hausse mesurable des remboursements effectués avant la date limite.',
      },
    ],
    related: ['immobilier', 'formation', 'agriculture', 'distribution'],
  },
];
