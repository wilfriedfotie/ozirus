import { OFFERS, formatOfferPrice, offerPrice } from '@/app/mvp/theme';
import type { Currency } from '@/lib/currency';

/** Questions de la home : affichées telles quelles et reprises en JSON-LD (FAQPage), une seule source. */
export function homeFaq(cur: Currency): { q: string; a: string; href?: string; link?: string }[] {
  const offers = OFFERS.map(o => `${formatOfferPrice(offerPrice(o, cur), cur)} HT en ${o.days} jours`).join(', ');
  const cost = { q: 'Combien coûte un projet avec Ozirus ?', a: `Une application est à prix fixe : ${offers}, hors promotion en cours. Une automatisation est chiffrée pendant le diagnostic gratuit de 30 minutes.` };
  const leave = { q: 'Et si j’arrête de travailler avec Ozirus ?', a: 'Vous gardez le code, les comptes et les accès, à votre nom. Vous continuez seul, avec votre équipe ou avec un autre prestataire.' };
  // Afrique : marché qui découvre l'IA, on répond d'abord aux questions de base.
  if (cur === 'XAF') return [
    { q: 'L’IA, c’est quoi pour mon entreprise ?', a: 'Un assistant sur votre téléphone ou votre PC. Il lit les messages de vos clients, leur répond, note les ventes, suit le stock et vous prévient quand quelque chose ne va pas.' },
    { q: 'Est-ce que l’IA va remplacer mes employés ?', a: 'Non. Elle prend les tâches répétitives : répondre aux mêmes questions, recopier, relancer. Votre équipe garde la vente, le conseil et la décision.' },
    { q: 'Et si internet coupe ?', a: 'Avec Ozirus OS, notre outil de gestion, vous continuez à enregistrer ventes et stock sur votre PC. Les réponses aux messages des clients reprennent au retour de la connexion.' },
    cost,
    leave,
  ];
  return [
    { q: 'Que fait Ozirus ?', a: 'Ozirus est une agence IA fondée par Wilfried Fotie. Elle automatise les tâches des PME et développe des applications web et mobiles. La mémoire, les règles et le code restent la propriété du client.' },
    { q: 'Qu’est-ce que l’architecture cognitive d’une entreprise ?', a: 'C’est tout ce qui fait réfléchir une IA comme votre entreprise : sa mémoire, ses règles, ses méthodes, ses accès, ses tests et son historique. Le modèle d’IA (Claude, GPT, Gemini, Mistral) n’est que le moteur : il se remplace.', href: '/architecture-cognitive', link: 'Lire la définition complète' },
    { q: 'Que se passe-t-il si je change de fournisseur d’IA ?', a: 'Si votre architecture cognitive est chez vous, vous testez le nouveau modèle sur vos cas réels, puis vous basculez. Si elle est chez le fournisseur, il faut la reconstruire.' },
    cost,
    leave,
  ];
}
