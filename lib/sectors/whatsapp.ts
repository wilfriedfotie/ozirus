/**
 * Récit WhatsApp de chaque secteur (pages /secteurs/[slug]) : le marché africain se joue sur WhatsApp,
 * pas sur un site ou une appli. Chaque secteur a un personnage, une scène, une conversation jouée dans
 * un iPhone (vocaux, photos, paiement Mobile Money) et les fonctions WhatsApp réellement utilisées.
 * Noms de commerces et de clients fictifs. Montants en FCFA.
 */

export type WaMsg =
  | { from: 'client'; text: string }
  | { from: 'client'; voice: string; text?: string } // durée du vocal ; text = transcription affichée par l'IA
  | { from: 'client'; photo: string; text?: string } // légende de la photo envoyée
  | { from: 'ia'; text: string; buttons?: string[] }
  | { from: 'ia'; pay: { what: string; amount: string } }
  | { from: 'team'; text: string } // un humain de l'équipe reprend la main
  | { from: 'system'; text: string }; // bandeau jaune centré (paiement reçu, rappel…)

export type WaStory = {
  /** Nom affiché dans l'en-tête de la conversation. */
  business: string;
  /** Le personnage : qui, où. */
  who: string;
  /** La scène, racontée en deux phrases. */
  scene: string;
  thread: WaMsg[];
  /** Ce que l'IA a fait pendant cette conversation, en une ligne. */
  outcome: string;
  /** Les fonctions WhatsApp (et Mobile Money) utilisées dans ce métier. */
  features: { title: string; text: string }[];
};

export const MOMO = 'Orange Money · MTN MoMo';

