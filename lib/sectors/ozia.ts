/**
 * Récit « hors Afrique » de chaque secteur (pages /secteurs/[slug]) : là où le visiteur africain voit une
 * conversation WhatsApp (whatsapp.ts), le visiteur d'ailleurs voit le récap qu'Ozia (l'IA d'Ozirus) lui
 * présente le matin : ce qui est arrivé par e-mail, site, téléphone, agenda, avis, paiements, et ce qu'elle
 * en a fait. Une seule ligne attend la décision du dirigeant (`validate`). Noms fictifs, montants en euros.
 */

export type OpsChannel = 'mail' | 'site' | 'appel' | 'agenda' | 'avis' | 'paiement' | 'doc' | 'stock' | 'sms';

export type OpsEvent = {
  at: string;
  channel: OpsChannel;
  /** Ce qui est arrivé. */
  title: string;
  /** Ce qu'Ozia en a fait. */
  did: string;
  /** Montant encaissé, en euros. */
  amount?: number;
  /** Action qui attend le dirigeant (bouton « Valider »). */
  validate?: string;
};

export type OpsStory = {
  business: string;
  /** Prénom du dirigeant, salué dans le récap. */
  owner: string;
  who: string;
  scene: string;
  /** Période couverte par le récap. */
  since: string;
  events: OpsEvent[];
  outcome: string;
  features: { title: string; text: string }[];
  /** Outils déjà en place chez ce type d'entreprise. */
  tools: string[];
};

