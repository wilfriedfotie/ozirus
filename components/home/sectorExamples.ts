import type { Region } from '@/lib/currency';

type Scenario = [label: string, message: string, context: string, reason: string];
export type Example = {
  title: string;
  benefits: [string, string, string];
  heading: string;
  scenarios: [Scenario, Scenario, Scenario];
};

export function examplesFor(region: Region): Record<string, Example> {
  const africa = region === 'africa';
  const channel = africa ? 'WhatsApp' : 'votre site';
  return {
    commerce: {
      title: 'Qui attend encore le retour de cet article ?',
      benefits: ['L’IA retrouve les clients qui ont demandé une taille épuisée.', 'Elle vérifie le stock disponible dans chaque boutique.', 'Votre équipe peut proposer une réservation avant le prochain passage.'],
      heading: africa ? 'Nouvel arrivage · Robes wax' : 'Nouvel arrivage · Vestes',
      scenarios: [
        ['Inès', 'Votre taille M vient de rentrer en bleu. Je vous la garde jusqu’à ce soir ?', 'Taille M · 2 en rayon', 'Demande reçue sur ' + channel + ' il y a trois jours.'],
        ['Léa', 'Le modèle noir en L est disponible au centre-ville. Vous préférez un transfert ici ?', 'Taille L · Autre boutique', 'Un transfert peut éviter une vente perdue.'],
        ['Emma', 'Le vert en S revient vendredi. Voulez-vous être prévenue à la livraison ?', 'Taille S · Réassort attendu', 'Attendre la réception avant de promettre un retrait.'],
      ],
    },
    restaurant: {
      title: 'Une table se libère. Qui peut encore venir dîner ?',
      benefits: ['L’IA rapproche les annulations de votre liste d’attente.', 'Elle vérifie le nombre de couverts et l’heure souhaitée.', 'Vous proposez la table à un seul groupe à la fois.'],
      heading: 'Ce soir · 4 places à 20 h',
      scenarios: [
        ['Nora', 'Une table pour quatre vient de se libérer à 20 h. Vous êtes toujours partants ?', '4 couverts · 20 h demandé', 'Premier groupe à contacter.'],
        ['Yann', 'Une arrivée à 20 h au lieu de 20 h 30 vous conviendrait-elle ?', '3 couverts · Horaire flexible', 'À proposer si Nora décline.'],
        ['Rose', 'Je vous garde sur la liste pour six. Accepteriez-vous deux tables voisines ?', '6 couverts · Salle intérieure', 'Vérifier la seconde table avant confirmation.'],
      ],
    },
    immobilier: {
      title: 'Et si votre prochain acheteur était déjà dans vos contacts ?',
      benefits: ['Dès qu’un bien entre en vente, l’IA retrouve les demandes qui lui correspondent.', 'Vous voyez qui rappeler en premier selon le budget, les critères et le financement.', 'Comparez les trois profils pour découvrir la relance proposée à chacun.'],
      heading: africa ? 'Villa · 85 M FCFA' : 'Villa · 385 000 €',
      scenarios: [
        ['Sarah', 'La villa avec jardin que vous cherchiez vient de rentrer. Toujours libre samedi pour la visiter ?', africa ? 'Sarah · Budget 90 M FCFA' : 'Sarah · Budget 400 000 €', 'Quartier et budget validés. Financement prêt.'],
        ['Marc', 'Cette villa a trois chambres et un bureau. Le bureau pourrait-il remplacer la quatrième chambre ?', africa ? 'Marc · Budget 88 M FCFA' : 'Marc · Budget 395 000 €', 'Budget adapté. Un critère reste à vérifier.'],
        ['Anna', 'Je garde votre budget en tête. Souhaitez-vous aussi recevoir les offres du quartier voisin ?', africa ? 'Anna · Budget 80 M FCFA' : 'Anna · Budget 360 000 €', 'Prix au-dessus du plafond. Ne pas envoyer la fiche.'],
      ],
    },
    sante: {
      title: 'Un désistement peut raccourcir la liste d’attente',
      benefits: ['Le secrétariat garde la main sur les priorités.', 'L’IA vérifie les disponibilités indiquées par les patients.', 'Le rendez-vous initial reste réservé jusqu’à confirmation du changement.'],
      heading: 'Secrétariat · Mardi à 10 h',
      scenarios: [
        ['Alice', 'Un créneau se libère mardi à 10 h. Voulez-vous avancer votre rendez-vous ?', 'Matinée disponible · Rappel accepté', 'Proposer le créneau après accord du secrétariat.'],
        ['Paul', 'Pourriez-vous venir mardi matin si une place se libère ?', 'Disponibilités à préciser', 'Vérifier avant de déplacer le rendez-vous.'],
        ['Jade', 'Nous conservons votre rendez-vous de vendredi à 16 h.', 'Après-midi uniquement', 'Éviter une proposition incompatible.'],
      ],
    },
    formation: {
      title: 'Qu’est-ce qui bloque les dernières inscriptions ?',
      benefits: ['L’IA distingue une pièce manquante d’une hésitation sur le programme.', 'Les familles reçoivent la prochaine étape qui les concerne.', 'Votre équipe rappelle en priorité les familles qui demandent un échange.'],
      heading: 'Rentrée · Dossiers en attente',
      scenarios: [
        ['Lina', 'Il manque seulement la photo pour finaliser le dossier. Vous pouvez la déposer dans votre espace.', 'Dossier · 4 pièces sur 5', 'Inutile de redemander les documents déjà reçus.'],
        ['Noé', 'Vous hésitiez entre les deux programmes. Une séance d’essai mercredi vous aiderait-elle à choisir ?', 'Visite effectuée · Choix en attente', 'Proposer un essai avant de relancer les frais.'],
        ['Eva', 'Le cours du samedi est complet. Le groupe du mercredi après-midi vous conviendrait-il ?', 'Samedi complet · 2 places mercredi', 'Proposer une alternative sans changer le dossier.'],
      ],
    },
    logistique: {
      title: 'Prévenez le client avant qu’il appelle pour son colis',
      benefits: ['L’IA compare les scans du colis au délai annoncé.', 'Elle signale les livraisons qui risquent de bloquer.', 'Le client reçoit une prochaine étape fondée sur le dernier statut connu.'],
      heading: 'Tournée · Suivi des colis',
      scenarios: [
        ['N° 104', 'Le départ a été retardé. Nous vous communiquerons le nouveau créneau dès confirmation du chauffeur.', 'Départ prévu à 9 h · Toujours au dépôt', 'Alerter le client sans inventer une heure d’arrivée.'],
        ['N° 208', 'Le chauffeur ne trouve pas l’entrée. Pouvez-vous préciser un repère près du bâtiment ?', 'Livraison en cours · Adresse imprécise', 'Transmettre le repère pour éviter un second trajet.'],
        ['N° 316', 'Votre colis a été déposé à l’accueil à 14 h 10. La preuve de dépôt est disponible.', 'Livré · Signature enregistrée', 'Joindre le justificatif à la réponse.'],
      ],
    },
    hotellerie: {
      title: 'Transformez les demandes de disponibilité en réservations directes',
      benefits: ['L’IA vérifie les nuits libres pour toute la durée du séjour.', 'Elle tient compte du nombre de voyageurs et des options demandées.', 'Elle propose une autre formule si la chambre souhaitée est prise.'],
      heading: 'Hôtel · Week-end du 12 au 14',
      scenarios: [
        ['Couple', 'La chambre avec balcon est libre les deux nuits. Souhaitez-vous le lien de réservation ?', africa ? '2 nuits · 90 000 FCFA au total' : '2 nuits · 240 € au total', 'Tarif direct avec petit déjeuner.'],
        ['Famille', 'La suite familiale est prise. Deux chambres communicantes pourraient-elles vous convenir ?', '2 adultes · 2 enfants', 'Les deux chambres sont libres sur tout le séjour.'],
        ['Groupe', 'Nous avons quatre chambres samedi et six dimanche. Pouvez-vous décaler votre arrivée ?', '6 chambres · Dates flexibles', 'Vérifier les autres nuits avant de bloquer le groupe.'],
      ],
    },
    btp: {
      title: 'Repérez les écarts de chantier avant la facture finale',
      benefits: ['L’IA compare le devis signé aux achats et aux demandes du client.', 'Elle distingue les écarts de quantité des travaux supplémentaires.', 'Le conducteur de travaux valide les décisions qui changent le budget.'],
      heading: 'Chantier · Point de marge',
      scenarios: [
        ['Achats', 'Le fournisseur facture 120 sacs. Le bon de livraison en indique 100. Vérifiez les 20 sacs d’écart.', 'Ciment · Facture à contrôler', 'Rapprocher les deux pièces avant validation.'],
        ['Travaux', 'La terrasse ne figure pas dans le devis signé. Voulez-vous un chiffrage séparé ?', 'Demande client · 18 m² en plus', 'Préparer un avenant avant les travaux.'],
        ['Délai', 'La livraison est prévue jeudi et la pose mercredi. Pouvez-vous avancer la livraison ?', 'Carrelage · Décalage d’un jour', 'Contacter le fournisseur avant de déplacer l’équipe.'],
      ],
    },
    finance: {
      title: 'Quel dossier risque de manquer son échéance ?',
      benefits: ['L’IA rapproche chaque dossier de votre liste de pièces attendues.', 'Elle repère les doublons et les justificatifs incomplets.', 'Votre équipe valide le dossier avant transmission.'],
      heading: africa ? 'Financement · Suivi des pièces' : 'Courtage · Suivi des pièces',
      scenarios: [
        ['A12', 'La page 2 du justificatif manque. Pouvez-vous la déposer dans votre espace sécurisé ?', 'Échéance demain · 1 page absente', 'Relancer uniquement sur la pièce concernée.'],
        ['B08', 'Le document de mai figure deux fois. Il nous manque celui de juin.', 'Échéance vendredi · Doublon', 'Vérifier la période avant transmission.'],
        ['C31', 'Nous avons reçu toutes les pièces demandées. Votre conseiller va les examiner.', 'Liste complète · Contrôle en attente', 'Arrêter les rappels automatiques.'],
      ],
    },
    pharmacie: {
      title: 'Évitez un déplacement inutile à vos clients',
      benefits: ['L’IA regroupe les demandes de disponibilité.', 'Elle distingue le stock en rayon des articles déjà réservés.', 'L’équipe de l’officine confirme chaque retrait.'],
      heading: 'Officine · Retraits du jour',
      scenarios: [
        ['En rayon', 'Votre tensiomètre est mis de côté au comptoir jusqu’à 18 h.', '3 en stock · 1 réservé', 'Retrait confirmé par l’équipe.'],
        ['Réservé', 'Le dernier exemplaire est réservé. Voulez-vous être prévenu si la réservation est annulée ?', 'Trousse de voyage · 0 disponible', 'Ne pas promettre le même article deux fois.'],
        ['Arrivage', 'La livraison est prévue demain. Nous vous écrirons dès réception.', 'Thermomètre · Commande en cours', 'Attendre le contrôle du colis avant le retrait.'],
      ],
    },
    beaute: {
      title: 'Rentabilisez les heures creuses de votre salon',
      benefits: ['L’IA repère les trous entre deux rendez-vous.', 'Elle compare la durée des prestations aux disponibilités des clientes.', 'Vous proposez un créneau sans faire attendre la cliente suivante.'],
      heading: 'Salon · 45 minutes libres',
      scenarios: [
        ['Maya', 'Une place se libère à 14 h pour votre brushing. Vous souhaitez l’avancer ?', 'Brushing · 35 min', 'La prestation laisse 10 minutes de battement.'],
        ['Awa', 'Pour votre couleur, je peux vous proposer jeudi à 10 h. Cela vous convient ?', 'Couleur · 90 min', 'Le créneau du jour est trop court.'],
        ['Zoé', 'Votre manucure de vendredi est maintenue. On vous attend à 16 h.', 'Manucure · Acompte reçu', 'La cliente a déjà confirmé son horaire.'],
      ],
    },
    ecommerce: {
      title: 'Pourquoi vos clients quittent-ils leur panier ?',
      benefits: ['L’IA repère la dernière étape atteinte avant le départ.', 'Elle adapte la relance au problème rencontré.', 'Une commande déjà payée sort des relances.'],
      heading: 'Boutique · Paniers en attente',
      scenarios: [
        ['Livraison', 'Le retrait en boutique est gratuit. Voulez-vous reprendre votre panier avec cette option ?', africa ? 'Frais affichés · 2 500 FCFA' : 'Frais affichés · 7 €', 'Panier quitté au choix de la livraison.'],
        ['Paiement', africa ? 'Le paiement Mobile Money a expiré. Souhaitez-vous un nouveau lien ?' : 'Le paiement a expiré. Voulez-vous reprendre la commande par carte ?', 'Transaction expirée · Aucun débit confirmé', 'Vérifier le statut avant toute nouvelle demande.'],
        ['Stock', 'La paire en 42 est épuisée. Voulez-vous une alerte dès son retour ?', 'Pointure 42 · Rupture', 'Suspendre les rappels de paiement.'],
      ],
    },
    distribution: {
      title: 'Acceptez les commandes que vous pouvez vraiment livrer',
      benefits: ['L’IA déduit les réservations du stock physique.', 'Elle compare les quantités demandées aux disponibilités par dépôt.', 'Vos commerciaux peuvent négocier une livraison partielle.'],
      heading: 'Dépôt · 60 cartons disponibles',
      scenarios: [
        ['Nord', 'Vos 40 cartons sont disponibles. Puis-je les réserver pour la tournée de mardi ?', 'Demande · 40 cartons', '80 en dépôt, dont 20 déjà réservés.'],
        ['Centre', 'Nous pouvons livrer 60 cartons maintenant et 15 au prochain arrivage. Cela vous convient ?', 'Demande · 75 cartons', 'Faire valider les deux livraisons séparément.'],
        ['Sud', 'Vos 20 cartons sont déjà réservés. Confirmez-vous le retrait de demain ?', 'Réservation existante · 20 cartons', 'Ne pas les déduire une seconde fois.'],
      ],
    },
    agriculture: {
      title: 'Trouvez un débouché avant de perdre votre récolte',
      benefits: ['L’IA soustrait les commandes fermes de la récolte disponible.', 'Elle retrouve les acheteurs habituels selon leurs volumes.', 'Vous comparez les offres en tenant compte du transport.'],
      heading: 'Récolte · 300 kg de tomates',
      scenarios: [
        ['Marché', 'Il reste 120 kg à retirer aujourd’hui. Souhaitez-vous reprendre votre quantité habituelle ?', '300 kg récoltés · 180 kg réservés', 'Le grossiste peut enlever tout le solde.'],
        ['Hôtel', 'Je peux livrer vos 40 kg demain matin. Souhaitez-vous confirmer la commande ?', 'Cuisine · 40 kg demandés', 'Il restera 80 kg à placer si l’hôtel confirme.'],
        ['Coop', africa ? 'À 500 FCFA le kilo, les 120 kg rapportent 54 000 FCFA après transport.' : 'À 2 € le kilo, les 120 kg rapportent 210 € après transport.', africa ? 'Transport · 6 000 FCFA' : 'Transport · 30 €', 'Comparer avec le prix proposé sur place.'],
      ],
    },
    garage: {
      title: 'Qu’est-ce qui retarde la sortie du véhicule ?',
      benefits: ['L’IA distingue un devis en attente d’une pièce manquante.', 'Le client reçoit une demande précise à chaque étape.', 'Votre équipe sait quel véhicule peut libérer une place à l’atelier.'],
      heading: 'Atelier · Véhicules en cours',
      scenarios: [
        ['Devis', africa ? 'Le devis de 65 000 FCFA est prêt. Souhaitez-vous valider les travaux ?' : 'Le devis de 340 € est prêt. Souhaitez-vous valider les travaux ?', 'Citadine · Accord en attente', 'Aucun travail supplémentaire sans validation.'],
        ['Pièce', 'La pièce est annoncée pour jeudi. Nous confirmerons la date de restitution à réception.', 'Utilitaire · Livraison décalée', 'Prévenir le client avant son déplacement.'],
        ['Retrait', 'Votre véhicule est prêt. Pouvez-vous passer avant 18 h pour récupérer les clés ?', 'Berline · Contrôle terminé', 'Proposer un retrait avant la fermeture.'],
      ],
    },
    sport: {
      title: 'Repérez les adhérents qui décrochent avant le renouvellement',
      benefits: ['L’IA compare les dernières visites au rythme habituel.', 'Elle tient compte des pauses déjà signalées.', 'Votre équipe propose une reprise adaptée aux disponibilités du membre.'],
      heading: 'Club · Adhérents à suivre',
      scenarios: [
        ['Lucas', 'Le cours du soir est complet. Voulez-vous essayer celui de 18 h mercredi ?', '3 réservations refusées en 2 semaines', 'Proposer un cours avec des places libres.'],
        ['Sara', 'Un nouveau cours ouvre le samedi. Ce jour vous convient-il mieux que la semaine ?', 'Dernière visite il y a 21 jours', 'Sara avait demandé un créneau le week-end.'],
        ['Joël', 'Votre pause se termine lundi. Souhaitez-vous retrouver votre groupe habituel ?', 'Pause demandée · Reprise lundi', 'Programmer le message pour le jour de reprise.'],
      ],
    },
    evenementiel: {
      title: 'Quel événement pouvez-vous chiffrer dès aujourd’hui ?',
      benefits: ['L’IA vérifie la date, le nombre d’invités et les prestations attendues.', 'Elle compare chaque demande à la capacité des salles.', 'Votre équipe prépare une offre ou pose la seule question manquante.'],
      heading: 'Réceptions · Demandes de devis',
      scenarios: [
        ['Mariage', 'La salle avec terrasse est libre le 18 mai. Souhaitez-vous une visite avant de choisir le menu ?', '120 invités · 140 places', 'Date et budget connus. Préparer le devis.'],
        ['Séminaire', 'Pour vos 80 participants, faut-il prévoir un déjeuner ou uniquement les pauses café ?', 'Journée complète · Restauration à préciser', 'Ce choix change le prix par participant.'],
        ['Gala', 'La grande salle est prise le samedi. Le vendredi soir conviendrait-il à vos 200 invités ?', '200 invités · Date à revoir', 'Proposer la même capacité un jour plus tôt.'],
      ],
    },
  };
}