export const WA_STORIES: Record<string, WaStory> = {
  commerce: {
    business: 'Awa Fashion',
    who: 'Awa, boutique de prêt-à-porter à Akwa, Douala',
    scene: '21 h 47, la boutique est fermée. Une cliente a vu la robe en statut WhatsApp et veut sa taille avant demain.',
    thread: [
      { from: 'client', photo: 'Capture du statut', text: 'Bonsoir, la robe wax bleue là, vous avez en M ?' },
      { from: 'ia', text: 'Bonsoir 😊 Oui, il reste 2 pièces en M. 18 500 FCFA, livraison demain avant 14 h à Bonamoussadi : 1 000 FCFA.', buttons: ['Je la prends', 'Voir d’autres couleurs'] },
      { from: 'client', text: 'Je la prends, livraison svp' },
      { from: 'ia', pay: { what: 'Robe wax bleue (M) + livraison', amount: '19 500 FCFA' } },
      { from: 'system', text: 'Paiement MTN MoMo reçu · 19 500 FCFA' },
      { from: 'ia', text: 'C’est payé ✅ Le livreur vous appelle demain avant 14 h. Merci Madame !' },
    ],
    outcome: 'Vente encaissée à 21 h 49, stock mis à jour, bon de livraison prêt pour le matin.',
    features: [
      { title: 'Catalogue et statuts', text: 'Vos nouveautés partent en statut ; chaque réponse « dispo ? » est traitée avec le vrai stock.' },
      { title: 'Paiement Mobile Money', text: 'Lien Orange Money ou MTN MoMo dans la conversation, ou acompte avant livraison.' },
      { title: 'Listes de diffusion', text: 'Les clientes fidèles reçoivent l’arrivage en premier, par taille et par style.' },
    ],
  },
  restaurant: {
    business: 'Chez Mama Ngo',
    who: 'Mama Ngo, restaurant et traiteur à Bastos, Yaoundé',
    scene: 'Vendredi midi, le téléphone sonne sans arrêt. Les commandes arrivent en vocal, en pidgin, en français, pendant le coup de feu.',
    thread: [
      { from: 'client', voice: '0:12', text: '« Mama, 3 poulets DG et 2 ndolè pour le bureau, on passe à 13 h »' },
      { from: 'ia', text: 'Bien reçu 🙏 3 poulets DG + 2 ndolè, retrait 13 h. Total : 17 500 FCFA. Je confirme ?', buttons: ['Confirmer', 'Modifier'] },
      { from: 'client', text: 'Confirmer. Ajoute 2 jus de foléré' },
      { from: 'ia', pay: { what: 'Commande bureau · retrait 13 h', amount: '19 500 FCFA' } },
      { from: 'system', text: 'Paiement Orange Money reçu · 19 500 FCFA' },
      { from: 'ia', text: 'Payé ✅ Envoyé en cuisine. Votre commande sera prête à 12 h 55 au comptoir.' },
    ],
    outcome: 'Le vocal est compris, le ticket part en cuisine, la caisse est déjà réglée.',
    features: [
      { title: 'Commandes en vocal', text: 'L’IA comprend les vocaux, même en mélangeant français, anglais et pidgin.' },
      { title: 'Menu du jour en statut', text: 'Le plat du jour est publié le matin ; les réponses deviennent des commandes.' },
      { title: 'Précommande payée', text: 'Retrait ou livraison payés d’avance en Mobile Money : plus de commandes abandonnées.' },
    ],
  },
  beaute: {
    business: 'Kelia Beauty',
    who: 'Kelia, salon de coiffure et onglerie à Cocody, Abidjan',
    scene: 'Les clientes réservent par message, puis ne viennent pas. Le samedi, deux créneaux de 4 heures restent vides.',
    thread: [
      { from: 'client', photo: 'Photo de tresses knotless', text: 'Je veux ça pour samedi, c’est combien ?' },
      { from: 'ia', text: 'Très beau choix ✨ Knotless mi-dos : 25 000 FCFA, 4 h. Samedi il reste 9 h ou 13 h.', buttons: ['Samedi 9 h', 'Samedi 13 h'] },
      { from: 'client', text: 'Samedi 9 h' },
      { from: 'ia', pay: { what: 'Acompte knotless · samedi 9 h', amount: '5 000 FCFA' } },
      { from: 'system', text: 'Paiement Wave reçu · 5 000 FCFA' },
      { from: 'ia', text: 'C’est réservé avec Kelia ✅ Je vous rappelle vendredi soir. Venez cheveux lavés 😊' },
    ],
    outcome: 'Créneau bloqué avec acompte, rappel automatique la veille : le samedi est plein.',
    features: [
      { title: 'Réservation par photo', text: 'La cliente envoie le modèle, l’IA donne le prix, la durée et les créneaux libres.' },
      { title: 'Acompte Mobile Money', text: 'Le créneau n’est bloqué qu’après l’acompte : fini les rendez-vous fantômes.' },
      { title: 'Rappels et relances', text: 'Rappel la veille, puis relance « ça fait 6 semaines » au bon moment.' },
    ],
  },
  sante: {
    business: 'Clinique La Grâce',
    who: 'Dr Mbarga, clinique de quartier à Bonapriso, Douala',
    scene: 'L’accueil est débordé dès 7 h. Les patients appellent pour un rendez-vous, un résultat, un prix, et repartent sans réponse.',
    thread: [
      { from: 'client', text: 'Bonjour, je veux voir le cardiologue cette semaine' },
      { from: 'ia', text: 'Bonjour. Le Dr Mbarga consulte jeudi. Consultation : 15 000 FCFA. Quel horaire vous convient ?', buttons: ['Jeudi 10 h', 'Jeudi 15 h 30'] },
      { from: 'client', text: 'Jeudi 10 h' },
      { from: 'ia', text: 'C’est noté pour jeudi 10 h ✅ Venez avec vos derniers examens. Je vous rappelle mercredi soir.' },
      { from: 'client', voice: '0:08', text: '« Mes résultats de prise de sang sont prêts ? »' },
      { from: 'team', text: 'Oui Monsieur, ils sont prêts. Le médecin les verra avec vous jeudi. — Accueil' },
    ],
    outcome: 'Rendez-vous pris sans appel ; la question médicale est passée à un humain.',
    features: [
      { title: 'Prise de rendez-vous', text: 'Créneaux réels du planning, rappel la veille, annulation en un message.' },
      { title: 'Relais vers l’équipe', text: 'Tout ce qui touche au médical est transmis à un humain, jamais inventé par l’IA.' },
      { title: 'Rappels de suivi', text: 'Contrôle, vaccin, renouvellement : le patient est relancé à la bonne date.' },
    ],
  },
  pharmacie: {
    business: 'Pharmacie du Marché',
    who: 'Dr Fotso, pharmacie d’officine à Mokolo, Yaoundé',
    scene: 'Les patients font le tour des pharmacies avec leur ordonnance. Au comptoir, la file d’attente s’allonge.',
    thread: [
      { from: 'client', photo: 'Photo de l’ordonnance', text: 'Vous avez tout ça ?' },
      { from: 'ia', text: 'Bonjour. 3 produits sur 4 sont disponibles. Pour le 4e, nous avons le générique. Le pharmacien valide votre devis.' },
      { from: 'team', text: 'Devis validé : 12 300 FCFA avec le générique. — Dr Fotso' },
      { from: 'ia', pay: { what: 'Ordonnance préparée · retrait', amount: '12 300 FCFA' } },
      { from: 'system', text: 'Paiement Orange Money reçu · 12 300 FCFA' },
      { from: 'ia', text: 'Payé ✅ Votre sac est prêt, passez à la caisse rapide avec ce code : 4821.' },
    ],
    outcome: 'Ordonnance lue, stock vérifié, devis validé par le pharmacien, retrait sans attente.',
    features: [
      { title: 'Ordonnance en photo', text: 'L’IA lit la photo, vérifie le stock et propose un générique ; le pharmacien valide.' },
      { title: 'Retrait express', text: 'Payé d’avance en Mobile Money, le patient récupère son sac sans faire la queue.' },
      { title: 'Traitements chroniques', text: 'Rappel de renouvellement avant la fin de la boîte, préparation anticipée.' },
    ],
  },
  hotellerie: {
    business: 'Résidence Le Wouri',
    who: 'M. Ekwalla, résidence hôtelière à Bonanjo, Douala',
    scene: 'Les clients réservent sur les plateformes et l’hôtel paie 18 % de commission, alors qu’ils écrivent déjà sur WhatsApp.',
    thread: [
      { from: 'client', text: 'Bonjour, une chambre du 12 au 16 pour 2, c’est combien ?' },
      { from: 'ia', text: 'Bonjour ! Chambre Deluxe disponible, 4 nuits : 180 000 FCFA, navette aéroport offerte en direct 🚐', buttons: ['Réserver', 'Voir les photos'] },
      { from: 'client', text: 'Réserver' },
      { from: 'ia', pay: { what: 'Acompte Deluxe · 12 → 16', amount: '54 000 FCFA' } },
      { from: 'system', text: 'Paiement MTN MoMo reçu · 54 000 FCFA' },
      { from: 'ia', text: 'Réservation confirmée ✅ Envoyez-moi votre numéro de vol, la navette vous attendra.' },
    ],
    outcome: 'Réservation directe, acompte encaissé, aucune commission versée.',
    features: [
      { title: 'Réservation directe', text: 'Disponibilités réelles et tarif direct dans la conversation, sans plateforme.' },
      { title: 'Acompte ou carte', text: 'Mobile Money pour les clients locaux, carte bancaire pour les voyageurs étrangers.' },
      { title: 'Concierge pendant le séjour', text: 'Room service, ménage, taxi, départ tardif : tout se demande par message.' },
    ],
  },
  immobilier: {
    business: 'Agence Kamga Immo',
    who: 'Mme Kamga, agence immobilière à Bastos, Yaoundé',
    scene: 'L’annonce part sur Facebook, 80 messages arrivent. La moitié n’a pas le budget, l’agent visite quand même.',
    thread: [
      { from: 'client', text: 'Le 3 pièces à Bastos est encore libre ?' },
      { from: 'ia', text: 'Oui 🏠 Loyer 350 000 FCFA, 6 mois d’avance demandés. Vous emménagez quand ?', buttons: ['Ce mois-ci', 'Dans 2-3 mois'] },
      { from: 'client', text: 'Ce mois-ci. Je suis salarié, ça va pour l’avance' },
      { from: 'ia', text: 'Parfait. Visite possible demain 17 h ou samedi 10 h.', buttons: ['Demain 17 h', 'Samedi 10 h'] },
      { from: 'client', text: 'Demain 17 h' },
      { from: 'ia', text: 'C’est noté ✅ Mme Kamga vous attend demain 17 h. Je vous envoie la localisation 📍' },
    ],
    outcome: 'Locataire qualifié (budget, date, situation) avant la visite, rendez-vous dans l’agenda.',
    features: [
      { title: 'Qualification automatique', text: 'Budget, date d’entrée, situation : seuls les dossiers sérieux arrivent en visite.' },
      { title: 'Visites dans l’agenda', text: 'Créneaux proposés, localisation envoyée, rappel une heure avant.' },
      { title: 'Relance des loyers', text: 'Rappel avant l’échéance et reçu après paiement Mobile Money.' },
    ],
  },
  btp: {
    business: 'Bâti Plus',
    who: 'M. Nana, entreprise de construction à Logpom, Douala',
    scene: 'Les chefs de chantier envoient tout en vocal et en photo. Le soir, personne ne sait ce qui a été livré ni ce qui manque.',
    thread: [
      { from: 'client', voice: '0:21', text: '« Chantier Logbessou : il manque 40 sacs de ciment et 2 voyages de sable »' },
      { from: 'ia', text: 'Noté pour Logbessou : 40 sacs de ciment, 2 voyages de sable. Le fournisseur habituel peut livrer demain 8 h. Je lance ?', buttons: ['Lancer', 'Attendre'] },
      { from: 'client', text: 'Lancer' },
      { from: 'client', photo: 'Photo de la dalle coulée', text: 'Dalle R+1 terminée' },
      { from: 'ia', text: 'Bien reçu 📸 Dalle R+1 ajoutée au rapport. Avancement : 62 %. Le client reçoit le point ce soir.' },
    ],
    outcome: 'Commande fournisseur passée, photo classée, rapport client envoyé sans saisie.',
    features: [
      { title: 'Rapports en vocal et photo', text: 'Le chef de chantier parle, l’IA transforme en rapport daté et classé.' },
      { title: 'Commandes de matériaux', text: 'Besoins regroupés par chantier, bon de commande envoyé au fournisseur.' },
      { title: 'Point client', text: 'Le client reçoit l’avancement et les photos chaque semaine, sans appel.' },
    ],
  },
  formation: {
    business: 'Institut Avenir',
    who: 'M. Tchoumi, centre de formation professionnelle à Yaoundé',
    scene: 'La rentrée approche. Les parents posent les mêmes questions, et les relances de scolarité se font à la main.',
    thread: [
      { from: 'client', text: 'Bonsoir, la formation en développement web, c’est combien ?' },
      { from: 'ia', text: 'Bonsoir 👋 Développement web, 6 mois : 300 000 FCFA, payable en 3 fois. Séance d’essai gratuite samedi.', buttons: ['M’inscrire à l’essai', 'Voir le programme'] },
      { from: 'client', text: 'M’inscrire à l’essai' },
      { from: 'ia', text: 'C’est fait ✅ Samedi 10 h. Votre nom complet pour la liste ?' },
      { from: 'client', text: 'Nadège Ewane' },
      { from: 'system', text: 'Rappel envoyé vendredi 18 h' },
    ],
    outcome: 'Prospect inscrit à l’essai, rappelé la veille, puis relancé pour l’inscription.',
    features: [
      { title: 'Réponses aux parents', text: 'Prix, programme, horaires, pièces à fournir : réponse immédiate, jour et nuit.' },
      { title: 'Scolarité en tranches', text: 'Échéancier, rappel avant chaque tranche, reçu après paiement Mobile Money.' },
      { title: 'Groupes de classe', text: 'Annonces, absences et notes partagées avec les familles concernées.' },
    ],
  },
  logistique: {
    business: 'Express 237',
    who: 'M. Abena, société de livraison à Douala',
    scene: 'Les clients appellent sans arrêt « mon colis est où ? ». Les livreurs encaissent en cash, et la caisse ne tombe jamais juste.',
    thread: [
      { from: 'client', text: 'Mon colis EX-4471 est où ?' },
      { from: 'ia', text: 'Votre colis est avec Junior 🛵, il est à 15 min. Livraison prévue vers 16 h 20.' },
      { from: 'client', text: 'Je ne suis pas là, on peut déposer chez la voisine ?' },
      { from: 'ia', text: 'Bien sûr. Son nom et son numéro ? Je préviens Junior.' },
      { from: 'ia', pay: { what: 'Contre-remboursement EX-4471', amount: '8 000 FCFA' } },
      { from: 'system', text: 'Livré · photo de dépôt jointe · paiement MTN MoMo reçu' },
    ],
    outcome: 'Client informé sans appel, consigne transmise au livreur, encaissement réconcilié.',
    features: [
      { title: 'Suivi en temps réel', text: 'Le client demande, l’IA répond avec la position du livreur et l’heure estimée.' },
      { title: 'Preuve de livraison', text: 'Photo et confirmation envoyées au client et à l’expéditeur.' },
      { title: 'Paiement à la livraison', text: 'Contre-remboursement en Mobile Money, rapproché colis par colis.' },
    ],
  },
  distribution: {
    business: 'Dépôt Mbappé & Fils',
    who: 'M. Mbappé, grossiste en boissons et produits de base à Douala',
    scene: 'Les boutiquiers commandent par vocal à 6 h du matin. Les erreurs de saisie coûtent des cartons chaque semaine.',
    thread: [
      { from: 'client', voice: '0:15', text: '« Envoie-moi 10 casiers de 33, 5 cartons d’huile et 3 sacs de riz »' },
      { from: 'ia', text: 'Commande boutique Nkolo : 10 casiers 33 Export, 5 cartons huile 1 L, 3 sacs riz 25 kg. Total : 186 000 FCFA. Livraison ce matin.', buttons: ['Valider', 'Modifier'] },
      { from: 'client', text: 'Valider. Je paie la moitié maintenant' },
      { from: 'ia', pay: { what: 'Acompte commande Nkolo', amount: '93 000 FCFA' } },
      { from: 'system', text: 'Paiement Orange Money reçu · 93 000 FCFA' },
      { from: 'ia', text: 'Validé ✅ Le camion passe avant 11 h. Solde de 93 000 FCFA à la livraison.' },
    ],
    outcome: 'Vocal transformé en bon de commande exact, acompte encaissé, tournée préparée.',
    features: [
      { title: 'Commandes revendeurs', text: 'Vocaux et messages transformés en bons de commande, 24 h/24.' },
      { title: 'Crédit sous contrôle', text: 'Plafond par client, acompte, rappel du solde avant la prochaine commande.' },
      { title: 'Promos aux boutiques', text: 'Les nouveaux prix et arrivages partent en liste de diffusion le matin.' },
    ],
  },
  ecommerce: {
    business: 'Bantu Store',
    who: 'Grâce, boutique en ligne de cosmétiques livrée à Douala et Yaoundé',
    scene: 'La publicité Facebook ramène des clics, mais les gens préfèrent écrire avant d’acheter. Et ils écrivent à 23 h.',
    thread: [
      { from: 'client', text: 'Bonsoir, la crème pour peau sèche marche vraiment ?' },
      { from: 'ia', text: 'Bonsoir 😊 Oui, au karité et à l’aloe, sans dépigmentant. 8 500 FCFA. Livrée demain à Yaoundé.', buttons: ['Commander', 'Avis clientes'] },
      { from: 'client', text: 'Commander. Paiement à la livraison possible ?' },
      { from: 'ia', text: 'Oui ! Un petit acompte de 1 000 FCFA confirme la commande, le reste à la livraison.' },
      { from: 'ia', pay: { what: 'Acompte crème karité', amount: '1 000 FCFA' } },
      { from: 'system', text: 'Paiement MTN MoMo reçu · 1 000 FCFA' },
    ],
    outcome: 'Question levée à 23 h, commande confirmée par acompte : moins de colis refusés.',
    features: [
      { title: 'Pub vers WhatsApp', text: 'Les publicités ouvrent la conversation ; l’IA répond et vend tout de suite.' },
      { title: 'Acompte anti-refus', text: 'Un petit acompte Mobile Money confirme la commande et réduit les colis refusés.' },
      { title: 'Paniers relancés', text: 'Relance deux heures après, puis rappel du réassort aux clientes fidèles.' },
    ],
  },
  agriculture: {
    business: 'Coop Agri Mbouda',
    who: 'Mme Tagne, coopérative maraîchère à Mbouda, Ouest',
    scene: 'Les producteurs vendent au premier acheteur venu, sans connaître le prix du jour à Douala. Une partie de la récolte pourrit.',
    thread: [
      { from: 'client', voice: '0:18', text: '« J’ai 30 sacs de pommes de terre prêts vendredi, c’est quel prix ? »' },
      { from: 'ia', text: 'Prix du jour au marché Sandaga : 14 000 FCFA le sac. 2 acheteurs de la coopérative cherchent 50 sacs cette semaine.', buttons: ['Proposer mes 30 sacs'] },
      { from: 'client', text: 'Proposer mes 30 sacs' },
      { from: 'ia', text: 'Proposé ✅ Un acheteur prend 30 sacs à 13 500 FCFA, enlèvement vendredi 7 h au magasin.' },
      { from: 'system', text: 'Acompte MTN MoMo reçu · 120 000 FCFA' },
    ],
    outcome: 'Prix du jour connu, récolte vendue avant d’être sortie du champ, acompte encaissé.',
    features: [
      { title: 'Prix du jour', text: 'Le producteur demande en vocal, l’IA répond avec les prix des marchés.' },
      { title: 'Mise en relation', text: 'Offre des producteurs regroupée, envoyée aux acheteurs de la coopérative.' },
      { title: 'Conseils en langue locale', text: 'Alertes météo et conseils culture en vocal, dans la langue du producteur.' },
    ],
  },
  garage: {
    business: 'Garage Auto Plus',
    who: 'M. Djomo, garage mécanique et carrosserie à Ndokoti, Douala',
    scene: 'La voiture est au pont, le client ne répond pas pour valider le devis. Le pont reste bloqué deux jours.',
    thread: [
      { from: 'ia', text: 'Bonjour M. Etoa, diagnostic de votre Corolla : plaquettes et disques avant à changer. Devis : 85 000 FCFA, prête ce soir.', buttons: ['Valider le devis', 'Appeler le garage'] },
      { from: 'client', text: 'Les disques aussi c’est obligé ?' },
      { from: 'ia', text: 'Ils sont sous la cote minimale, voici la photo 📸 Sans eux, les plaquettes neuves s’useront en 2 mois.' },
      { from: 'client', text: 'D’accord, valider' },
      { from: 'ia', pay: { what: 'Acompte pièces · Corolla', amount: '40 000 FCFA' } },
      { from: 'system', text: 'Paiement Orange Money reçu · 40 000 FCFA' },
    ],
    outcome: 'Devis expliqué avec photo, validé et payé en 10 minutes : le pont tourne.',
    features: [
      { title: 'Devis avec photos', text: 'Le diagnostic part en photo, le client valide en un clic.' },
      { title: 'Voiture prête', text: 'Message automatique quand le véhicule est prêt, avec la facture.' },
      { title: 'Rappels d’entretien', text: 'Vidange, assurance, visite technique : le client revient au bon moment.' },
    ],
  },
  sport: {
    business: 'Fit Club Bonamoussadi',
    who: 'Coach Steve, salle de sport à Bonamoussadi, Douala',
    scene: 'Les abonnements expirent en silence. Quand le coach s’en rend compte, l’adhérent a déjà arrêté.',
    thread: [
      { from: 'ia', text: 'Salut Brice 💪 Ton abonnement se termine dimanche. Tu as fait 14 séances ce mois, record battu !', buttons: ['Renouveler 1 mois', 'Passer au trimestre'] },
      { from: 'client', text: 'Le trimestre c’est combien ?' },
      { from: 'ia', text: '45 000 FCFA au lieu de 3 × 18 000. Tu gagnes 9 000 FCFA.' },
      { from: 'client', text: 'Ok trimestre' },
      { from: 'ia', pay: { what: 'Abonnement trimestre', amount: '45 000 FCFA' } },
      { from: 'system', text: 'Paiement MTN MoMo reçu · 45 000 FCFA' },
    ],
    outcome: 'Renouvellement avant l’échéance, passé au trimestre : trois mois de chiffre sécurisés.',
    features: [
      { title: 'Renouvellement avant échéance', text: 'Rappel quelques jours avant la fin, avec le bilan de l’adhérent.' },
      { title: 'Relance des absents', text: 'Un adhérent qui ne vient plus reçoit un message du coach, pas une pub.' },
      { title: 'Cours et places', text: 'Réservation des cours collectifs et liste d’attente par message.' },
    ],
  },
  evenementiel: {
    business: 'Prestige Events',
    who: 'Mme Ngono, organisatrice de mariages et d’événements à Yaoundé',
    scene: 'Les demandes arrivent par dizaines : « c’est combien un mariage ? ». Les gros budgets se perdent au milieu.',
    thread: [
      { from: 'client', text: 'Bonjour, on se marie en août, vous faites la déco et le traiteur ?' },
      { from: 'ia', text: 'Félicitations 🎉 Oui ! Combien d’invités, et quelle date exacte ?', buttons: ['Moins de 150', '150 à 300', 'Plus de 300'] },
      { from: 'client', text: '150 à 300' },
      { from: 'client', text: 'Le 16 août, salle déjà réservée à Mvan' },
      { from: 'ia', text: 'Le 16 août est libre ✅ Pour 250 invités, comptez à partir de 4,5 M FCFA. Mme Ngono vous rappelle demain avec 3 ambiances.' },
      { from: 'team', text: 'Bonjour, ici Mme Ngono. Je vous appelle demain 10 h ? 🙂' },
    ],
    outcome: 'Demande qualifiée (date, invités, budget), gros dossier transmis en priorité.',
    features: [
      { title: 'Qualification des demandes', text: 'Date, nombre d’invités, budget : les gros dossiers remontent en tête.' },
      { title: 'Devis et acomptes', text: 'Devis envoyé dans la conversation, acompte et tranches en Mobile Money.' },
      { title: 'Groupe prestataires', text: 'Traiteur, déco, son : chacun reçoit le planning et ses consignes.' },
    ],
  },
  finance: {
    business: 'MicroCrédit Espoir',
    who: 'M. Fouda, établissement de microfinance à Mvog-Mbi, Yaoundé',
    scene: 'Les dossiers de crédit restent incomplets des semaines. Les échéances sont relancées à la main, une par une.',
    thread: [
      { from: 'client', text: 'Bonjour, je veux un crédit pour ma boutique' },
      { from: 'ia', text: 'Bonjour. Pour étudier votre demande, envoyez-moi : CNI recto-verso, une photo de la boutique, vos 3 derniers relevés Mobile Money.' },
      { from: 'client', photo: 'Photo de la CNI' },
      { from: 'ia', text: 'CNI reçue ✅ Il manque la photo de la boutique et les relevés. Votre conseiller est M. Fouda.' },
      { from: 'system', text: 'Dossier complet · transmis au comité' },
      { from: 'team', text: 'Votre dossier passe au comité jeudi. Je vous tiens informé. — M. Fouda' },
    ],
    outcome: 'Dossier complet en un jour au lieu de trois semaines, conseiller prévenu.',
    features: [
      { title: 'Collecte des pièces', text: 'L’IA liste ce qui manque, vérifie chaque photo et relance jusqu’au dossier complet.' },
      { title: 'Rappels d’échéance', text: 'Rappel avant chaque échéance, paiement Mobile Money, reçu envoyé.' },
      { title: 'Conseiller joignable', text: 'Les questions sensibles passent à un conseiller humain, avec tout l’historique.' },
    ],
  },
};