export const OPS_STORIES: Record<string, OpsStory> = {
  commerce: {
    business: 'Maison Lune', owner: 'Claire',
    who: 'Claire, concept store à Nantes',
    scene: 'Lundi, 8 h. La boutique a fermé samedi soir, mais le site, la boîte mail et les avis ont tourné tout le week-end.',
    since: 'Depuis samedi soir',
    events: [
      { at: 'Sam. 21:14', channel: 'site', title: 'Commande en ligne · pull mérinos S', did: 'Stock réservé, colis préparé', amount: 89 },
      { at: 'Sam. 22:40', channel: 'mail', title: '« Le sac existe en noir ? »', did: 'Réponse avec photo et lien : commandé', amount: 145 },
      { at: 'Dim. 10:05', channel: 'avis', title: 'Avis Google 5 étoiles', did: 'Réponse personnalisée publiée' },
      { at: 'Dim. 18:20', channel: 'mail', title: 'Échange de taille', did: 'Étiquette retour envoyée, échange créé' },
      { at: 'Lun. 07:30', channel: 'stock', title: 'Bougie Figuier : 3 restantes', did: 'Bon de commande fournisseur prêt', validate: 'Envoyer le bon à Atelier Cire' },
    ],
    outcome: '234 € encaissés pendant la fermeture, les clientes ont eu leur réponse, et il vous reste une commande fournisseur à valider.',
    features: [
      { title: 'Boutique et site synchronisés', text: 'Une vente en caisse ou en ligne met à jour le même stock ; plus de pull vendu deux fois.' },
      { title: 'Réponses clients le soir', text: 'Questions par e-mail, chat du site ou Instagram : réponse en minutes, avec le vrai stock.' },
      { title: 'Réassort anticipé', text: 'Ozia repère les ruptures à venir et prépare le bon ; vous validez d’un clic.' },
    ],
    tools: ['Shopify ou WooCommerce', 'votre caisse', 'Gmail ou Outlook', 'Google Business', 'Stripe'],
  },
  restaurant: {
    business: 'Le Comptoir des Halles', owner: 'Thomas',
    who: 'Thomas, bistrot de 60 couverts à Lyon',
    scene: '9 h, avant la mise en place. Hier soir, en plein service, personne n’a pu décrocher ni lire les mails.',
    since: 'Depuis hier soir',
    events: [
      { at: '23:10', channel: 'site', title: 'Réservation 6 pers. · samedi 20 h', did: 'Table 12 bloquée, allergie arachide notée' },
      { at: '07:45', channel: 'appel', title: 'Messagerie : « on sera 4, pas 2 »', did: 'Transcrit, réservation modifiée, SMS envoyé' },
      { at: '08:20', channel: 'paiement', title: 'Acompte privatisation vendredi', did: 'Lien de paiement réglé', amount: 300 },
      { at: '08:40', channel: 'stock', title: 'Bavette : 4 kg pour le week-end', did: 'Commande fournisseur ajoutée pour demain' },
      { at: '08:55', channel: 'avis', title: 'Avis 3 étoiles : « attente longue »', did: 'Réponse rédigée', validate: 'Publier la réponse' },
    ],
    outcome: 'Samedi est complet, la privatisation est payée, la viande est commandée ; il reste un avis à relire.',
    features: [
      { title: 'Un seul planning', text: 'Réservations du site, de Google et du téléphone arrivent au même endroit, avec allergies et occasions.' },
      { title: 'Messagerie transcrite', text: 'Les messages vocaux laissés pendant le service sont lus, traités et confirmés par SMS.' },
      { title: 'Acomptes et no-show', text: 'Groupes et privatisations réglés d’avance ; les tables fantômes disparaissent.' },
    ],
    tools: ['Zenchef ou TheFork', 'Google Business', 'votre caisse', 'Stripe', 'vos fournisseurs'],
  },
  beaute: {
    business: 'Atelier Sève', owner: 'Inès',
    who: 'Inès, salon de coiffure à Bordeaux',
    scene: '8 h 30. Le premier client arrive à 9 h ; pendant la nuit, l’agenda a bougé trois fois.',
    since: 'Depuis hier soir',
    events: [
      { at: '22:05', channel: 'site', title: 'RDV balayage · samedi 10 h', did: 'Créneau de 2 h 30 réservé, carte enregistrée' },
      { at: '07:30', channel: 'sms', title: 'Léa annule son 14 h', did: 'Créneau repris par Marion, liste d’attente' },
      { at: '08:10', channel: 'mail', title: '« Quel soin après une décoloration ? »', did: 'Conseil et lien de réservation envoyés' },
      { at: '08:20', channel: 'avis', title: 'Avis Google 5 étoiles', did: 'Remerciement publié' },
      { at: '08:25', channel: 'paiement', title: 'Absence sans prévenir hier, 11 h', did: 'Frais prévus par vos conditions', amount: 25, validate: 'Prélever 25 € sur la carte' },
    ],
    outcome: 'L’agenda est plein, le créneau annulé est déjà revendu, et vous n’avez aucun appel à rendre.',
    features: [
      { title: 'Réservation en ligne 24 h/24', text: 'Le bon temps de pose pour chaque prestation, la bonne coiffeuse, sans appel.' },
      { title: 'Liste d’attente automatique', text: 'Une annulation est proposée aussitôt aux clientes qui attendaient ce créneau.' },
      { title: 'Empreinte bancaire', text: 'Les absences sans prévenir deviennent rares, et elles sont compensées quand elles arrivent.' },
    ],
    tools: ['Planity ou Google Agenda', 'Stripe', 'Google Business', 'SMS'],
  },
  sante: {
    business: 'Centre médical Saint-Clair', owner: 'Dr Lefèvre',
    who: 'Dr Lefèvre, centre médical de 4 praticiens à Rennes',
    scene: '7 h 50. Le secrétariat ouvre à 8 h ; la messagerie, les mails et les résultats de labo sont déjà là.',
    since: 'Depuis 19 h hier',
    events: [
      { at: '19:40', channel: 'site', title: 'Nouveau patient · 1re consultation', did: 'Questionnaire envoyé, RDV mardi 9 h 40' },
      { at: '06:55', channel: 'mail', title: 'Résultats d’analyse du laboratoire', did: 'Classés au dossier, médecin prévenu' },
      { at: '07:02', channel: 'appel', title: 'Messagerie : renouvellement d’ordonnance', did: 'Demande préparée pour le médecin' },
      { at: '07:30', channel: 'sms', title: '38 rappels de RDV du jour', did: 'Envoyés · 1 annulation, créneau rouvert' },
      { at: '07:45', channel: 'doc', title: 'Ordonnance de M. Garnier', did: 'Prête, en attente de votre signature', validate: 'Valider le renouvellement' },
    ],
    outcome: 'Le secrétariat démarre sans message en attente ; vous ne voyez que ce qui demande un avis médical.',
    features: [
      { title: 'Accueil téléphonique', text: 'Les messages sont transcrits et triés : RDV, ordonnance, urgence à rappeler en premier.' },
      { title: 'Dossiers à jour', text: 'Résultats et courriers reçus sont classés au bon dossier, sans ressaisie.' },
      { title: 'Le médecin décide', text: 'Ozia prépare, le praticien valide. Aucun avis médical n’est donné sans lui.' },
    ],
    tools: ['Doctolib ou votre logiciel métier', 'messagerie sécurisée', 'standard téléphonique', 'SMS'],
  },
  pharmacie: {
    business: 'Pharmacie des Tilleuls', owner: 'Sophie',
    who: 'Sophie, pharmacie de quartier à Toulouse',
    scene: '8 h 15, rideau encore baissé. Hier soir, les patients ont envoyé leurs ordonnances depuis le site.',
    since: 'Depuis la fermeture',
    events: [
      { at: '20:30', channel: 'site', title: 'Ordonnance déposée (photo)', did: 'Lue · 3 produits sur 4 en stock, le 4e commandé' },
      { at: '21:15', channel: 'paiement', title: 'Click & collect parapharmacie', did: 'Payé en ligne, sac préparé', amount: 46 },
      { at: '07:50', channel: 'stock', title: '6 lots expirent dans 60 jours', did: 'Liste de retour grossiste prête' },
      { at: '08:00', channel: 'sms', title: '9 ordonnances prêtes', did: 'Patients prévenus par SMS' },
      { at: '08:05', channel: 'mail', title: '« Ibuprofène pendant la grossesse ? »', did: 'Réservé au pharmacien', validate: 'Répondre à la patiente' },
    ],
    outcome: '9 retraits annoncés, le grossiste commandé, et une seule question qui demande votre avis.',
    features: [
      { title: 'Ordonnances en ligne', text: 'Le patient envoie sa photo, on lui dit quand venir ; plus de file pour un produit manquant.' },
      { title: 'Péremptions suivies', text: 'Lots proches de l’échéance repérés tôt, retours et promotions préparés.' },
      { title: 'Le conseil reste au pharmacien', text: 'Toute question de santé vous est transmise, jamais tranchée par l’IA.' },
    ],
    tools: ['votre LGO', 'site click & collect', 'SMS', 'votre grossiste'],
  },
  hotellerie: {
    business: 'Hôtel des Remparts', owner: 'Marc',
    who: 'Marc, hôtel 3 étoiles de 28 chambres à Annecy',
    scene: '7 h 30. Le veilleur de nuit est parti ; les demandes arrivées depuis minuit ont déjà une réponse.',
    since: 'Depuis minuit',
    events: [
      { at: '01:15', channel: 'site', title: 'Réservation directe · 3 nuits', did: 'Chambre 14 attribuée, mail de bienvenue', amount: 462 },
      { at: '02:40', channel: 'mail', title: '« Parking pour un van ? »', did: 'Répondu, place réservée' },
      { at: '06:50', channel: 'avis', title: 'Avis Booking 8,2 : « un peu de bruit »', did: 'Réponse rédigée, chambre côté lac notée' },
      { at: '07:00', channel: 'doc', title: 'Planning ménage du jour', did: 'Envoyé aux équipes · 6 départs' },
      { at: '07:20', channel: 'mail', title: 'Séminaire 12 pers. en mars', did: 'Devis 2 jours préparé', validate: 'Envoyer le devis (4 280 €)' },
    ],
    outcome: 'Une réservation directe sans commission, les équipes briefées, et un devis séminaire prêt à partir.',
    features: [
      { title: 'Réservation directe', text: 'Les questions du site et des mails trouvent leur réponse la nuit, au tarif direct.' },
      { title: 'Avis traités', text: 'Chaque avis reçoit une réponse soignée ; les remarques remontent au bon service.' },
      { title: 'Groupes et séminaires', text: 'Le devis se prépare à partir de vos tarifs et de vos disponibilités réelles.' },
    ],
    tools: ['votre PMS', 'Booking et Expedia', 'Gmail ou Outlook', 'Google Business', 'Stripe'],
  },
  immobilier: {
    business: 'Agence Rive Gauche', owner: 'Camille',
    who: 'Camille, agence immobilière à Bruxelles',
    scene: '8 h. Les portails ont envoyé leurs contacts de la soirée ; les candidats sérieux attendent une visite.',
    since: 'Depuis hier soir',
    events: [
      { at: '22:30', channel: 'site', title: 'Demande de visite · T3 rue du Bailli', did: 'Budget et apport vérifiés, visite jeudi 18 h' },
      { at: '23:05', channel: 'mail', title: '3 dossiers de candidature locataire', did: 'Pièces vérifiées, 1 incomplet relancé' },
      { at: '07:40', channel: 'appel', title: 'Propriétaire : « où en est la vente ? »', did: 'Compte rendu des visites envoyé' },
      { at: '07:55', channel: 'agenda', title: '4 visites aujourd’hui', did: 'Ordre de passage et clés planifiés' },
      { at: '08:00', channel: 'doc', title: 'Offre d’achat · 312 000 €', did: 'Synthèse prête pour le vendeur', validate: 'Transmettre l’offre au vendeur' },
    ],
    outcome: 'Les acheteurs sérieux sont à l’agenda, les autres ont leur réponse, et une offre attend d’être transmise.',
    features: [
      { title: 'Contacts qualifiés', text: 'Budget, apport, délai : vous ne faites visiter qu’à ceux qui peuvent acheter.' },
      { title: 'Dossiers complets', text: 'Les pièces sont vérifiées à réception ; les manquantes sont réclamées tout de suite.' },
      { title: 'Vendeurs informés', text: 'Compte rendu après chaque visite, sans que vous ayez à rappeler.' },
    ],
    tools: ['votre logiciel d’agence', 'Immoweb ou SeLoger', 'Gmail ou Outlook', 'Google Agenda', 'signature électronique'],
  },
  btp: {
    business: 'Rénov’ Duval', owner: 'Julien',
    who: 'Julien, entreprise de rénovation de 9 personnes à Grenoble',
    scene: '7 h, au dépôt. Les devis s’écrivent d’habitude le soir, après le chantier. Cette nuit, ils ont avancé sans lui.',
    since: 'Depuis hier 18 h',
    events: [
      { at: '20:45', channel: 'site', title: 'Demande de devis · salle de bains', did: 'Photos et mesures reçues, visite proposée' },
      { at: '21:30', channel: 'mail', title: 'Facture fournisseur matériaux', did: 'Rapprochée du chantier Bernard' },
      { at: '06:20', channel: 'paiement', title: 'Situation n°2 · chantier Bernard', did: 'Virement reçu', amount: 8400 },
      { at: '06:50', channel: 'sms', title: 'Photo du chef de chantier : fuite', did: 'Ajoutée au journal, client prévenu' },
      { at: '07:00', channel: 'doc', title: 'Devis cuisine · Mme Roux', did: 'Chiffré avec votre bibliothèque de prix', validate: 'Envoyer le devis (12 640 €)' },
    ],
    outcome: '8 400 € encaissés, un devis prêt, un chantier documenté, et pas de paperasse ce soir.',
    features: [
      { title: 'Devis plus rapides', text: 'Photos et mesures du client deviennent un devis chiffré avec vos prix ; vous relisez.' },
      { title: 'Journal de chantier', text: 'Photos et remarques des équipes rangées par chantier, client tenu au courant.' },
      { title: 'Situations et relances', text: 'Les factures partent à l’avancement, les retards de paiement sont relancés.' },
    ],
    tools: ['Obat ou Batappli', 'Gmail ou Outlook', 'Google Agenda', 'Qonto', 'photos de chantier'],
  },
  formation: {
    business: 'Institut Horizon', owner: 'Nadia',
    who: 'Nadia, organisme de formation certifié Qualiopi à Paris',
    scene: '8 h. Les demandes d’inscription arrivent le soir, quand les salariés ont le temps de chercher.',
    since: 'Depuis hier soir',
    events: [
      { at: '21:55', channel: 'site', title: 'Demande d’info · Excel avancé (CPF)', did: 'Éligibilité vérifiée, test de niveau envoyé' },
      { at: '23:15', channel: 'mail', title: 'Convention signée · Société Arval', did: 'Dossier complet, convocations envoyées' },
      { at: '07:30', channel: 'doc', title: '3 sessions terminées vendredi', did: 'Attestations et questionnaires envoyés' },
      { at: '07:45', channel: 'paiement', title: 'Facture OPCO de mars', did: 'Relance envoyée, paiement reçu', amount: 2850 },
      { at: '08:00', channel: 'agenda', title: 'Formateur absent jeudi', did: 'Paul est disponible et habilité', validate: 'Confirmer Paul en remplacement' },
    ],
    outcome: 'Inscriptions traitées la nuit, attestations parties, et un seul remplacement à confirmer.',
    features: [
      { title: 'Inscriptions guidées', text: 'Éligibilité, financement, test de niveau : le stagiaire avance seul, le soir.' },
      { title: 'Preuves Qualiopi', text: 'Convocations, émargements et évaluations rangés au bon dossier, prêts pour l’audit.' },
      { title: 'Financeurs relancés', text: 'Les factures OPCO et entreprises sont suivies jusqu’au paiement.' },
    ],
    tools: ['votre LMS', 'Mon Compte Formation', 'Gmail ou Outlook', 'Google Agenda', 'signature électronique'],
  },
  logistique: {
    business: 'Coursiers du Vieux-Port', owner: 'Karim',
    who: 'Karim, transport urbain de colis à Marseille',
    scene: '5 h 45. Les chauffeurs prennent leur camion à 6 h ; les tournées sont prêtes, les clients déjà prévenus.',
    since: 'Cette nuit',
    events: [
      { at: '05:40', channel: 'doc', title: '28 enlèvements du jour', did: 'Tournées optimisées sur 3 chauffeurs' },
      { at: '05:50', channel: 'sms', title: 'Destinataires de la matinée', did: 'Créneaux confirmés, 2 livraisons décalées' },
      { at: '05:55', channel: 'paiement', title: 'Courses de la veille', did: 'Factures envoyées, 4 réglées', amount: 1840 },
      { at: '06:00', channel: 'mail', title: '« Où est mon colis d’hier ? »', did: 'Preuve de livraison et photo envoyées' },
      { at: '06:05', channel: 'agenda', title: 'Nouveau client : 15 enlèvements/sem.', did: 'Tarif calculé', validate: 'Envoyer la proposition' },
    ],
    outcome: 'Tournées calées avant 6 h, clients informés sans un appel, facturation faite avant le café.',
    features: [
      { title: 'Tournées optimisées', text: 'Enlèvements et livraisons répartis entre chauffeurs selon l’adresse et le créneau.' },
      { title: 'Destinataires prévenus', text: 'Créneau confirmé par SMS : moins de deuxièmes passages.' },
      { title: 'Preuves et factures', text: 'Photo de livraison, facture et relance partent sans saisie.' },
    ],
    tools: ['votre logiciel de transport', 'Google Maps', 'SMS', 'Pennylane'],
  },
  distribution: {
    business: 'Dépôt Lambert', owner: 'Olivier',
    who: 'Olivier, grossiste en boissons pour cafés et épiceries à Liège',
    scene: '6 h 30, avant le chargement. Les commandes de la veille sont saisies, les camions peuvent partir.',
    since: 'Depuis hier 17 h',
    events: [
      { at: '22:10', channel: 'mail', title: 'Café du Pont : 12 fûts + 4 caisses', did: 'Saisie, encours client vérifié' },
      { at: '23:00', channel: 'site', title: 'Commande B2B · Épicerie Delvaux', did: 'Tarif pro appliqué, livraison mardi', amount: 1260 },
      { at: '06:00', channel: 'doc', title: '3 factures échues', did: 'Relances envoyées' },
      { at: '06:15', channel: 'agenda', title: 'Tournées du jour', did: 'Chargement préparé camion par camion' },
      { at: '06:20', channel: 'stock', title: 'Eau gazeuse 50 cl : rupture jeudi', did: 'Commande fournisseur préparée', validate: 'Commander 40 palettes' },
    ],
    outcome: 'Commandes saisies sans ressaisie, camions chargés juste, et la rupture de jeudi évitée.',
    features: [
      { title: 'Commandes par mail lues', text: 'Les commandes écrites à la volée deviennent des bons propres, au bon tarif client.' },
      { title: 'Encours surveillé', text: 'Un client au-dessus de sa limite est signalé avant la livraison, pas après.' },
      { title: 'Ruptures anticipées', text: 'Les ventes en cours annoncent la rupture ; la commande fournisseur est prête.' },
    ],
    tools: ['votre ERP (Odoo, Sage…)', 'portail de commande B2B', 'Gmail ou Outlook', 'tableur de tournées'],
  },
  ecommerce: {
    business: 'Maison Infuse', owner: 'Léo',
    who: 'Léo, boutique en ligne de thés à Montpellier',
    scene: '8 h. Le site vend surtout entre 21 h et 1 h ; le service client aussi doit tourner à ces heures-là.',
    since: 'Cette nuit',
    events: [
      { at: '00:12', channel: 'site', title: 'Panier abandonné · 64 €', did: 'Relance envoyée : commande validée', amount: 64 },
      { at: '02:40', channel: 'mail', title: '« Colis pas reçu »', did: 'Suivi vérifié, réponse avec lien' },
      { at: '07:00', channel: 'doc', title: '42 commandes à expédier', did: 'Étiquettes et listes de préparation prêtes' },
      { at: '07:15', channel: 'stock', title: 'Matcha bio : 9 jours de stock', did: 'Réassort suggéré' },
      { at: '07:30', channel: 'avis', title: 'Avis 2 étoiles : thé arrivé écrasé', did: 'Réponse et geste commercial proposés', validate: 'Envoyer le code -15 %' },
    ],
    outcome: '42 colis prêts, un panier rattrapé, le client mécontent pris en main avant qu’il ne relance.',
    features: [
      { title: 'Service client la nuit', text: 'Suivi de colis, retours, questions produit : réponses en minutes, à toute heure.' },
      { title: 'Paniers rattrapés', text: 'La relance part au bon moment, avec la bonne réponse à l’hésitation.' },
      { title: 'Expédition préparée', text: 'Étiquettes, bons et réassort prêts quand l’équipe arrive.' },
    ],
    tools: ['Shopify', 'Klaviyo', 'Colissimo', 'Trustpilot', 'Stripe'],
  },
  agriculture: {
    business: 'Domaine des Cèdres', owner: 'Hélène',
    who: 'Hélène, maraîchage bio et vente directe près d’Angers',
    scene: '5 h 30, avant la récolte. Les commandes de paniers et des restaurants sont tombées hier soir.',
    since: 'Depuis hier soir',
    events: [
      { at: '19:30', channel: 'site', title: '14 paniers de la semaine', did: 'Liste de récolte générée par parcelle', amount: 322 },
      { at: '21:00', channel: 'mail', title: 'Restaurant : 8 kg de tomates anciennes', did: 'Ajouté à la tournée de jeudi' },
      { at: '05:00', channel: 'doc', title: 'Gel annoncé mercredi', did: 'Alerte et rappel des voiles d’hivernage' },
      { at: '05:15', channel: 'agenda', title: 'Marché de samedi', did: 'Inventaire et étiquettes de prix prêts' },
      { at: '05:20', channel: 'doc', title: 'Dossier PAC : pièce manquante', did: 'Attestation retrouvée dans vos mails', validate: 'Envoyer l’attestation' },
    ],
    outcome: 'La récolte du jour est calée sur les commandes, le gel est anticipé, et la PAC avance.',
    features: [
      { title: 'Récolte = commandes', text: 'Paniers, restaurants, marché : une seule liste de récolte, parcelle par parcelle.' },
      { title: 'Alertes météo', text: 'Gel, canicule, orage : l’alerte arrive avec ce qu’il faut faire, à temps.' },
      { title: 'Administratif tenu', text: 'Déclarations, certificats bio et factures retrouvés et rangés pour vous.' },
    ],
    tools: ['votre logiciel de vente directe', 'Gmail ou Outlook', 'Météo-France', 'tableur de récolte'],
  },
  garage: {
    business: 'Garage Moreau', owner: 'Patrick',
    who: 'Patrick, garage indépendant à Strasbourg',
    scene: '7 h 45. Les clients appellent quand l’atelier est le plus occupé ; aujourd’hui, ils ont déjà leur réponse.',
    since: 'Depuis hier soir',
    events: [
      { at: '21:50', channel: 'site', title: 'RDV vidange · Clio IV', did: 'Mardi 8 h, pièces vérifiées en stock' },
      { at: '07:20', channel: 'appel', title: 'Messagerie : « bruit au freinage »', did: 'SMS envoyé, diagnostic jeudi 9 h' },
      { at: '07:30', channel: 'sms', title: '11 contrôles techniques à échéance', did: 'Rappels envoyés · 3 RDV pris' },
      { at: '07:35', channel: 'paiement', title: 'Réparation de Mme Klein', did: 'Payée en ligne, véhicule prêt', amount: 612 },
      { at: '07:40', channel: 'doc', title: 'Devis freins · Peugeot 308', did: 'Prêt, avec photos des disques', validate: 'Envoyer le devis (386 €)' },
    ],
    outcome: 'L’atelier est plein jusqu’à jeudi, 612 € encaissés, et un devis prêt à partir.',
    features: [
      { title: 'Prise de RDV', text: 'Le bon créneau selon l’intervention, avec les pièces vérifiées avant l’arrivée.' },
      { title: 'Devis avec photos', text: 'Le client voit la pièce usée et valide par écrit, sans passer au garage.' },
      { title: 'Rappels d’entretien', text: 'Contrôle technique, révision, pneus : le client revient chez vous.' },
    ],
    tools: ['votre logiciel de garage', 'Google Agenda', 'SMS', 'Stripe', 'votre fournisseur de pièces'],
  },
  sport: {
    business: 'Studio Ancre', owner: 'Lucie',
    who: 'Lucie, studio de pilates et de cross-training à Lille',
    scene: '6 h 15, le premier cours est à 7 h. La nuit a apporté deux essais, une annulation et un prélèvement refusé.',
    since: 'Depuis hier soir',
    events: [
      { at: '21:10', channel: 'site', title: 'Séance d’essai demandée', did: 'Réservée mercredi 18 h 30, coach prévenu' },
      { at: '22:00', channel: 'paiement', title: 'Prélèvement refusé · Paul D.', did: 'Lien de mise à jour envoyé : réglé', amount: 49 },
      { at: '05:50', channel: 'sms', title: 'Cours de 7 h complet, 1 annulation', did: 'Place donnée à la liste d’attente' },
      { at: '06:00', channel: 'paiement', title: 'Renouvellements du mois', did: '14 abonnements encaissés', amount: 686 },
      { at: '06:05', channel: 'mail', title: '9 membres absents depuis 3 semaines', did: 'Message personnalisé préparé', validate: 'Envoyer les 9 messages' },
    ],
    outcome: 'Cours pleins, 735 € encaissés, et 9 membres sur le départ que vous pouvez retenir d’un clic.',
    features: [
      { title: 'Essais convertis', text: 'La demande d’essai est réservée tout de suite, puis suivie jusqu’à l’abonnement.' },
      { title: 'Places jamais perdues', text: 'Annulation = place proposée à la liste d’attente, sans intervention.' },
      { title: 'Départs anticipés', text: 'Ozia repère les membres qui décrochent avant qu’ils résilient.' },
    ],
    tools: ['Deciplus ou Resamania', 'Stripe', 'Instagram', 'SMS'],
  },
  evenementiel: {
    business: 'Maison Opale', owner: 'Anaïs',
    who: 'Anaïs, agence de mariages et séminaires à Nice',
    scene: '8 h. Les futurs mariés écrivent le soir, les entreprises le lundi matin : la boîte mail ne dort jamais.',
    since: 'Depuis hier soir',
    events: [
      { at: '22:45', channel: 'mail', title: 'Mariage 120 pers. · juin', did: 'Brief complété, 3 lieux libres à la date' },
      { at: '23:30', channel: 'site', title: 'Séminaire 40 pers. · octobre', did: 'Budget qualifié, appel proposé jeudi' },
      { at: '07:10', channel: 'doc', title: '6 prestataires du gala', did: '5 confirmés, le traiteur relancé' },
      { at: '07:40', channel: 'agenda', title: 'Rétroplanning mariage Durand', did: 'Mis à jour, couple prévenu' },
      { at: '07:55', channel: 'paiement', title: 'Acompte du gala Natixis', did: 'Facture prête', validate: 'Envoyer la facture (3 900 €)' },
    ],
    outcome: 'Deux demandes qualifiées, des prestataires tenus, et une facture d’acompte à envoyer.',
    features: [
      { title: 'Brief complet dès le 1er message', text: 'Date, invités, budget, style : la demande arrive qualifiée, avec les lieux libres.' },
      { title: 'Prestataires suivis', text: 'Confirmations, horaires d’arrivée, relances : un tableau à jour, sans 15 fils de mails.' },
      { title: 'Clients rassurés', text: 'Le rétroplanning est partagé et mis à jour à chaque changement.' },
    ],
    tools: ['Gmail ou Outlook', 'Notion ou Monday', 'Google Agenda', 'Qonto', 'signature électronique'],
  },
  finance: {
    business: 'Cabinet Mercier', owner: 'Éric',
    who: 'Éric, courtier en crédit immobilier à Clermont-Ferrand',
    scene: '8 h. Les emprunteurs remplissent leur simulation le soir et envoient leurs pièces la nuit.',
    since: 'Depuis hier soir',
    events: [
      { at: '22:15', channel: 'site', title: 'Simulation · prêt de 280 000 €', did: 'Profil qualifié, liste de pièces envoyée' },
      { at: '23:40', channel: 'mail', title: '7 pièces reçues · dossier Petit', did: 'Vérifiées, avis d’imposition réclamé' },
      { at: '07:30', channel: 'mail', title: 'Accord de principe · dossier Martin', did: 'Client prévenu, RDV de signature proposé' },
      { at: '07:45', channel: 'agenda', title: 'Fin du délai de réflexion · dossier Roy', did: 'Client et notaire prévenus' },
      { at: '07:50', channel: 'doc', title: 'Dossier Garnier complet', did: 'Synthèse pour les banques prête', validate: 'Envoyer à 3 banques' },
    ],
    outcome: 'Les dossiers avancent la nuit : pièces vérifiées, clients informés, un dossier prêt pour les banques.',
    features: [
      { title: 'Collecte des pièces', text: 'La liste exacte selon le profil, chaque pièce vérifiée à réception.' },
      { title: 'Dossiers banque', text: 'Synthèse, taux d’endettement, reste à vivre : prêts à envoyer, vous relisez.' },
      { title: 'Clients informés', text: 'Chaque étape du prêt est annoncée sans que le client ait à appeler.' },
    ],
    tools: ['votre CRM de courtage', 'Gmail ou Outlook', 'Google Agenda', 'signature électronique', 'espace client'],
  },
};
