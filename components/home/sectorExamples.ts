import type { Region } from '@/lib/currency';

type Example = {
  title: string;
  benefits: [string, string, string];
  kind: 'chat' | 'ticket' | 'agenda' | 'route' | 'file';
  heading: string;
  steps: [string, string, string];
};

export function examplesFor(region: Region): Record<string, Example> {
  const africa = region === 'africa';
  const channel = africa ? 'WhatsApp' : 'votre site';
  return {
    commerce: {
      title: 'Votre boutique vend même quand vous dormez',
      benefits: [`Vos clients consultent le stock sur ${channel}.`, 'Ils reçoivent un lien pour payer leur commande.', 'L’IA relance les paniers laissés en attente.'],
      kind: 'chat', heading: africa ? 'WhatsApp Business' : 'Discussion en ligne',
      steps: [africa ? 'La robe wax est disponible en M ?' : 'Le pull bleu existe en M ?', 'Oui, je vous envoie le lien de paiement.', africa ? 'Paiement Mobile Money reçu' : 'Paiement par carte reçu'],
    },
    restaurant: {
      title: 'La commande arrive directement en cuisine',
      benefits: ['Le client scanne le menu et choisit ses plats.', 'La cuisine reçoit la commande dès sa validation.', 'Vous êtes alerté quand un ingrédient vient à manquer.'],
      kind: 'ticket', heading: 'Bon de cuisine',
      steps: [africa ? 'Poulet DG' : 'Entrecôte', 'Commande reçue en cuisine', 'Plat prêt à servir'],
    },
    immobilier: {
      title: 'Vos visites se réservent pendant vos rendez-vous',
      benefits: ['L’IA demande le quartier et le budget.', 'Elle propose les biens qui correspondent.', 'La visite est inscrite dans votre agenda avec un rappel.'],
      kind: 'chat', heading: 'Demande de visite',
      steps: ['Je cherche un appartement en centre-ville.', 'Ce bien correspond à votre budget. Une visite demain ?', 'Visite confirmée dans l’agenda'],
    },
    sante: {
      title: 'Les patients réservent sans attendre au téléphone',
      benefits: ['Les créneaux libres sont visibles en ligne.', 'Chaque réservation met à jour le planning du cabinet.', 'Un rappel est envoyé avant la consultation.'],
      kind: 'agenda', heading: 'Consultations', steps: ['Jeudi matin', 'Jeudi après-midi', 'Rendez-vous confirmé'],
    },
    formation: {
      title: 'Chaque famille sait où en est son inscription',
      benefits: ['Les parents reçoivent le programme et les frais.', 'Ils transmettent les pièces et réservent une séance d’essai.', 'Les échéances de scolarité sont rappelées automatiquement.'],
      kind: 'file', heading: 'Inscription scolaire', steps: ['Dossier reçu', 'Séance d’essai réservée', 'Rappel de scolarité programmé'],
    },
    logistique: {
      title: 'Vos clients suivent leur colis sans vous appeler',
      benefits: ['Le client est prévenu au départ de la livraison.', 'Il reçoit une confirmation avec la preuve de dépôt.', 'Vous retrouvez les courses et incidents de la journée.'],
      kind: 'route', heading: 'Suivi du colis', steps: ['Dépôt', 'En route', 'Colis livré'],
    },
    hotellerie: {
      title: 'Vous prenez des réservations en direct',
      benefits: ['Les voyageurs voient les chambres libres à leurs dates.', 'Ils valident le séjour avec un acompte.', 'Votre équipe connaît les arrivées à préparer.'],
      kind: 'chat', heading: 'Réservation de séjour', steps: ['Une chambre libre ce week-end ?', 'Oui, voici le lien pour verser l’acompte.', 'Séjour confirmé'],
    },
    btp: {
      title: 'Chaque devis reste lié à son chantier',
      benefits: ['L’IA rassemble les demandes pour préparer le devis.', 'Votre équipe suit les matériaux utilisés sur place.', 'Le client reçoit les photos d’avancement.'],
      kind: 'file', heading: 'Fiche chantier', steps: ['Devis préparé', 'Matériaux enregistrés', 'Photos envoyées au client'],
    },
    finance: {
      title: 'Vous repérez les dossiers incomplets avant l’échéance',
      benefits: ['Chaque client retrouve la liste des pièces à envoyer.', 'Vous suivez les documents reçus dans son dossier.', 'L’IA rappelle les échéances aux clients concernés.'],
      kind: 'file', heading: africa ? 'Dossier de financement' : 'Dossier de courtage', steps: ['Justificatifs demandés', 'Pièces reçues', 'Dossier prêt à vérifier'],
    },
    pharmacie: {
      title: 'Les clients vérifient la disponibilité avant de venir',
      benefits: ['La demande arrive directement à l’officine.', 'Votre équipe vérifie le stock et valide la réservation.', 'Le client sait quand passer au comptoir.'],
      kind: 'file', heading: 'Retrait en pharmacie', steps: ['Demande reçue', 'Stock vérifié', 'Retrait confirmé'],
    },
    beaute: {
      title: 'Le salon prend les réservations pendant vos soins',
      benefits: ['Les clientes choisissent leur prestation en ligne.', 'Le créneau est réservé dès le versement de l’acompte.', 'Un rappel les invite à prévoir leur prochain soin.'],
      kind: 'agenda', heading: 'Agenda du salon', steps: ['Samedi matin', 'Samedi après-midi', 'Acompte reçu'],
    },
    ecommerce: {
      title: 'Le stock affiché suit vos ventes en ligne',
      benefits: ['Les disponibilités sont à jour sur votre site.', 'Le paiement confirme la commande.', 'Un message propose de reprendre un panier abandonné.'],
      kind: 'chat', heading: 'Panier en attente', steps: ['Mon panier est encore disponible ?', 'Oui, vous pouvez reprendre votre commande ici.', 'Commande validée'],
    },
    distribution: {
      title: 'Les revendeurs commandent selon le stock disponible',
      benefits: ['Le revendeur consulte les disponibilités.', 'La commande rejoint la liste de préparation.', 'Vous suivez la livraison jusqu’à réception.'],
      kind: 'route', heading: 'Commande revendeur', steps: ['Entrepôt', 'En route', 'Réception confirmée'],
    },
    agriculture: {
      title: 'Vos ventes suivent le rythme des récoltes',
      benefits: ['Vous enregistrez les récoltes disponibles.', 'Vous voyez les quantités déjà réservées.', 'Vous planifiez la production selon les commandes.'],
      kind: 'file', heading: 'Suivi de récolte', steps: ['Récolte enregistrée', 'Quantités réservées', 'Stock actualisé'],
    },
    garage: {
      title: 'Vos clients valident le devis à distance',
      benefits: ['La demande de rendez-vous arrive en ligne.', 'Le client reçoit le devis et confirme les travaux.', 'Un rappel est prévu pour le prochain entretien.'],
      kind: 'file', heading: 'Atelier', steps: ['Rendez-vous pris', 'Devis accepté', 'Entretien programmé'],
    },
    sport: {
      title: 'Vous gardez le contact avec les membres inactifs',
      benefits: ['Les inscriptions sont centralisées.', 'Vous suivez les paiements des abonnements.', 'Un message invite les absents à revenir.'],
      kind: 'file', heading: 'Suivi des adhésions', steps: ['Inscription enregistrée', 'Abonnement actif', 'Rappel programmé'],
    },
    evenementiel: {
      title: 'Votre équipe reçoit des demandes de devis précises',
      benefits: ['L’IA demande la date et le nombre d’invités.', 'Elle recueille le budget pour préparer le devis.', 'Vous suivez les acomptes de chaque événement.'],
      kind: 'chat', heading: 'Demande de devis', steps: ['Je prépare une réception.', 'Quelle date et combien de personnes prévoyez-vous ?', 'Demande ajoutée au planning'],
    },
  };
}
