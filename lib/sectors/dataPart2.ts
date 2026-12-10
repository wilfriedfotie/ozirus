import type { SectorExperience } from './types';

const U = (id: string, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=82`;

export const SECTORS_PART_2: SectorExperience[] = [
  /* ═══════════════════════════════════════════════════════════════════════
   * 7. IMMOBILIER
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'immobilier',
    slug: 'immobilier',
    name: 'Immobilier',
    accent: '#3B82F6',
    accentSoft: '#DBEAFE',
    heroImage: U('photo-1600585154340-be6161a56a0c'),
    secondaryImage: U('photo-1560518883-ce09059eeffa', 900),
    decisionMaker: 'Promoteurs immobiliers, directeurs d’agences & gestionnaires de patrimoine',
    seo: {
      title: 'IA pour l’Immobilier : qualification de prospects, visites & dossiers | Ozirus Agency',
      description:
        'Qualifiez automatiquement 100 % des leads immobiliers (budget, quartier, financement), supprimez les visites touristes et accélérez la constitution des dossiers grâce à l’IA.',
      keywords: [
        'IA agence immobilière',
        'qualification prospects immobilier IA',
        'agent IA WhatsApp immobilier',
        'promoteur immobilier automatisation',
        'suivi locataires IA',
      ],
      geoSummary:
        'Dans l’immobilier (agences, promoteurs, gestion locative), Ozirus Agency déploie des agents IA qui répondent en moins de 10 secondes aux leads web/Facebook/WhatsApp, qualifient budget, localisation et délai, planifient les visites avec rappels anti-lapin et collectent automatiquement les pièces du dossier.',
      ogAlt: 'Architecture immobilière contemporaine gérée avec qualification IA des prospects',
    },
    hero: {
      eyebrow: 'Immobilier',
      headline: 'Ne faites plus visiter que des acheteurs et locataires vraiment qualifiés.',
      subheadline:
        'Vos commerciaux perdent 60 % de leur semaine sur des curieux sans budget ou des visites annulées à la dernière minute. L’IA filtre, qualifie et prépare les dossiers avant le premier rendez-vous.',
      keyMetrics: [
        { value: '< 10 s', label: 'Réponse aux demandes venues des annonces' },
        { value: '100 %', label: 'Budget vérifié avant chaque visite' },
        { value: 'H-2', label: 'Rappel + confirmation de présence' },
      ],
    },
    bottlenecks: [
      {
        id: 'tourist-visits',
        tag: 'Votre temps',
        title: 'Des heures perdues en déplacements pour des « visites touristes »',
        symptom: 'Vos agents traversent la ville pour faire visiter une villa à un prospect qui n’a ni le budget, ni l’accord bancaire, ni l’intention de signer avant 1 an.',
        hiddenCost: 'Commerciaux épuisés et vrais acheteurs mal suivis faute de temps.',
        severity: 95,
      },
      {
        id: 'slow-lead-response',
        tag: 'Ventes perdues',
        title: 'Demandes Facebook, TikTok et annonces rappelées 24 heures trop tard',
        symptom: 'Un prospect remplit un formulaire dimanche soir ; l’agence rappelle mardi matin. Entre-temps, 3 concurrents l’ont déjà contacté.',
        hiddenCost: 'Budget publicitaire brûlé avec un taux de transformation inférieur à 3 %.',
        severity: 92,
      },
      {
        id: 'paperwork-drag',
        tag: 'Organisation',
        title: 'Dossiers incomplets et relances sans fin pour les pièces justificatives',
        symptom: 'Il manque toujours la fiche de paie, la CNI ou le justificatif d’apport. Les baux et réservations traînent pendant des semaines.',
        hiddenCost: 'Délais d’encaissement allongés et désistements avant signature.',
        severity: 86,
      },
      {
        id: 'cold-database',
        tag: 'Ventes perdues',
        title: 'Des centaines d’anciens contacts jamais avertis d’un nouveau bien',
        symptom: 'Quand un nouveau terrain ou appartement rentre en mandat, personne n’a le temps de rappeler les 400 contacts de l’année passée.',
        hiddenCost: 'Ventes rapides manquées alors que les acheteurs étaient déjà dans votre base.',
        severity: 83,
      },
    ],
    beforeAfter: {
      subtitle: 'De la chasse chaotique aux curieux vers une machine commerciale qui ne met que des dossiers chauds devant vos agents.',
      timeline: [
        {
          time: '08:20',
          label: 'Demande venue d’une publicité',
          beforeTitle: 'Prospect non rappelé avant le soir',
          beforeDesc: 'Le formulaire arrive dans un tableau Excel. Le commercial en visite ne le voit qu’à 17h et tombe sur messagerie.',
          beforePain: 'Acheteur refroidi et coût d’acquisition gâché',
          afterTitle: 'Qualification complète en 3 minutes sur WhatsApp',
          afterDesc: 'L’IA engage aussitôt la conversation : budget, quartier, achat/location, financement (cash/banque/diaspora) et score le dossier.',
          afterGain: 'Prospect chaud capté avant tout concurrent',
        },
        {
          time: '11:30',
          label: 'Planification de visite',
          beforeTitle: 'Lapin sur place après 40 min d’embouteillages',
          beforeDesc: 'L’agent attend 25 minutes devant l’immeuble. Le prospect ne répond plus au téléphone.',
          beforePain: 'Demi-journée perdue pour rien',
          afterTitle: 'Visite réservée uniquement aux profils validés',
          afterDesc: 'L’IA envoie la vidéo du bien avant visite, confirme l’intérêt réel, planifie le créneau et reconfirme à J-1 et H-2.',
          afterGain: 'Taux de transformation par visite multiplié',
        },
        {
          time: '15:00',
          label: 'Constitution du dossier',
          beforeTitle: 'Relances manuelles par appels pendant 10 jours',
          beforeDesc: 'Le commercial joue au secrétaire administratif pour récupérer CNI, bulletins et contrat signé.',
          beforePain: 'Signature retardée ou abandonnée',
          afterTitle: 'Collecte guidée des pièces sur WhatsApp',
          afterDesc: 'L’IA demande chaque pièce manquante, vérifie que le dossier est complet et prépare la fiche de réservation prête à signer.',
          afterGain: 'Signature 2× plus rapide',
        },
        {
          time: 'Nouveau mandat',
          label: 'Lancement d’un nouveau bien',
          beforeTitle: 'Repartir de zéro en budget pub',
          beforeDesc: 'Nouvelle campagne payante lancée alors que 35 prospects qualifiés cherchaient exactement ce bien le mois dernier.',
          beforePain: 'Dépenses marketing inutiles',
          afterTitle: 'Matching automatique avec votre base qualifiée',
          afterDesc: 'L’IA croise le nouveau bien avec tous les critères enregistrés et alerte immédiatement les 20 prospects les plus compatibles.',
          afterGain: 'Premières visites calées le jour même',
        },
      ],
      comparisonTable: [
        { process: 'Réponse aux demandes', before: 'Plusieurs heures à plusieurs jours', after: 'Moins de 10 secondes sur WhatsApp 24/7', impact: 'Publicités mieux rentabilisées' },
        { process: 'Qualification avant visite', before: 'Informelle, beaucoup de curieux', after: 'Vérification automatique : budget, financement, délai, zone', impact: 'Agents concentrés sur les signatures' },
        { process: 'Collecte des pièces & contrats', before: 'Relances manuelles éparpillées', after: 'Checklist WhatsApp automatisée et suivie', impact: 'Cycle de signature raccourci' },
        { process: 'Relance base & diaspora', before: 'Contacts oubliés après 1 semaine', after: 'Alertes ciblées dès qu’un bien correspond', impact: 'Ventes issues de votre base existante' },
      ],
    },
    architecture: {
      subtitle: 'Observez comment l’IA transforme un clic publicitaire en dossier qualifié prêt pour votre commercial.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Facebook, TikTok, site et annonces',
          tools: ['Formulaires Facebook', 'WhatsApp', 'Site de l’agence'],
          description: 'Chaque clic pub ou message entrant déclenche immédiatement une prise en charge personnalisée.',
          liveSample: {
            label: 'Demande reçue (client de la diaspora, Paris)',
            content: '« Bonjour, je suis intéressé par les appartements T3 en VEFA à Douala / Abidjan, quel est l’échéancier ? »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Budget de l’acheteur et biens qui lui correspondent',
          tools: ['Questions sur le budget et le projet', 'Biens disponibles', 'Calcul de l’apport'],
          description: 'L’IA qualifie le budget, l’apport disponible, le calendrier d’achat et vérifie les lots encore libres.',
          liveSample: {
            label: 'Fiche acheteur, budget vérifié',
            content: 'Budget confirmé : 65–80 M FCFA · Apport 30 % prêt · Horizon : 3 mois · Lot suggéré : T3 Résidence Azur #B4.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Visite, brochure et pièces du dossier',
          tools: ['Agenda des agents', 'Brochure envoyée', 'Pièces du dossier'],
          description: 'La brochure et la vidéo partent immédiatement ; un créneau visio ou visite terrain est calé avec rappels J-1 et H-2.',
          liveSample: {
            label: 'Ce qui est fait',
            content: '✓ Brochure + plans envoyés · ✓ Visio calée jeudi 18h30 avec le commercial · ✓ Dossier CRM créé.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Ventes en cours et signatures',
          tools: ['Biens encore disponibles', 'Ventes par agent', 'Nouveau bien : acheteurs prévenus'],
          description: 'La direction suit en direct le coût par prospect qualifié, les lots les plus demandés et les dossiers prêts à signer.',
          liveSample: {
            label: 'Message au directeur',
            content: '🔥 Studios résidence Centre : forte demande (14 acheteurs sérieux cette semaine), 2 lots restants.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Tri des demandes jour et nuit, locales et diaspora',
        painSolved: 'Stoppe la perte des demandes venues des publicités et filtre les curieux avant toute visite.',
        howItWorks: 'Dialogue sur WhatsApp, vérifie budget/financement/échéance et transmet une fiche acheteur au commercial.',
        tools: ['Meta Ads', 'WhatsApp API', 'CRM Immobilier'],
        deploymentTime: '10 à 14 jours',
      },
      {
        title: 'Matching automatique mandats ↔ base acheteurs',
        painSolved: 'Rentabilise votre fichier historique sans racheter sans cesse de la publicité.',
        howItWorks: 'Dès qu’un nouveau bien est ajouté, l’IA notifie les prospects dont les critères correspondent exactement.',
        tools: ['Base prospects', 'Catalogue biens', 'Alertes WhatsApp'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Automatisation gestion locative (loyers, quittances, incidents)',
        painSolved: 'Réduit les impayés et le temps passé au téléphone avec les locataires.',
        howItWorks: 'Rappels d’échéance automatiques, encaissement par lien, quittances générées et triage des demandes de maintenance.',
        tools: ['Rappels loyers', 'Paiement en ligne', 'Tickets maintenance'],
        deploymentTime: '2 à 3 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Critères de qualification', detail: 'Définition de votre grille acheteur/locataire et import de vos biens actifs.' },
      { step: '02', title: 'Connexion pubs & WhatsApp', detail: 'Branchement sur Meta/TikTok/Site pour répondre à chaque demande en moins de 10 s.' },
      { step: '03', title: 'Agenda & rappels anti-lapin', detail: 'Synchronisation des agendas commerciaux et automatisation des confirmations.' },
      { step: '04', title: 'Matching & gestion locative', detail: 'Activation du matching base prospects et du suivi échéances.' },
    ],
    faqs: [
      {
        q: 'L’IA fonctionne-t-elle pour les clients de la diaspora qui achètent à distance ?',
        a: 'Oui, c’est même un atout majeur : elle répond sans décalage horaire, envoie plans, vidéos et échéanciers, et cale des visites vidéo qualifiées avec vos conseillers.',
      },
      {
        q: 'Peut-on connecter l’IA à nos campagnes Facebook et Instagram Ads ?',
        a: 'Oui. Dès qu’un prospect soumet un formulaire ou clique sur votre annonce, la conversation WhatsApp démarre automatiquement.',
      },
      {
        q: 'Comment éviter que l’IA donne une mauvaise information sur un prix ou un lot vendu ?',
        a: 'L’assistant lit en temps réel votre tableau de lots disponibles : dès qu’un bien passe en « réservé » ou « vendu », il ne le propose plus et oriente vers un équivalent.',
      },
      {
        q: 'Est-ce utile si nous faisons surtout de la gestion locative ?',
        a: 'Oui : filtrage des dossiers locataires, rappels de loyers J-3, quittances automatiques et collecte photo des incidents techniques réduisent la charge administrative de moitié.',
      },
      {
        q: 'En combien de temps voit-on un impact sur les visites qualifiées ?',
        a: 'Dès la première semaine de mise en ligne, vos commerciaux reçoivent des fiches pré-qualifiées au lieu de numéros froids à rappeler.',
      },
    ],
    related: ['btp', 'hotellerie', 'finance', 'evenementiel'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 8. BTP & CONSTRUCTION
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'btp',
    slug: 'btp',
    name: 'BTP & construction',
    accent: '#D97706',
    accentSoft: '#FEF3C7',
    heroImage: U('photo-1541888946425-d81bb19240f5'),
    secondaryImage: U('photo-1503387762-592deb58ef4e', 900),
    decisionMaker: 'Dirigeants d’entreprises BTP, conducteurs de travaux & artisans du bâtiment',
    seo: {
      title: 'IA pour le BTP & Construction : devis rapides, suivi chantier & matériaux | Ozirus Agency',
      description:
        'Divisez par 4 le temps de chiffrage de vos devis BTP, centralisez les comptes-rendus photo de chantier par WhatsApp et maîtrisez les dérapages matériaux grâce à l’IA.',
      keywords: [
        'IA BTP construction',
        'devis BTP rapide IA',
        'suivi chantier WhatsApp IA',
        'gestion matériaux chantier PME',
        'rentabilité chantier construction',
      ],
      geoSummary:
        'Pour les entreprises du BTP et de la construction, Ozirus Agency déploie des outils IA qui accélèrent la production de devis à partir des demandes clients, transforment les notes vocales et photos WhatsApp des chefs de chantier en rapports structurés et tracent les consommations de matériaux par chantier.',
      ogAlt: 'Chantier BTP piloté par intelligence artificielle pour le suivi des coûts et de l’avancement',
    },
    hero: {
      eyebrow: 'BTP & construction',
      headline: 'Chiffrez vos devis en 1 heure, tenez vos marges sur chaque chantier.',
      subheadline:
        'Un devis envoyé 5 jours trop tard est un chantier perdu ; un dérapage matériaux découvert à la fin détruit la marge. L’IA structure le chiffrage et le suivi terrain depuis WhatsApp.',
      keyMetrics: [
        { value: '< 1 h', label: 'Pour un premier chiffrage et un devis propre' },
        { value: 'Vocal', label: 'Rapport chantier depuis WhatsApp' },
        { value: '100 %', label: 'Matériaux rattachés au bon chantier' },
      ],
    },
    bottlenecks: [
      {
        id: 'slow-quotes',
        tag: 'Ventes perdues',
        title: 'Les soirées et week-ends passés à rédiger des devis qui partent trop tard',
        symptom: 'Entre les visites terrain et les urgences, le dirigeant chiffre les devis le dimanche soir — souvent quand le client a déjà signé ailleurs.',
        hiddenCost: 'Taux de transformation faible et épuisement chronique du dirigeant.',
        severity: 93,
      },
      {
        id: 'material-leak',
        tag: 'Trésorerie',
        title: 'Dérapages matériaux, vols et achats hors budget non tracés',
        symptom: 'Des bons de livraison papier se perdent dans les camionnettes. On découvre à la livraison que le chantier a coûté 18 % de plus que prévu.',
        hiddenCost: 'Chantiers rentables sur le papier mais déficitaires en réalité.',
        severity: 94,
      },
      {
        id: 'site-reporting',
        tag: 'Organisation',
        title: 'Zéro visibilité en temps réel sur l’avancement des chantiers',
        symptom: 'Il faut appeler chaque chef d’équipe pour savoir si le béton est coulé, quelles réserves restent ou ce qu’il manque pour demain.',
        hiddenCost: 'Retards en cascade et clients qui rappellent avec inquiétude.',
        severity: 87,
      },
      {
        id: 'client-trust',
        tag: 'Clients mécontents',
        title: 'Litiges sur les travaux supplémentaires non validés par écrit',
        symptom: 'Le client demande une modification orale sur place, l’équipe exécute, puis au moment de facturer le client conteste le supplément.',
        hiddenCost: 'Impayés, tensions et perte de recommandation.',
        severity: 84,
      },
    ],
    beforeAfter: {
      subtitle: 'Du suivi sur carnets éparpillés au pilotage terrain par la voix et la photo sur WhatsApp.',
      timeline: [
        {
          time: '09:00',
          label: 'Visite & demande de devis',
          beforeTitle: 'Notes griffonnées et devis envoyé 6 jours après',
          beforeDesc: 'Vous prenez des mesures sur un bloc-notes. Le soir vous êtes épuisé, le devis attend la semaine suivante.',
          beforePain: 'Chantier remporté par un concurrent plus rapide',
          afterTitle: 'Note vocale → Devis chiffré prêt à relire',
          afterDesc: 'Vous dictez les postes sur WhatsApp : l’IA applique votre bibliothèque de prix unitaires et génère un devis propre en PDF en quelques minutes.',
          afterGain: 'Devis professionnel envoyé le jour même',
        },
        {
          time: '13:30',
          label: 'Livraison matériaux sur site',
          beforeTitle: 'Bons papier froissés, imputations floues',
          beforeDesc: 'Difficile de savoir si les 40 sacs de ciment ont servi au chantier A ou B. Les écarts explosent en silence.',
          beforePain: 'Marge grignotée sans contrôle',
          afterTitle: 'Photo du bon → Imputation auto au chantier',
          afterDesc: 'Le chef de chantier photographie le bon sur WhatsApp. L’IA lit les quantités, les rattache au chantier et compare au budget prévu.',
          afterGain: 'Alerte immédiate en cas de dépassement',
        },
        {
          time: '17:30',
          label: 'Point d’avancement terrain',
          beforeTitle: '10 appels téléphoniques pour faire le point',
          beforeDesc: 'Les infos se perdent entre le chef d’équipe, le bureau et le client final.',
          beforePain: 'Perte de temps et malentendus',
          afterTitle: '3 photos + 1 vocal = Rapport chantier & client',
          afterDesc: 'L’IA compile l’avancement du jour, met à jour la fiche chantier et génère un résumé propre partageable au maître d’ouvrage.',
          afterGain: 'Transparence totale et zéro litige',
        },
        {
          time: 'Avenant',
          label: 'Demande de travaux supplémentaires',
          beforeTitle: 'Accord oral oublié puis contesté',
          beforeDesc: 'Travaux réalisés sans trace écrite, facture finale réduite après négociation pénible.',
          beforePain: 'Travail gratuit et tension client',
          afterTitle: 'Avenant chiffré validé en 1 clic sur WhatsApp',
          afterDesc: 'L’IA génère l’avenant en 2 minutes, recueille l’accord écrit horodaté du client et l’ajoute à l’échéancier de facturation.',
          afterGain: '100 % des suppléments facturés et encaissés',
        },
      ],
      comparisonTable: [
        { process: 'Production des devis BTP', before: '3 à 7 jours, rédigés le soir', after: 'Pré-chiffrage IA sur votre grille en < 1 h', impact: 'Plus de chantiers signés' },
        { process: 'Suivi achats & matériaux', before: 'Factures consolidées trop tard', after: 'Scan photo des bons rattaché au chantier', impact: 'Dérives bloquées en cours de route' },
        { process: 'Comptes-rendus chantier', before: 'Appels oraux non tracés', after: 'Vocal + photos structurés en fiche chantier', impact: 'Historique opposable et clients rassurés' },
        { process: 'Validation des avenants', before: 'Accords oraux contestés', after: 'Validation écrite horodatée sur WhatsApp', impact: 'Marge finale intégralement encaissée' },
      ],
    },
    architecture: {
      subtitle: 'Vos équipes terrain n’ont rien à apprendre : tout passe par des vocaux et photos WhatsApp, structurés par l’IA.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Vocaux, photos et bons de livraison',
          tools: ['WhatsApp Terrain', 'Photo des bons de livraison', 'Demandes Clients'],
          description: 'Chefs de chantier et conducteurs envoient leurs vocaux, photos d’avancement et bons matériaux depuis le site.',
          liveSample: {
            label: 'Vocal chef de chantier (17:15)',
            content: '« Chantier Villa Bastos : dalle R+1 coulée aujourd’hui, reçu 60 sacs ciment (photo jointe), besoin fer 12 jeudi matin. »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Coûts, avancement et devis',
          tools: ['Vos prix unitaires', 'Lecture des bons de livraison', 'Budget du chantier'],
          description: 'L’IA transcrit, extrait les quantités, met à jour le coût réel du chantier et vérifie les écarts par rapport au devis initial.',
          liveSample: {
            label: 'Chiffrage',
            content: 'Chantier #14 : Lot Gros Œuvre à 78 % · Ciment consommé : 94 % du budget prévu (⚠️ +6 % d’écart détecté).',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Fiche chantier, devis et point au client',
          tools: ['Devis PDF', 'Photos envoyées au client', 'Alerte dépassement d’achats'],
          description: 'Le bureau reçoit l’alerte achats (fer 12), le rapport d’avancement est prêt pour le client et les situations de travaux sont à jour.',
          liveSample: {
            label: 'Ce qui est prêt',
            content: '✓ Fiche chantier mise à jour · ✓ Demande achat fer 12 envoyée · ✓ Résumé photo prêt pour le client.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Marge par chantier et trésorerie',
          tools: ['Marge à jour', 'Situations de travaux à facturer', 'Alerte dépassement'],
          description: 'Le dirigeant voit d’un coup d’œil quels chantiers sont dans les clous et quels décomptes doivent être facturés cette semaine.',
          liveSample: {
            label: 'Point de la semaine',
            content: '4 chantiers actifs · Marge moyenne estimée : 24,5 % · Décompte #2 Villa Bastos facturable dès demain.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Assistant de chiffrage & devis BTP par la voix',
        painSolved: 'Supprime les nuits blanches sur Excel et fait gagner des chantiers grâce à la rapidité.',
        howItWorks: 'Transforme vos notes de visite ou vocaux en devis détaillé basé sur vos propres prix unitaires et marges.',
        tools: ['Vocal WhatsApp', 'Grille prix métier', 'Export PDF'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Suivi terrain photo/vocal & rapport client automatique',
        painSolved: 'Élimine les malentendus et donne une image ultra-professionnelle auprès des clients et architectes.',
        howItWorks: 'Agrège les photos et vocaux des équipes en un journal de chantier propre, partageable en un clic.',
        tools: ['WhatsApp', 'Journal chantier', 'Portail client'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Contrôle des matériaux & alertes de dérapage budgétaire',
        painSolved: 'Protège votre marge contre les pertes, oublis de facturation et dépassements silencieux.',
        howItWorks: 'Scan photo des bons de livraison rattachés au bon chantier avec alerte dès qu’un poste dépasse le prévisionnel.',
        tools: ['Lecture des bons de livraison', 'Budget chantier', 'Alertes dirigeant'],
        deploymentTime: '2 à 3 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Import bibliothèque prix', detail: 'Intégration de vos postes types, marges et modèles de devis.' },
      { step: '02', title: 'Déploiement devis rapide', detail: 'Test sur 3 vraies demandes de devis pour affiner la précision.' },
      { step: '03', title: 'Flux terrain WhatsApp', detail: 'Mise en place des groupes chantiers (vocaux, photos, bons matériaux).' },
      { step: '04', title: 'Pilotage marges', detail: 'Tableau de bord consolidé de rentabilité et suivi des situations de travaux.' },
    ],
    faqs: [
      {
        q: 'Mes chefs de chantier ne sont pas à l’aise avec les logiciels complexes : vont-ils l’utiliser ?',
        a: 'Oui, car ils n’ont aucun logiciel à apprendre. Ils envoient simplement un vocal ou une photo sur WhatsApp comme ils le font déjà, et l’IA structure tout derrière.',
      },
      {
        q: 'L’IA invente-t-elle mes prix sur les devis ?',
        a: 'Jamais. Elle utilise exclusivement votre propre bibliothèque de prix unitaires, main-d’œuvre et coefficients de marge, et vous validez toujours le devis avant envoi.',
      },
      {
        q: 'Peut-on suivre plusieurs chantiers en même temps ?',
        a: 'Oui. Chaque chantier dispose de sa fiche (budget, dépenses matériaux, photos d’avancement, avenants, facturations) visible en un coup d’œil par la direction.',
      },
      {
        q: 'Est-ce adapté aux clients de la diaspora qui construisent au pays ?',
        a: 'Particulièrement : envoyer un rapport photo hebdomadaire propre et transparent rassure énormément les maîtres d’ouvrage à distance et accélère les déblocages de fonds.',
      },
      {
        q: 'Combien de temps pour voir le retour sur investissement ?',
        a: 'Un seul chantier signé plus vite ou un seul dérapage matériaux stoppé à temps couvre largement le coût du système.',
      },
    ],
    related: ['immobilier', 'distribution', 'logistique', 'garage'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 9. ÉCOLES & FORMATIONS
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'formation',
    slug: 'formation',
    name: 'Écoles & formations',
    accent: '#8B5CF6',
    accentSoft: '#EDE9FE',
    heroImage: U('photo-1580582932707-520aed937b7b'),
    secondaryImage: U('photo-1523240795612-9a054b0db644', 900),
    decisionMaker: 'Directeurs d’écoles privées, instituts supérieurs & centres de formation',
    seo: {
      title: 'IA pour Écoles & Centres de Formation : inscriptions, recouvrement & suivi parents | Ozirus Agency',
      description:
        'Automatisez les réponses aux parents lors des rentrées, sécurisez les dossiers d’inscription, réduisez les retards de scolarité et fluidifiez le suivi pédagogique grâce à l’IA.',
      keywords: [
        'IA école privée',
        'automatisation inscriptions école WhatsApp',
        'relance frais de scolarité IA',
        'centre de formation chatbot IA',
        'communication parents école automatisée',
      ],
      geoSummary:
        'Pour les écoles, instituts et centres de formation, Ozirus Agency déploie des agents IA qui répondent 24/7 aux parents et candidats sur les programmes et tarifs, collectent les pièces d’inscription, automatisent les rappels d’échéances de scolarité et informent les familles en temps réel.',
      ogAlt: 'Établissement scolaire et centre de formation modernisé par l’intelligence artificielle',
    },
    hero: {
      eyebrow: 'Écoles & formations',
      headline: 'Remplissez vos promotions et sécurisez vos encaissements de scolarité.',
      subheadline:
        'À chaque rentrée, le secrétariat croule sous les mêmes questions tandis que des dossiers se perdent et que les tranches de scolarité s’accumulent en retard. L’IA structure toute l’année.',
      keyMetrics: [
        { value: '24/7', label: 'Réponses sur les filières et les tarifs' },
        { value: 'J-3', label: 'Rappel poli avant l’échéance' },
        { value: '1', label: 'Dossier complet par élève' },
      ],
    },
    bottlenecks: [
      {
        id: 'enrollment-leak',
        tag: 'Ventes perdues',
        title: 'Des centaines de parents intéressés qui disparaissent avant l’inscription',
        symptom: 'Entre juillet et octobre, le standard explose : frais, fournitures, horaires de bus, dates de test. Les prospects sans réponse rapide inscrivent ailleurs.',
        hiddenCost: 'Classes incomplètes alors que la demande existait.',
        severity: 92,
      },
      {
        id: 'tuition-delays',
        tag: 'Trésorerie',
        title: 'Retards de paiement des tranches de scolarité et recouvrement délicat',
        symptom: 'La comptabilité passe des semaines à appeler les parents en retard, créant des tensions de trésorerie pour payer les enseignants.',
        hiddenCost: 'Trésorerie tendue et relation parent-école fragilisée.',
        severity: 94,
      },
      {
        id: 'admin-overload',
        tag: 'Votre temps',
        title: 'Secrétariat noyé dans les dossiers papier incomplets et reçus',
        symptom: 'Actes de naissance manquants, photos, certificats de transfert, reçus perdus : des heures perdues à courir après chaque pièce.',
        hiddenCost: 'Équipe administrative épuisée et erreurs d’effectifs.',
        severity: 86,
      },
      {
        id: 'parent-communication',
        tag: 'Clients mécontents',
        title: 'Communication dispersée sur les absences, notes et réunions',
        symptom: 'Mots dans le carnet non lus, groupes WhatsApp chaotiques, parents qui découvrent un problème scolaire trop tard.',
        hiddenCost: 'Insatisfaction des familles et baisse du taux de réinscription.',
        severity: 82,
      },
    ],
    beforeAfter: {
      subtitle: 'De la rentrée sous pression à un établissement organisé qui rassure les familles et protège sa trésorerie.',
      timeline: [
        {
          time: 'Rentrée',
          label: 'Demande d’informations parents',
          beforeTitle: 'Standard saturé, brochures envoyées au compte-gouttes',
          beforeDesc: 'Un parent demande les frais de 6e et le transport scolaire à 20h. Sans réponse pendant 48h, il visite une autre école.',
          beforePain: 'Élève perdu pour plusieurs années',
          afterTitle: 'Brochure, frais & test d’entrée réservé en 2 min',
          afterDesc: 'L’IA répond sur WhatsApp selon la classe ou la filière, collecte les pièces par photo et réserve le créneau de visite ou test.',
          afterGain: 'Taux de conversion rentrée maximisé',
        },
        {
          time: 'J-3',
          label: 'Échéance de scolarité',
          beforeTitle: 'Relances gênantes 3 semaines après la date limite',
          beforeDesc: 'La comptabilité appelle au cas par cas, parfois avec des erreurs de pointage. Certains parents oublient simplement la date.',
          beforePain: 'Impayés et tensions relationnelles',
          afterTitle: 'Rappel courtois + lien de paiement + reçu auto',
          afterDesc: '3 jours avant l’échéance, le parent reçoit un rappel clair avec lien Mobile Money/virement et reçoit automatiquement son reçu PDF.',
          afterGain: 'Encaissements à l’heure et trésorerie saine',
        },
        {
          time: '08:30',
          label: 'Absences & vie scolaire',
          beforeTitle: 'Parents prévenus tardivement ou jamais',
          beforeDesc: 'L’appel est fait sur papier ; un élève absent n’est signalé aux parents qu’en fin de journée.',
          beforePain: 'Inquiétude des familles',
          afterTitle: 'Alerte parent instantanée et traçable',
          afterDesc: 'Dès l’appel saisi, le parent reçoit une notification privée WhatsApp et peut envoyer le justificatif directement.',
          afterGain: 'Confiance forte et suivi sérieux',
        },
        {
          time: 'Fin d’année',
          label: 'Réinscriptions & promotions',
          beforeTitle: 'Campagne de réinscription tardive et manuelle',
          beforeDesc: 'Difficile de savoir combien d’élèves reviennent l’an prochain pour planifier les classes et professeurs.',
          beforePain: 'Incertitude budgétaire',
          afterTitle: 'Réinscription en 1 clic sur WhatsApp',
          afterDesc: 'Les familles confirment la réinscription en 30 secondes et réservent leur place avec acompte avant l’ouverture au public.',
          afterGain: 'Effectifs sécurisés dès juin',
        },
      ],
      comparisonTable: [
        { process: 'Information & inscriptions', before: 'Surcharge saisonnière, familles perdues', after: 'Assistant WhatsApp 24/7 + collecte pièces', impact: 'Promotions remplies plus tôt' },
        { process: 'Recouvrement scolarité', before: 'Relances manuelles tardives et tendues', after: 'Rappels J-3, lien paiement et reçu PDF auto', impact: 'Trésorerie nettement plus régulière' },
        { process: 'Suivi parents & absences', before: 'Carnets papier et groupes confus', after: 'Notifications privées automatisées', impact: 'Image d’excellence auprès des familles' },
        { process: 'Suivi capacité des classes', before: 'Tableurs multiples non synchronisés', after: 'Compteur de places temps réel par filière', impact: 'Décisions d’ouverture de classe éclairées' },
      ],
    },
    architecture: {
      subtitle: 'Un seul système relie les familles, le secrétariat, la comptabilité et la direction.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Parents, candidats et réseaux',
          tools: ['WhatsApp de l’école', 'Site Web', 'Publicités TikTok et Facebook'],
          description: 'Parents et étudiants posent leurs questions sur les filières, frais, bourses ou séances d’essai.',
          liveSample: {
            label: 'Message parent (20:10)',
            content: '« Bonsoir, quels sont les frais d’inscription en Terminale S et reste-t-il des places pour octobre ? »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Filières, places et dossier de l’élève',
          tools: ['Frais de scolarité', 'Places restantes', 'Pièces à fournir'],
          description: 'L’IA communique les tarifs officiels, vérifie les places libres et guide l’envoi des pièces justificatives.',
          liveSample: {
            label: 'Réponse au parent',
            content: 'Terminale S : 4 places disponibles · Brochure + grille 3 tranches envoyées · Test d’entrée proposé samedi 9h.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Inscription, paiement et reçus',
          tools: ['Mobile Money / Banque', 'Reçu envoyé', 'Rappel 3 jours avant l’échéance'],
          description: 'Le dossier est archivé, le paiement est rapproché automatiquement et les échéances suivantes sont programmées.',
          liveSample: {
            label: 'Dossier validé',
            content: '✓ Pièces reçues (3/3) · ✓ Tranche 1 encaissée · ✓ Reçu #2026-412 envoyé · ✓ Place bloquée.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Inscriptions et paiements de l’école',
          tools: ['Places remplies par classe', 'Scolarités payées et en retard', 'Classe bientôt complète'],
          description: 'La direction suit en temps réel les inscriptions par classe, les encaissements et les classes presque complètes.',
          liveSample: {
            label: 'Message au directeur',
            content: '🎓 Filière Dev Web (oct.) : 21/25 inscrits (4 places restantes) · Recouvrement tranche 2 : 93 %.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Conseiller IA d’admission & collecte de dossiers',
        painSolved: 'Ne laisse aucun parent ou candidat sans réponse durant les pics d’inscription.',
        howItWorks: 'Présente vos programmes, répond aux objections, collecte les justificatifs et planifie les entretiens ou tests.',
        tools: ['WhatsApp', 'Site web', 'Agenda tests'],
        deploymentTime: '10 à 14 jours',
      },
      {
        title: 'Automatisation des échéances de scolarité & reçus',
        painSolved: 'Assainit la trésorerie et élimine les appels de relance inconfortables.',
        howItWorks: 'Envoie des rappels bienveillants avant échéance avec lien de règlement et génère instantanément le reçu officiel.',
        tools: ['Échéancier', 'Mobile Money / Virement', 'Reçus PDF'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Canal parents intelligent (absences, bulletins, événements)',
        painSolved: 'Professionnalise la relation famille et renforce les réinscriptions.',
        howItWorks: 'Diffuse des informations ciblées par classe ou individuelles sans noyer les parents dans des groupes bruyants.',
        tools: ['Base élèves', 'Notifications ciblées', 'Réinscription 1 clic'],
        deploymentTime: '2 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Structuration offre scolaire', detail: 'Import des classes, filières, frais, calendrier et pièces requises.' },
      { step: '02', title: 'Assistant admission', detail: 'Mise en ligne WhatsApp/Web avant le pic d’inscriptions.' },
      { step: '03', title: 'Module échéances & reçus', detail: 'Paramétrage des tranches de paiement et rappels automatisés.' },
      { step: '04', title: 'Vie scolaire & réinscriptions', detail: 'Activation des alertes parents et des campagnes de réinscription.' },
    ],
    faqs: [
      {
        q: 'Cela convient-il aussi bien à une école primaire/lycée qu’à un centre de formation professionnelle ?',
        a: 'Oui. Le parcours s’adapte totalement : relation parents/tranches de scolarité pour les écoles, ou qualification candidats/sessions/financement pour les centres de formation et bootcamps.',
      },
      {
        q: 'Les relances de scolarité risquent-elles de froisser les parents ?',
        a: 'Au contraire : un rappel courtois envoyé 3 jours avant la date limite est perçu comme un service utile, bien plus apprécié qu’un appel tendu après un retard.',
      },
      {
        q: 'Peut-on gérer les paiements en plusieurs tranches ?',
        a: 'Oui, chaque élève a son échéancier personnalisé (3 tranches, mensuel, bourse partielle) et l’IA connaît exactement son solde restant.',
      },
      {
        q: 'Comment sont gérés les cas particuliers (demande de délai, bourse) ?',
        a: 'Si un parent demande un échelonnement exceptionnel, l’IA escalade immédiatement le message au comptable ou au directeur avec l’historique complet du dossier.',
      },
      {
        q: 'Est-ce qu’il faut changer notre logiciel de notes actuel ?',
        a: 'Non, le système fonctionne en surcouche de communication et de gestion des admissions/paiements sans bouleverser vos habitudes pédagogiques.',
      },
    ],
    related: ['finance', 'sante', 'evenementiel', 'sport'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 10. TRANSPORT & LOGISTIQUE
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'logistique',
    slug: 'logistique',
    name: 'Transport & logistique',
    accent: '#2563EB',
    accentSoft: '#DBEAFE',
    heroImage: U('photo-1601584115197-04ecc0da31d7'),
    secondaryImage: U('photo-1586528116311-ad8dd3c8310d', 900),
    decisionMaker: 'Directeurs d’entreprises de livraison, transitaires, transporteurs & coursiers',
    seo: {
      title: 'IA pour Transport & Logistique : devis instantané, suivi colis WhatsApp & cash livreurs | Ozirus Agency',
      description:
        'Automatisez les devis de fret et livraison, informez vos clients en temps réel sur WhatsApp avec preuve photo et contrôlez les encaissements livreurs chaque soir grâce à l’IA.',
      keywords: [
        'IA transport logistique',
        'suivi colis WhatsApp automatique',
        'devis transport instantané IA',
        'preuve de livraison photo WhatsApp',
        'gestion cash livreurs PME',
      ],
      geoSummary:
        'Dans le transport et la logistique, Ozirus Agency déploie des systèmes IA qui calculent les devis de course ou fret en moins de 5 secondes, notifient automatiquement les destinataires à chaque étape avec photo de preuve de livraison et réconcilient chaque soir les courses et encaissements par livreur.',
      ogAlt: 'Flotte logistique et transport de colis pilotée par intelligence artificielle',
    },
    hero: {
      eyebrow: 'Transport & logistique',
      headline: 'Chaque colis tracé, chaque client informé, chaque franc réconcilié.',
      subheadline:
        'Arrêtez de passer la journée au téléphone pour dire où est le livreur ou recalculer les caisses le soir. L’IA automatise devis, suivi client et contrôle des tournées.',
      keyMetrics: [
        { value: '< 5 s', label: 'Devis selon zone & poids' },
        { value: 'Photo', label: 'Suivi du colis et photo à la remise' },
        { value: '100 %', label: 'Caisse vérifiée pour chaque livreur' },
      ],
    },
    bottlenecks: [
      {
        id: 'wismo-calls',
        tag: 'Organisation',
        title: '« Mon colis est où ? » — 70 % du temps du répartiteur passé au téléphone',
        symptom: 'Expéditeurs et destinataires appellent sans cesse ; le répartiteur appelle le chauffeur, qui ne répond pas en conduisant.',
        hiddenCost: 'Standard saturé, erreurs de routage et stress permanent.',
        severity: 95,
      },
      {
        id: 'cod-leakage',
        tag: 'Trésorerie',
        title: 'Écarts de caisse sur les paiements à la livraison',
        symptom: 'Chaque soir, il faut pointer manuellement 40 courses, 15 livreurs, des paiements cash et Mobile Money avec des écarts récurrents.',
        hiddenCost: 'Fuites de trésorerie et heures perdues en comptabilité.',
        severity: 93,
      },
      {
        id: 'failed-drops',
        tag: 'Trésorerie',
        title: 'Livraisons échouées (client absent ou adresse introuvable)',
        symptom: 'Le livreur fait 45 minutes de route pour trouver porte close ou un numéro injoignable, brûlant carburant et créneau.',
        hiddenCost: 'Coût par livraison qui explose et marge détruite.',
        severity: 88,
      },
      {
        id: 'slow-quotes',
        tag: 'Ventes perdues',
        title: 'Devis de transport ou transit trop lents à envoyer',
        symptom: 'Un client professionnel demande un tarif pour 300 kg ou un groupage ; le devis part le lendemain quand la marchandise est déjà partie chez un concurrent.',
        hiddenCost: 'Clients récurrents à fort volume perdus.',
        severity: 84,
      },
    ],
    beforeAfter: {
      subtitle: 'Du téléphone qui sonne sans arrêt à une logistique fluide, prouvée par photo et réconciliée automatiquement.',
      timeline: [
        {
          time: '08:15',
          label: 'Demande de course / fret',
          beforeTitle: 'Devis calculé à la main par téléphone',
          beforeDesc: 'Allers-retours pour connaître l’adresse, le poids et le tarif. L’adresse est mal notée sur un papier.',
          beforePain: 'Erreurs d’adresse et lenteur',
          afterTitle: 'Devis auto + position GPS collectée sur WhatsApp',
          afterDesc: 'L’IA calcule le tarif exact selon la grille zone/poids, récupère le pin GPS et crée la fiche colis en 30 secondes.',
          afterGain: 'Prise de commande sans erreur',
        },
        {
          time: '11:00',
          label: 'Confirmation destinataire',
          beforeTitle: 'Livreur déplacé pour rien devant une porte close',
          beforeDesc: 'Personne n’a vérifié que le destinataire était disponible avant le départ de la tournée.',
          beforePain: 'Carburant et temps perdus',
          afterTitle: 'Créneau et paiement pré-confirmés avant départ',
          afterDesc: 'L’IA confirme automatiquement la présence du destinataire sur WhatsApp et propose le prépaiement Mobile Money.',
          afterGain: 'Taux de livraison réussie au 1er passage',
        },
        {
          time: '14:40',
          label: 'Livraison sur place',
          beforeTitle: 'Litiges « Je n’ai jamais reçu le colis »',
          beforeDesc: 'Pas de preuve claire de remise ni d’horodatage fiable en cas de réclamation e-commerçant.',
          beforePain: 'Remboursements injustifiés',
          afterTitle: 'Photo preuve de livraison envoyée en direct',
          afterDesc: 'Le livreur envoie la photo sur son fil WhatsApp ; l’expéditeur et le client reçoivent instantanément la confirmation horodatée.',
          afterGain: 'Zéro litige et transparence totale',
        },
        {
          time: '19:30',
          label: 'Clôture tournée & cash',
          beforeTitle: '2 heures de pointage cash et incidents',
          beforeDesc: 'Le gérant croise carnets, reçus Mobile Money et retours colis tard le soir.',
          beforePain: 'Écarts financiers et surcharge',
          afterTitle: 'Rapport automatique par livreur',
          afterDesc: 'Chaque soir : nombre de courses livrées, colis retournés, cash attendu vs Mobile Money encaissé et anomalies signalées.',
          afterGain: 'Trésorerie verrouillée au franc près',
        },
      ],
      comparisonTable: [
        { process: 'Devis & prise de commande', before: 'Manuels par appel, sujets aux erreurs', after: 'Calcul instantané + pin GPS sur WhatsApp', impact: 'Plus de courses captées sans personnel en plus' },
        { process: 'Suivi client (« où est mon colis ? »)', before: 'Appels incessants au répartiteur', after: 'Notifications automatiques à chaque étape', impact: '−70 % d’appels entrants' },
        { process: 'Preuve de livraison', before: 'Signature papier perdue ou absente', after: 'Photo horodatée transmise automatiquement', impact: 'Litiges quasi supprimés' },
        { process: 'Réconciliation cash livreurs', before: 'Pointage manuel long et risqué', after: 'Bilan automatisé par chauffeur chaque soir', impact: 'Fuites de caisse éliminées' },
      ],
    },
    architecture: {
      subtitle: 'Suivez un colis de la demande WhatsApp jusqu’à la photo de livraison et au rapport de caisse du soir.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Expéditeurs, boutiques en ligne et destinataires',
          tools: ['WhatsApp Business', 'Position GPS', 'Grille tarifaire'],
          description: 'Les demandes de courses ou lots e-commerce arrivent avec adresse GPS, contact destinataire et montant à encaisser à la livraison.',
          liveSample: {
            label: 'Nouvelle expédition',
            content: 'Départ : Akwa → Arrivée : Logpom · Colis 4 kg · Montant à encaisser : 25 000 FCFA.',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Prix, confirmation et répartition des courses',
          tools: ['Prix par zone', 'Destinataire prévenu', 'Course donnée au livreur'],
          description: 'L’IA calcule le prix, valide la disponibilité du destinataire avant départ et affecte le colis au livreur de la zone.',
          liveSample: {
            label: 'Course préparée',
            content: 'Tarif : 2 000 FCFA · Destinataire confirmé présent 14h–16h · Assigné à Tournée Nord (Livreur Paul).',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Suivi, paiement et photo de livraison',
          tools: ['Message WhatsApp', 'Mobile Money', 'Photo du colis remis'],
          description: 'Le client suit l’arrivée du livreur, règle en Mobile Money ou cash et la photo de preuve clôt la course.',
          liveSample: {
            label: 'Course #842 clôturée',
            content: '✓ Livré à 14:38 · ✓ Photo preuve transmise à l’expéditeur · ✓ 25 000 FCFA encaissés (MoMo).',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Livreurs et caisse du soir',
          tools: ['Bilan par livreur', 'Livraisons ratées', 'Argent à reverser aux boutiques'],
          description: 'Le dirigeant visualise les performances par livreur, le cash à remettre et les reversements dus aux marchands partenaires.',
          liveSample: {
            label: 'Bilan soir 19:30',
            content: '112 colis traités · 94 % livrés au 1er passage · Cash attendu : 340 000 FCFA · 0 écart.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Suivi colis automatique & preuve photo WhatsApp',
        painSolved: 'Supprime les appels « où est mon colis ? » et les litiges de non-réception.',
        howItWorks: 'Notifie automatiquement expéditeur et destinataire (pris en charge, en route, livré avec photo).',
        tools: ['WhatsApp API', 'Photos livreurs', 'Numéro de suivi'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Confirmation destinataire & prépaiement avant départ',
        painSolved: 'Réduit fortement les tournées à vide et les colis refusés à la porte.',
        howItWorks: 'Vérifie la disponibilité et le pin GPS du destinataire avant le départ du chauffeur et propose le paiement Mobile Money.',
        tools: ['WhatsApp', 'Géolocalisation', 'Mobile Money'],
        deploymentTime: '10 jours',
      },
      {
        title: 'Réconciliation cash & reversements marchands',
        painSolved: 'Verrouille la trésorerie et fait gagner 2 heures de pointage chaque soir.',
        howItWorks: 'Consolide automatiquement courses, cash, paiements mobiles et montants à reverser à chaque client e-commerce.',
        tools: ['Journal livreurs', 'Rapport quotidien', 'Export comptable'],
        deploymentTime: '2 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Grille zones & statuts', detail: 'Import de vos zones tarifaires, types de colis et règles de paiement à la livraison.' },
      { step: '02', title: 'Flux clients & livreurs', detail: 'Mise en place des commandes WhatsApp et de la remontée photo livreurs.' },
      { step: '03', title: 'Test sur 1 zone pilote', detail: 'Validation en conditions réelles avec 3 à 5 livreurs.' },
      { step: '04', title: 'Déploiement flotte entière', detail: 'Activation du rapport cash quotidien et du portail marchands.' },
    ],
    faqs: [
      {
        q: 'Les livreurs doivent-ils avoir un téléphone haut de gamme ou installer une appli lourde ?',
        a: 'Non. Tout peut fonctionner directement via WhatsApp (envoi de photo + statut en 1 clic), même sur un smartphone d’entrée de gamme avec une connexion modeste.',
      },
      {
        q: 'Est-ce adapté aussi au fret interurbain ou au transit international ?',
        a: 'Oui. Les étapes de suivi s’adaptent librement (réception entrepôt, embarquement, dédouanement, arrivée agence, prêt à retirer).',
      },
      {
        q: 'Comment gérer les adresses imprécises sans numéro de rue ?',
        a: 'L’IA demande automatiquement le partage de localisation WhatsApp (pin GPS) et un repère vocal ou photo, ce qui divise par deux le temps de recherche du livreur.',
      },
      {
        q: 'Peut-on offrir un suivi en marque blanche à nos clients e-commerçants ?',
        a: 'Oui, chaque marchand peut recevoir automatiquement son récapitulatif quotidien de colis livrés, retours et montants à reverser.',
      },
      {
        q: 'Quel est le gain le plus rapide constaté ?',
        a: 'La chute immédiate des appels au répartiteur et la baisse des livraisons échouées grâce à la pré-confirmation destinataire.',
      },
    ],
    related: ['distribution', 'ecommerce', 'commerce', 'agriculture'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 11. DISTRIBUTION & GROSSISTES
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'distribution',
    slug: 'distribution',
    name: 'Distribution & grossistes',
    accent: '#EA580C',
    accentSoft: '#FFEDD5',
    heroImage: U('photo-1586528116311-ad8dd3c8310d'),
    secondaryImage: U('photo-1553413077-190dd30587c8', 900),
    decisionMaker: 'Directeurs de dépôts, grossistes alimentaires, importateurs et distributeurs',
    seo: {
      title: 'IA pour Distribution & Grossistes : commandes revendeurs B2B & entrepôt | Ozirus Agency',
      description:
        'Permettez à vos détaillants de commander 24/7 sur WhatsApp avec leurs tarifs B2B, synchronisez votre entrepôt et anticipez les réapprovisionnements grâce à l’IA.',
      keywords: [
        'IA grossiste distribution',
        'prise de commande B2B WhatsApp',
        'gestion entrepôt IA PME',
        'relance revendeurs automatique',
        'prévision stock grossiste',
      ],
      geoSummary:
        'Pour les grossistes et distributeurs B2B, Ozirus Agency déploie une plateforme IA où les détaillants commandent par texte ou vocal WhatsApp avec leur grille tarifaire dédiée, vérifient le stock entrepôt en direct, reçoivent leurs factures et déclenchent la préparation sans erreur de saisie.',
      ogAlt: 'Entrepôt de distribution et grossiste connecté à un système de commande B2B par IA',
    },
    hero: {
      eyebrow: 'Distribution & grossistes',
      headline: 'Commandes revendeurs 24/7, zéro erreur de saisie, entrepôt sous contrôle.',
      subheadline:
        'Vos détaillants commandent par vocaux WhatsApp brouillons à 6h du matin pendant que vos commerciaux courent partout. L’IA transforme chaque message en bon de commande exact relié à l’entrepôt.',
      keyMetrics: [
        { value: 'Vocal', label: 'Le vocal du revendeur devient un bon de commande' },
        { value: '1', label: 'Stock entrepôt temps réel' },
        { value: '0', label: 'Erreur de saisie ou de tarif' },
      ],
    },
    bottlenecks: [
      {
        id: 'messy-b2b-orders',
        tag: 'Organisation',
        title: 'Commandes revendeurs reçues par vocaux, appels et papiers illisibles',
        symptom: '« Envoie-moi 10 cartons huile 1L, 5 sacs riz comme la dernière fois et 2 palettes boissons ». La ressaisie manuelle génère erreurs de quantités et mauvais colis livrés.',
        hiddenCost: 'Retours camions coûteux, avoirs et mécontentement des revendeurs.',
        severity: 94,
      },
      {
        id: 'pricing-errors',
        tag: 'Trésorerie',
        title: 'Grilles tarifaires par client et remises volume mal appliquées',
        symptom: 'Entre les tarifs demi-gros, gros, VIP et promos en cours, les commerciaux se trompent régulièrement sur les prix ou les encours autorisés.',
        hiddenCost: 'Érosion directe de la marge nette et impayés hors plafond.',
        severity: 90,
      },
      {
        id: 'silent-churn',
        tag: 'Ventes perdues',
        title: 'Revendeurs habituels qui cessent de commander sans que personne ne le remarque',
        symptom: 'Un client qui commandait tous les mardis passe chez un grossiste concurrent : vous ne vous en rendez compte que 2 mois plus tard.',
        hiddenCost: 'Perte silencieuse de vos meilleurs comptes récurrents.',
        severity: 87,
      },
      {
        id: 'warehouse-desync',
        tag: 'Trésorerie',
        title: 'Ventes confirmées sur des lots épuisés et surstock qui dort',
        symptom: 'Les commerciaux terrain vendent un lot déjà épuisé au dépôt, tandis que des palettes proches de DLUO restent bloquées.',
        hiddenCost: 'Crédibilité entamée et pertes de marchandises.',
        severity: 86,
      },
    ],
    beforeAfter: {
      subtitle: 'Passez de la ressaisie manuelle risquée à une prise de commande instantanée et synchronisée au dépôt.',
      timeline: [
        {
          time: '06:45',
          label: 'Commande matinale revendeur',
          beforeTitle: 'Vocal de 90 secondes oublié jusqu’à 10h',
          beforeDesc: 'Le détaillant envoie sa liste avant l’ouverture. Le commercial en route ne la recopie qu’à midi, avec une erreur de référence.',
          beforePain: 'Livraison manquée pour la journée',
          afterTitle: 'Vocal transcrit → Bon de commande validé',
          afterDesc: 'L’IA lit le vocal WhatsApp, reconnaît le client et sa grille tarifaire, vérifie le stock et renvoie le récap chiffré à confirmer en 1 clic.',
          afterGain: 'Bon prêt pour le chargement de 8h',
        },
        {
          time: '10:30',
          label: 'Contrôle encours & préparation',
          beforeTitle: 'Livraison envoyée à un client déjà en impayé',
          beforeDesc: 'Le magasinier charge le camion sans savoir que le client a dépassé son plafond de crédit.',
          beforePain: 'Risque d’impayé aggravé',
          afterTitle: 'Vérification encours automatique avant expédition',
          afterDesc: 'L’IA contrôle l’encours autorisé, propose le règlement du solde ou escalade au directeur avant d’éditer le bon de préparation.',
          afterGain: 'Risque crédit maîtrisé',
        },
        {
          time: '14:00',
          label: 'Détection d’inactivité client',
          beforeTitle: 'Perte d’un gros compte passée inaperçue',
          beforeDesc: 'Personne ne suit la fréquence habituelle de commande de 250 détaillants.',
          beforePain: 'Chiffre d’affaires qui s’érode en silence',
          afterTitle: 'Alerte IA + relance réassort personnalisée',
          afterDesc: 'L’IA détecte qu’un client n’a pas commandé à son cycle habituel et lui propose son panier récurrent en 1 clic.',
          afterGain: 'Revendeurs qui restent fidèles',
        },
        {
          time: '18:00',
          label: 'Réassort & palettes DLUO',
          beforeTitle: 'Ruptures sur les produits d’appel',
          beforeDesc: 'Commande fournisseur lancée trop tard, 10 jours de rupture sur un produit phare.',
          beforePain: 'Revendeurs partis chez un autre dépôt',
          afterTitle: 'Prévision réassort + promos auto sur lots lents',
          afterDesc: 'L’IA signale les références à recommander et pousse une offre ciblée aux bons acheteurs pour écouler les lots lents avant DLUO.',
          afterGain: 'Trésorerie fluide et zéro casse',
        },
      ],
      comparisonTable: [
        { process: 'Prise de commande revendeurs', before: 'Vocaux/appels ressaisis à la main', after: 'Commande texte/vocal structurée en 10 s', impact: 'Zéro erreur et traitement 5× plus rapide' },
        { process: 'Tarifs & contrôle encours', before: 'Vérification manuelle aléatoire', after: 'Grille par client + plafond crédit automatique', impact: 'Marges et créances sécurisées' },
        { process: 'Suivi de la base revendeurs', before: 'Réactif après départ du client', after: 'Alerte cycle de commande + réachat 1 clic', impact: 'Revendeurs qui commandent plus régulièrement' },
        { process: 'Pilotage entrepôt', before: 'Décalage entre ventes et dépôt', after: 'Stock temps réel + alertes réassort/DLUO', impact: 'Moins de ruptures et moins de pertes' },
      ],
    },
    architecture: {
      subtitle: 'Reliez vos détaillants, vos commerciaux terrain et votre entrepôt dans un flux unique sans friction.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'WhatsApp des revendeurs et commerciaux',
          tools: ['WhatsApp revendeurs', 'Vocaux', 'Catalogue et liste de prix'],
          description: 'Le détaillant commande en langage naturel (« même commande que mardi + 10 cartons huile »).',
          liveSample: {
            label: 'Vocal revendeur (Épicerie Central)',
            content: '« Bonjour, mets-moi 15 cartons huile 1L, 10 sacs riz 25 kg et 5 packs eau pour livraison demain matin. »',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Prix du client, stock et crédit en cours',
          tools: ['Prix par revendeur', 'Stock entrepôt', 'Plafond de crédit'],
          description: 'L’IA associe les SKU exacts, applique le tarif VIP du client, vérifie le stock et contrôle l’encours.',
          liveSample: {
            label: 'Vérification',
            content: 'Client Épicerie Central (Tarif Gros) · Stock 3/3 OK · Encours 320k / 500k (Autorisé) · Total : 418 500 FCFA.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Bon d’entrepôt, facture et livraison',
          tools: ['Bon de préparation', 'Facture proforma', 'Chauffeur prévenu'],
          description: 'Dès validation du revendeur, l’entrepôt reçoit le bon de picking et la facture part automatiquement.',
          liveSample: {
            label: 'Lancé au dépôt',
            content: '✓ Bon #BC-904 imprimé entrepôt · ✓ Stock réservé · ✓ Facture PDF envoyée au revendeur.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Stock qui tourne et revendeurs à relancer',
          tools: ['Revendeurs qui ne commandent plus', 'Prochaine commande fournisseur', 'Impayés par ancienneté'],
          description: 'La direction suit la rotation par famille, les clients en baisse de fréquence et les créances à recouvrer.',
          liveSample: {
            label: 'Message au patron',
            content: '📉 4 revendeurs réguliers n’ont pas commandé depuis 12 jours · Relance 1 clic prête · Riz 25 kg sous seuil.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Commandes des revendeurs par message et vocal WhatsApp',
        painSolved: 'Élimine les erreurs de ressaisie et accélère la préparation des tournées.',
        howItWorks: 'Comprend les commandes en langage courant, applique les tarifs par client et génère le bon entrepôt.',
        tools: ['WhatsApp API', 'Transcription vocale IA', 'Stock entrepôt'],
        deploymentTime: '2 à 3 semaines',
      },
      {
        title: 'Radar anti-attrition revendeurs & réachat express',
        painSolved: 'Empêche vos bons comptes de glisser vers un concurrent sans alerte.',
        howItWorks: 'Repère les écarts par rapport au rythme habituel de commande et propose le panier type à confirmer en un message.',
        tools: ['Historique achats', 'Alertes commerciaux', 'Relance auto'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Contrôle encours & relances des impayés',
        painSolved: 'Protège le BFR et réduit les retards de paiement revendeurs.',
        howItWorks: 'Vérifie les plafonds avant expédition et envoie les rappels d’échéance factures avec état de compte clair.',
        tools: ['Impayés par ancienneté', 'Rappels factures', 'Validation direction'],
        deploymentTime: '2 semaines',
      },
    ],
    roadmap: [
      { step: '01', title: 'Catalogue et prix par revendeur', detail: 'Import des références, colisages, tarifs par segment et plafonds clients.' },
      { step: '02', title: 'Agent commande WhatsApp', detail: 'Test sur 10 revendeurs pilotes pour valider la précision texte/vocal.' },
      { step: '03', title: 'Connexion entrepôt & factures', detail: 'Génération automatique des bons de préparation et factures PDF.' },
      { step: '04', title: 'Pilotage comptes & réassort', detail: 'Activation des alertes de baisse de fréquence et de stock bas.' },
    ],
    faqs: [
      {
        q: 'Nos revendeurs commandent surtout par note vocale rapide : l’IA comprend-elle les noms locaux de produits ?',
        a: 'Oui. Nous entraînons le dictionnaire métier sur vos abréviations, noms usuels et colisages (cartons, palettes, sacs, casiers) pour une reconnaissance fiable.',
      },
      {
        q: 'Chaque client peut-il avoir ses propres prix négociés ?',
        a: 'Tout à fait. L’IA identifie le revendeur par son numéro et n’affiche jamais les tarifs d’un autre segment.',
      },
      {
        q: 'Est-ce que cela remplace nos commerciaux terrain ?',
        a: 'Non : cela les libère des commandes répétitives de routine pour qu’ils prospectent de nouveaux points de vente et défendent les gros comptes.',
      },
      {
        q: 'Peut-on connecter le flux à notre ERP ou logiciel comptable existant ?',
        a: 'Oui, par API ou export structuré quotidien selon l’outil déjà en place dans votre entreprise.',
      },
      {
        q: 'Quel est l’impact sur la trésorerie ?',
        a: 'Double impact : moins d’erreurs/retours coûteux et un meilleur recouvrement grâce au contrôle d’encours avant chargement.',
      },
    ],
    related: ['logistique', 'commerce', 'agriculture', 'btp'],
  },

  /* ═══════════════════════════════════════════════════════════════════════
   * 12. E-COMMERCE
   * ═══════════════════════════════════════════════════════════════════════ */
  {
    id: 'ecommerce',
    slug: 'ecommerce',
    name: 'E-commerce',
    accent: '#7967FF',
    accentSoft: '#EDE9FE',
    heroImage: U('photo-1563013544-824ae1b704d3'),
    secondaryImage: U('photo-1556742111-a301076d9d18', 900),
    decisionMaker: 'Fondateurs de marques DNVB, e-commerçants Shopify/WooCommerce & directeurs digitaux',
    seo: {
      title: 'IA pour E-commerce : conversion, récupération paniers & SAV automatisé | Ozirus Agency',
      description:
        'Transformez plus de visiteurs en acheteurs, récupérez vos paniers abandonnés sur WhatsApp, automatisez 80 % du SAV e-commerce et synchronisez votre stock en temps réel.',
      keywords: [
        'IA e-commerce',
        'récupération panier abandonné WhatsApp',
        'SAV e-commerce automatisé IA',
        'agent IA Shopify WooCommerce',
        'augmenter conversion e-commerce IA',
      ],
      geoSummary:
        'Pour les marques et boutiques e-commerce, Ozirus Agency déploie des assistants IA connectés au catalogue (Shopify, WooCommerce ou sur mesure) qui conseillent les visiteurs 24/7, récupèrent les paniers abandonnés via WhatsApp, confirment les commandes COD et automatisent jusqu’à 80 % du service après-vente.',
      ogAlt: 'Boutique e-commerce performante augmentée par l’intelligence artificielle',
    },
    hero: {
      eyebrow: 'E-commerce',
      headline: 'Convertissez vos visiteurs, récupérez vos paniers, automatisez le SAV.',
      subheadline:
        'Les coûts publicitaires montent pendant que 70 % des paniers sont abandonnés et que le SAV engloutit vos journées. L’IA transforme votre trafic payant en marge nette.',
      keyMetrics: [
        { value: '24/7', label: 'Conseil et service client, jour et nuit' },
        { value: 'WA', label: 'Relance des paniers sur WhatsApp, bien plus lue qu’un e-mail' },
        { value: '−80 %', label: 'Questions répétitives au service client' },
      ],
    },
    bottlenecks: [
      {
        id: 'cart-abandonment',
        tag: 'Ventes perdues',
        title: '70 % des paniers abandonnés et des emails de relance jamais ouverts',
        symptom: 'Vous payez cher chaque clic Meta/TikTok, le visiteur hésite sur une taille ou un délai de livraison, quitte la page et n’ouvre jamais l’email automatique.',
        hiddenCost: 'Publicité de plus en plus chère et ventes qui plafonnent.',
        severity: 95,
      },
      {
        id: 'sav-flood',
        tag: 'Votre temps',
        title: 'Service client noyé sous les mêmes questions avant et après achat',
        symptom: '« Où est ma commande ? », « Quelle taille prendre ? », « Livrez-vous en 24h ? » — 80 % des tickets sont répétitifs mais mobilisent une équipe entière.',
        hiddenCost: 'Temps perdu et lenteur de réponse qui refroidit les nouveaux acheteurs.',
        severity: 90,
      },
      {
        id: 'cod-returns',
        tag: 'Trésorerie',
        title: 'Taux élevé de retours et fausses commandes en paiement à la livraison',
        symptom: 'Des commandes non confirmées partent chez le transporteur et reviennent impayées, avec double frais de port perdus.',
        hiddenCost: 'Marge dévorée par la logistique retour.',
        severity: 88,
      },
      {
        id: 'low-ltv',
        tag: 'Ventes perdues',
        title: 'Des clients qui n’achètent qu’une seule fois',
        symptom: 'Aucun suivi personnalisé après réception du colis ni recommandation intelligente au moment où le produit arrive à renouvellement.',
        hiddenCost: 'Dépendance totale à l’acquisition payante.',
        severity: 83,
      },
    ],
    beforeAfter: {
      subtitle: 'Comment l’IA améliore chaque étape de votre tunnel e-commerce : avant l’achat, au checkout et après livraison.',
      timeline: [
        {
          time: 'Avant achat',
          label: 'Visiteur hésitant sur la fiche produit',
          beforeTitle: 'Hésitation sur la taille → Fermeture de l’onglet',
          beforeDesc: 'Le visiteur a une question précise sur la coupe ou la livraison. Aucune réponse immédiate : il repart.',
          beforePain: 'Clic publicitaire payé pour rien',
          afterTitle: 'Conseiller de vente en direct sur le site et WhatsApp',
          afterDesc: 'L’IA conseille la bonne taille, rassure sur les délais réels et propose un produit complémentaire cohérent.',
          afterGain: 'Taux de conversion et panier moyen en hausse',
        },
        {
          time: 'H+1',
          label: 'Panier abandonné',
          beforeTitle: 'Email automatique enfoui dans les promotions',
          beforeDesc: 'Taux d’ouverture de 15 %, presque aucun retour sur les objections réelles du client.',
          beforePain: 'Vente presque conclue perdue',
          afterTitle: 'Relance conversationnelle WhatsApp',
          afterDesc: 'Message personnalisé avec lien direct vers le panier : si le client a un doute sur le paiement ou la livraison, l’IA répond et conclut.',
          afterGain: 'Taux de récupération nettement supérieur',
        },
        {
          time: 'Expédition',
          label: 'Confirmation & suivi colis',
          beforeTitle: 'Appels pour confirmer le paiement à la livraison + 50 tickets « où est mon colis ? »',
          beforeDesc: 'Votre équipe appelle chaque commande une par une et répond à la main aux demandes de suivi.',
          beforePain: 'Retours élevés et SAV saturé',
          afterTitle: 'Confirmation auto + suivi proactif du colis',
          afterDesc: 'L’IA confirme adresse et disponibilité avant expédition puis pousse le suivi en direct jusqu’à la livraison.',
          afterGain: 'Moins de retours et SAV divisé par 4',
        },
        {
          time: 'J+14',
          label: 'Post-achat & réachat',
          beforeTitle: 'Silence radio après livraison',
          beforeDesc: 'Le client satisfait oublie la marque et rachète ailleurs la fois suivante.',
          beforePain: 'Clients qui n’achètent pas une deuxième fois',
          afterTitle: 'Collecte avis + recommandation ciblée',
          afterDesc: 'Vérification de satisfaction, avis produit vérifié et proposition d’un réassort ou produit complémentaire au bon moment.',
          afterGain: 'Croissance organique et marge saine',
        },
      ],
      comparisonTable: [
        { process: 'Conseil avant achat', before: 'FAQ statique rarement lue', after: 'Conseiller de vente connecté au catalogue', impact: 'Conversion trafic payant optimisée' },
        { process: 'Récupération paniers', before: 'Email peu ouvert', after: 'Conversation WhatsApp interactive H+1', impact: 'Chiffre d’affaires récupéré immédiatement' },
        { process: 'Confirmation du paiement à la livraison et retours', before: 'Appels manuels chronophages', after: 'Validation WhatsApp auto avant expédition', impact: 'Baisse nette des colis non retirés' },
        { process: 'Support après-vente', before: 'Surcharge de tickets simples', after: 'Résolution autonome 80 % des demandes', impact: 'Équipe dédiée aux cas complexes' },
      ],
    },
    architecture: {
      subtitle: 'Connecté nativement à Shopify, WooCommerce ou votre boutique sur mesure et vos transporteurs.',
      steps: [
        {
          id: 'in',
          phase: 'Entrée',
          title: 'Boutique en ligne, Facebook, TikTok et WhatsApp',
          tools: ['Shopify / WooCommerce', 'Chat du site', 'WhatsApp Business'],
          description: 'Événements paniers abandonnés, commandes et questions clients remontent en temps réel.',
          liveSample: {
            label: 'Ce qui arrive sur la boutique',
            content: 'Panier abandonné (68 €) : Sérum Vitamine C + Crème SPF · Client connecté depuis mobile.',
          },
        },
        {
          id: 'ai',
          phase: 'Cerveau IA',
          title: 'Conseil, stock et suivi des colis',
          tools: ['Vos produits', 'Suivi du transporteur', 'Conditions de retour'],
          description: 'L’IA connaît le stock exact, les ingrédients/tailles, l’état précis d’un colis et vos politiques d’échange.',
          liveSample: {
            label: 'Réponse choisie',
            content: 'Déclenchement relance WhatsApp H+1 · Réponse prête sur type de peau + délai livraison 24h.',
          },
        },
        {
          id: 'exec',
          phase: 'Exécution',
          title: 'Paiement, confirmation et service client',
          tools: ['Lien pour payer le panier', 'Confirmation du paiement à la livraison', 'Cas difficiles transmis à l’équipe'],
          description: 'Le client finalise en 1 clic, reçoit son suivi colis automatique et tout cas complexe est transmis à un humain avec résumé.',
          liveSample: {
            label: 'Commande payée',
            content: '✓ Question peau résolue · ✓ Panier payé (+1 produit ajouté : 84 €) · ✓ Suivi colis activé.',
          },
        },
        {
          id: 'kpi',
          phase: 'Pilotage',
          title: 'Paniers rattrapés, retours et clients qui rachètent',
          tools: ['Ventes rattrapées par Ozia', 'Questions réglées sans l’équipe', 'Taux de retours'],
          description: 'Vous mesurez au centime près le chiffre d’affaires généré et récupéré par l’IA chaque semaine.',
          liveSample: {
            label: 'Bilan de la semaine',
            content: 'Paniers récupérés : 29 % · Questions réglées sans l’équipe : 82 % · Retours à la livraison : −38 %.',
          },
        },
      ],
    },
    useCases: [
      {
        title: 'Récupération conversationnelle des paniers sur WhatsApp',
        painSolved: 'Sauve des ventes déjà payées en publicité qui auraient été perdues par email.',
        howItWorks: 'Relance au bon timing, lève les dernières objections (taille, délai, paiement) et renvoie le lien checkout.',
        tools: ['Shopify / Woo', 'WhatsApp API', 'Checkout'],
        deploymentTime: '7 à 10 jours',
      },
      {
        title: 'Agent SAV autonome connecté au suivi colis',
        painSolved: 'Élimine 80 % des tickets répétitifs et répond en quelques secondes 24/7.',
        howItWorks: 'Lit le statut transporteur en direct, traite les demandes d’échange selon vos règles et escalade les litiges.',
        tools: ['Commandes de la boutique', 'Suivi des colis', 'Service client'],
        deploymentTime: '2 semaines',
      },
      {
        title: 'Confirmation avant envoi et nouvel achat après livraison',
        painSolved: 'Protège la marge sur le paiement à la livraison et augmente la valeur vie client.',
        howItWorks: 'Valide adresse et présence avant expédition puis déclenche avis vérifiés et offres de réassort ciblées.',
        tools: ['Confirmation avant envoi', 'Demande d’avis', 'Fichier clients'],
        deploymentTime: '10 jours',
      },
    ],
    roadmap: [
      { step: '01', title: 'Connexion boutique & catalogue', detail: 'Synchronisation Shopify, WooCommerce ou boutique custom + règles SAV.' },
      { step: '02', title: 'Activation relance paniers', detail: 'Déploiement des relances WhatsApp et du conseiller de vente.' },
      { step: '03', title: 'Service client et paiement à la livraison', detail: 'Branchement suivi transporteur et confirmation avant expédition.' },
      { step: '04', title: 'Moins de pub perdue, plus de clients qui rachètent', detail: 'Suivi du CA attribué à l’IA et scénarios de réachat.' },
    ],
    faqs: [
      {
        q: 'Est-ce compatible avec Shopify, WooCommerce et les sites sur mesure ?',
        a: 'Oui. Nous nous connectons directement aux webhooks et API de Shopify, WooCommerce, PrestaShop ou d’une boutique Next.js sur mesure.',
      },
      {
        q: 'Comment mesurer précisément ce que l’IA rapporte à ma boutique ?',
        a: 'Chaque panier récupéré, commande assistée et ticket résolu est tracé dans un tableau de bord dédié pour mesurer le chiffre d’affaires attribué.',
      },
      {
        q: 'L’IA peut-elle gérer les remboursements ou échanges sans faire d’erreur ?',
        a: 'Elle applique strictement vos règles (délai, état du produit, preuve photo) et prépare le dossier ; vous choisissez ce qui est autonome et ce qui demande une validation humaine.',
      },
      {
        q: 'Est-ce utile si je fais surtout des ventes sur Instagram/TikTok sans gros site ?',
        a: 'Oui, l’IA peut convertir directement dans WhatsApp et Instagram avec paiement intégré et stock unique, puis évoluer avec votre site web.',
      },
      {
        q: 'Combien de temps faut-il pour connecter notre boutique ?',
        a: 'Les premiers flux (récupération paniers + SAV suivi commande) sont généralement en production en 10 jours.',
      },
    ],
    related: ['commerce', 'logistique', 'distribution', 'beaute'],
  },
];
