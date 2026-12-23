'use client';

// Landing d'Ozia (ozia.ozirus.agency) : l'IA d'Ozirus qui travaille dans la PME, en liste d'attente.
// Même DA que la home (blanc, violet #7967FF, Clash Display pour les titres), header autonome (pas de
// SharedNav). Démo = le récap du matin d'Ozia des pages secteur (OziaRecap + OPS_STORIES), par métier.
// Europe d'abord : aucun WhatsApp, Mobile Money ni FCFA sur cette page.
import { useState } from 'react';
import {
  ArrowRight, BookOpenText, Building2, CalendarClock, Check, ChevronDown, Code2, Globe, Hash, Lock, Mail,
  MessagesSquare, ShieldCheck, UserRound, Users, Layers, Cpu, Plug, Workflow, Briefcase, MonitorSmartphone, Send, PencilLine,
} from 'lucide-react';
import OziaRecap from '@/components/sectors/OziaRecap';
import ActivityFeed from './ActivityFeed';
import CookieSettingsLink from '@/components/CookieSettingsLink';
import { OPS_STORIES } from '@/lib/sectors/ozia';
import { useMainSiteHref } from '@/lib/useMainSiteHref';
import WaitlistForm from './WaitlistForm';
import { track } from '@vercel/analytics';
import { analyticsAllowed } from '@/lib/consent';
import './ozia.css';

const DEMOS = [
  { id: 'btp', label: 'Rénovation' },
  { id: 'immobilier', label: 'Agence immobilière' },
  { id: 'commerce', label: 'Boutique' },
  { id: 'sante', label: 'Cabinet médical' },
  { id: 'finance', label: 'Courtage' },
  { id: 'evenementiel', label: 'Événementiel' },
] as const;

const TOOLS = [
  'Gmail', 'Outlook', 'Microsoft Teams', 'Slack', 'Google Agenda', 'HubSpot', 'Pipedrive', 'Salesforce', 'Excel', 'Google Sheets',
  'Notion', 'Odoo', 'Pennylane', 'Sage', 'Qonto', 'Stripe', 'Shopify', 'WooCommerce', 'Doctolib', 'Planity', 'Zenchef',
  'Obat', 'Calendly', 'Typeform', 'Google Drive', 'SharePoint', 'Dropbox', 'Yousign', 'Trello', 'Asana',
];

const LAYERS = [
  { icon: Cpu, t: 'Les meilleurs modèles d’IA', s: 'Ozia choisit le modèle adapté à chaque tâche : rédiger, lire un document, calculer, résumer.' },
  { icon: Workflow, t: 'Un moteur qui agit', s: 'Elle enchaîne les étapes d’une tâche (lire, vérifier, rédiger, classer) au lieu de répondre en une phrase.' },
  { icon: Plug, t: 'Branchée sur vos outils', s: 'Messagerie, agenda, CRM, facturation, fichiers : elle lit et prépare là où les données vivent déjà.' },
  { icon: Building2, t: 'La mémoire de l’entreprise', s: 'Clients, prix, conditions, ton, procédures. Partagée par l’équipe, enrichie à chaque échange.' },
  { icon: Briefcase, t: 'Votre métier', s: 'Des savoir-faire prêts pour votre secteur : devis de chantier, dossiers locataires, relances de patients…' },
  { icon: ShieldCheck, t: 'Sécurité et contrôle', s: 'Droits par personne et par outil, validation avant envoi, journal de chaque action.' },
  { icon: MonitorSmartphone, t: 'Là où vous êtes', s: 'E-mail, Teams, Slack, votre site : vous lui parlez où vous travaillez, elle vous répond au même endroit.' },
];

const TRADES = [
  { id: 'btp', label: 'Artisans & rénovation', pain: 'Les devis s’écrivent le soir, après le chantier.' },
  { id: 'immobilier', label: 'Agences immobilières', pain: 'Les portails envoient plus de contacts que vous ne pouvez rappeler.' },
  { id: 'sante', label: 'Cabinets & cliniques', pain: 'Le téléphone sonne pendant les consultations.' },
  { id: 'finance', label: 'Courtiers & cabinets', pain: 'Un dossier incomplet bloque tout le reste.' },
  { id: 'commerce', label: 'Commerces', pain: 'Les questions clients arrivent sur cinq canaux à la fois.' },
  { id: 'evenementiel', label: 'Événementiel', pain: 'Chaque demande de devis réclame dix allers-retours.' },
  { id: 'hotellerie', label: 'Hôtels', pain: 'Les demandes de réservation arrivent la nuit.' },
  { id: 'ecommerce', label: 'E-commerce', pain: 'Le service client mange la journée.' },
] as const;

const PROBLEMS = [
  {
    n: '01',
    t: 'Elle oublie tout.',
    s: 'Chaque conversation repart de zéro. Vous réexpliquez vos clients, vos prix, votre façon d’écrire, puis vous recommencez le lendemain.',
  },
  {
    n: '02',
    t: 'Elle attend qu’on lui parle.',
    s: 'Un assistant qui ne répond que lorsqu’on lui écrit ne relance aucun devis. Les tâches qui comptent sont celles auxquelles personne ne pense.',
  },
  {
    n: '03',
    t: 'Le savoir-faire reste sur un poste.',
    s: 'Celui qui a trouvé la bonne façon de faire la garde pour lui. Le jour où il part, l’entreprise repart de zéro.',
  },
];

const DAY = [
  { at: '07:30', t: 'Le récap du matin', s: 'Ce qui est arrivé pendant la nuit, ce qu’elle en a fait, ce qui attend votre accord.' },
  { at: '09:00', t: 'Les relances de devis', s: 'Devis sans réponse depuis 3, 7 ou 14 jours : une relance écrite dans votre ton, prête à partir.' },
  { at: '11:15', t: 'Une demande arrive sur le site', s: 'Le besoin est qualifié, la réponse rédigée avec vos prix, un créneau proposé dans votre agenda.' },
  { at: '15:40', t: 'Une facture passe en retard', s: 'Rappel courtois, puis ferme. Vous êtes prévenu avant qu’elle ne devienne un impayé.' },
  { at: 'Lundi 07:15', t: 'Le point de la semaine', s: 'Chiffre d’affaires, devis en cours, retards, trois alertes. Dix lignes, pas un tableau de bord de plus.' },
];

const CHANNELS = [
  { icon: Mail, t: 'E-mail', s: 'Gmail, Outlook' },
  { icon: Users, t: 'Teams', s: 'dans vos conversations' },
  { icon: Hash, t: 'Slack', s: 'dans vos canaux' },
  { icon: Globe, t: 'Votre site', s: 'demandes et devis' },
  { icon: Code2, t: 'Vos logiciels', s: 'CRM, facturation, agenda' },
];

const FAQ = [
  {
    q: 'Quand pourrai-je utiliser Ozia ?',
    a: 'Nous ouvrons l’accès par petits groupes, dans l’ordre des inscriptions, parce que nous installons Ozia avec chaque entreprise : connexion à vos outils, mémoire de départ, premières routines. Vous recevez un e-mail quand votre tour arrive.',
  },
  {
    q: 'En quoi est-ce différent de ChatGPT, Copilot ou Gemini ?',
    a: 'Ces assistants répondent quand on leur écrit. Ozia connaît votre entreprise, travaille à heure fixe ou quand un événement se produit (un devis qui vieillit, une facture en retard), et prépare le travail dans vos outils. Vous validez, elle exécute.',
  },
  {
    q: 'Faut-il changer d’outils ?',
    a: 'Non. Ozia se branche sur ce que vous utilisez déjà : messagerie, agenda, CRM, logiciel de facturation, tableurs. Votre équipe garde ses habitudes.',
  },
  {
    q: 'Peut-elle envoyer quelque chose sans moi ?',
    a: 'Au départ, non : tout passe par votre validation. Ensuite, c’est vous qui décidez, tâche par tâche, ce qu’elle peut faire seule. Chaque action est inscrite dans un journal que vous pouvez relire.',
  },
  {
    q: 'Combien cela coûtera-t-il ?',
    a: 'Le prix sera annoncé aux inscrits avant l’ouverture. Les premières entreprises de la liste profiteront d’un tarif de lancement.',
  },
  {
    q: 'Qui est derrière Ozia ?',
    a: 'Ozirus Agency, qui intègre l’IA dans les PME et construit des produits IA. Ozia est l’IA que nous installons chez nos clients, réunie en un seul produit.',
  },
];

export default function OziaPage() {
  const [demo, setDemo] = useState<string>('btp');
  const [sent, setSent] = useState(false);
  const pickTrade = (id: string) => {
    setDemo(id);
    document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const mainSite = useMainSiteHref();
  const requestDemo = () => {
    if (analyticsAllowed()) track('ozia_demo_request', { from: 'page' });
    window.dispatchEvent(new CustomEvent('ozirus:open-contact-modal', {
      detail: { message: 'Bonjour, je souhaite une démonstration d’Ozia pour mon entreprise.\n\nMon activité : \nMes outils : ' },
    }));
  };

  return (
    <div className="ozi">
      <header className="ozi-bar">
        <div className="ozi-top">
          <a className="ozi-brand" href="#top" aria-label="Ozia, par Ozirus">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Ozirus" height={30} />
            <span className="ozi-brand-sep" aria-hidden />
            <span className="ozi-brand-name">Ozia</span>
          </a>
          <nav className="ozi-nav" aria-label="Sections">
            <a href="#probleme">Le problème</a>
            <a href="#architecture">Comment</a>
            <a href="#metiers">Métiers</a>
            <a href="#demo">Démo</a>
            <a href="#faq">Questions</a>
          </nav>
          <a className="ozi-cta" href="#liste">Rejoindre la liste</a>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="ozi-hero ozi-wrap">
          <div className="ozi-hero-text">
          <h1 className="ozi-h1">
            Votre entreprise mérite aussi
            <span>son intelligence artificielle.</span>
          </h1>
          <p className="ozi-lead">
            Ozia connaît votre activité, utilise vos outils et travaille à vos côtés : elle prépare vos rendez-vous, suit vos
            prospects, relance vos devis et vous attend chaque matin avec le point du jour. Elle prépare, vous validez.
          </p>
          <WaitlistForm variant="short" />
          <p className="ozi-hero-note">
            Accès par petits groupes, dans l’ordre des inscriptions.{' '}
            <button type="button" className="ozi-linkbtn" onClick={requestDemo}>Ou demandez une démonstration</button>
          </p>
          </div>
          <div className="ozi-hero-demo">
            <ActivityFeed />
          </div>
        </section>

        {/* OUTILS */}
        <section className="ozi-tools-band" aria-label="Outils sur lesquels Ozia se branche">
          <p className="ozi-tools-t">Elle se branche sur les outils que vous avez déjà</p>
          <div className="ozi-marquee">
            <div className="ozi-marquee-track">
              {[...TOOLS, ...TOOLS].map((t, i) => <span key={i} aria-hidden={i >= TOOLS.length}>{t}</span>)}
            </div>
          </div>
        </section>

        {/* PROBLÈME */}
        <section id="probleme" className="ozi-section ozi-wrap">
          <h2 className="ozi-h2">
            Vous avez essayé l’IA.
            <span>Votre semaine n’a pas changé.</span>
          </h2>
          <p className="ozi-sub">
            Ce n’est pas une question de modèle. Les assistants actuels ont trois défauts qui les empêchent de travailler dans une entreprise.
          </p>
          <div className="ozi-problems">
            {PROBLEMS.map(p => (
              <article key={p.n} className="ozi-problem">
                <span className="ozi-problem-n">{p.n}</span>
                <h3>{p.t}</h3>
                <p>{p.s}</p>
              </article>
            ))}
          </div>
        </section>

        {/* COMMENT ELLE EST FAITE */}
        <section id="comment" className="ozi-section ozi-wrap">
          <h2 className="ozi-h2">
            Une collègue, pas un chat.
            <span>Construite autour de quatre idées.</span>
          </h2>

          <div className="ozi-pillars">
            <article className="ozi-pillar">
              <div className="ozi-pillar-text">
                <h3>Elle connaît l’entreprise</h3>
                <p>
                  Une mémoire partagée par toute l’équipe : clients, prix, conditions, façon d’écrire, procédures. Et une mémoire propre à
                  chacun, privée, pour ses dossiers et ses habitudes.
                </p>
              </div>
              <div className="ozi-viz ozi-memory" aria-hidden>
                <div className="ozi-mem-col">
                  <p className="ozi-mem-h"><Building2 size={15} /> Mémoire de l’entreprise</p>
                  <ul>
                    <li><BookOpenText size={14} /> Grille tarifaire 2027</li>
                    <li><Users size={14} /> 214 clients, historique compris</li>
                    <li><MessagesSquare size={14} /> Ton : vouvoiement, direct</li>
                    <li><Check size={14} /> Acompte 30 % à la commande</li>
                  </ul>
                </div>
                <div className="ozi-mem-col ozi-mem-private">
                  <p className="ozi-mem-h"><Lock size={15} /> Votre mémoire</p>
                  <ul>
                    <li><UserRound size={14} /> Vos 12 dossiers en cours</li>
                    <li><CalendarClock size={14} /> Pas de rendez-vous le vendredi</li>
                  </ul>
                </div>
              </div>
            </article>

            <article className="ozi-pillar">
              <div className="ozi-pillar-text">
                <h3>Elle travaille sans qu’on lui demande</h3>
                <p>
                  Des routines tournent seules : à heure fixe (le récap du matin), sur un événement (un devis qui vieillit, une facture en
                  retard) ou sur une demande qui arrive. Le travail est prêt quand vous arrivez.
                </p>
              </div>
              <div className="ozi-viz ozi-routines" aria-hidden>
                {[
                  ['À heure fixe', 'Chaque matin, 7 h 30', 'Récap du jour'],
                  ['Sur un événement', 'Devis sans réponse, J+3', 'Relance prête'],
                  ['Sur une demande', 'Formulaire du site', 'Réponse + créneau'],
                ].map(([k, when, out]) => (
                  <div key={k} className="ozi-routine">
                    <span className="ozi-routine-k">{k}</span>
                    <span className="ozi-routine-w">{when}</span>
                    <ArrowRight size={14} />
                    <span className="ozi-routine-o">{out}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="ozi-pillar">
              <div className="ozi-pillar-text">
                <h3>Elle vient là où vous travaillez</h3>
                <p>
                  Pas un logiciel de plus à ouvrir : Ozia vous écrit dans votre messagerie, répond dans Teams ou Slack et agit dans vos
                  logiciels. Votre équipe garde ses outils et ses habitudes.
                </p>
              </div>
              <div className="ozi-viz ozi-channels" aria-hidden>
                {CHANNELS.map(({ icon: Icon, t, s }) => (
                  <div key={t} className="ozi-channel">
                    <Icon size={18} />
                    <span className="ozi-channel-t">{t}</span>
                    <span className="ozi-channel-s">{s}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="ozi-pillar">
              <div className="ozi-pillar-text">
                <h3>Le savoir-faire devient celui de l’équipe</h3>
                <p>
                  La relance qui marche, le devis bien construit, la réponse qui rassure : ce qu’une personne a mis au point devient une
                  façon de faire partagée, qui reste dans l’entreprise.
                </p>
              </div>
              <div className="ozi-viz ozi-share" aria-hidden>
                <div className="ozi-share-src">
                  <span className="ozi-avatar">M</span>
                  <div>
                    <p className="ozi-share-t">La relance de Marc</p>
                    <p className="ozi-share-s">Relance J+7, ton direct, une question ouverte</p>
                  </div>
                </div>
                <div className="ozi-share-arrow"><ArrowRight size={16} /> partagée avec l’équipe</div>
                <div className="ozi-share-team">
                  {['S', 'L', 'A', 'K', 'J'].map(l => <span key={l} className="ozi-avatar ozi-avatar-sm">{l}</span>)}
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* ARCHITECTURE */}
        <section id="architecture" className="ozi-section ozi-wrap">
          <h2 className="ozi-h2">
            Ce qu’il y a sous le capot.
            <span>Sept couches, un seul produit.</span>
          </h2>
          <div className="ozi-arch">
            <ol className="ozi-layers">
              {LAYERS.map(({ icon: Icon, t, s }, i) => (
                <li key={t}>
                  <span className="ozi-layer-n">{String(i + 1).padStart(2, '0')}</span>
                  <Icon size={18} aria-hidden />
                  <div>
                    <p className="ozi-layer-t">{t}</p>
                    <p className="ozi-layer-s">{s}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="ozi-stack" aria-hidden>
              {[...LAYERS].reverse().map(({ icon: Icon, t }, i) => (
                <div key={t} className="ozi-stack-l" style={{ ['--i' as string]: i }}>
                  <Icon size={15} /> {t}
                </div>
              ))}
              <p className="ozi-stack-cap"><Layers size={14} /> Ozia</p>
            </div>
          </div>
        </section>

        {/* MÉTIERS */}
        <section id="metiers" className="ozi-section ozi-wrap">
          <h2 className="ozi-h2">
            Quel que soit votre métier.
            <span>Elle apprend le vôtre.</span>
          </h2>
          <p className="ozi-sub">Pour les PME de services et de commerce, de 5 à 200 personnes. Choisissez le vôtre pour voir son récap du matin.</p>
          <div className="ozi-trades">
            {TRADES.map((t, i) => (
              <button key={t.id} type="button" className="ozi-trade" onClick={() => pickTrade(t.id)}>
                <span className="ozi-trade-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="ozi-trade-l">{t.label}</span>
                <span className="ozi-trade-p">{t.pain}</span>
                <span className="ozi-trade-o">{OPS_STORIES[t.id].outcome}</span>
                <span className="ozi-trade-cta">Voir son récap <ArrowRight size={14} aria-hidden /></span>
              </button>
            ))}
          </div>
        </section>

        {/* UNE JOURNÉE */}
        <section id="journee" className="ozi-section ozi-band">
          <div className="ozi-wrap">
            <h2 className="ozi-h2">
              Une journée avec Ozia.
              <span>Sans que personne ne lui écrive.</span>
            </h2>
            <ol className="ozi-day">
              {DAY.map(d => (
                <li key={d.at}>
                  <span className="ozi-day-at">{d.at}</span>
                  <div>
                    <p className="ozi-day-t">{d.t}</p>
                    <p className="ozi-day-s">{d.s}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* DÉMO PAR MÉTIER */}
        <section id="demo" className="ozi-section ozi-wrap">
          <h2 className="ozi-h2">
            Le récap du matin.
            <span>Choisissez votre métier.</span>
          </h2>
          <p className="ozi-sub">Un exemple de ce qu’Ozia vous présente en arrivant : ce qui est arrivé, ce qu’elle en a fait, ce qui attend votre accord.</p>
          <div className="ozi-tabs" role="tablist" aria-label="Métier de la démo">
            {[...DEMOS, ...TRADES.filter(t => !DEMOS.some(d => d.id === t.id)).map(t => ({ id: t.id, label: t.label }))].map(d => (
              <button key={d.id} role="tab" aria-selected={demo === d.id} onClick={() => setDemo(d.id)}>{d.label}</button>
            ))}
          </div>
          <div className="ozi-demo">
            <div className="ozi-demo-recap">
              <OziaRecap key={demo} story={OPS_STORIES[demo]} />
            </div>
            <div className="ozi-demo-side">
              <p className="ozi-demo-who">{OPS_STORIES[demo].who}</p>
              <p className="ozi-demo-scene">{OPS_STORIES[demo].scene}</p>
              <ul className="ozi-demo-feats">
                {OPS_STORIES[demo].features.map(f => (
                  <li key={f.title}><Check size={16} aria-hidden /><span><b>{f.title}.</b> {f.text}</span></li>
                ))}
              </ul>
              <p className="ozi-demo-tools">Branchée sur : {OPS_STORIES[demo].tools.join(', ')}.</p>
            </div>
          </div>
        </section>

        {/* CONTRÔLE */}
        <section className="ozi-section ozi-wrap">
          <h2 className="ozi-h2">
            Elle prépare.
            <span>Vous décidez.</span>
          </h2>
          <div className="ozi-control">
            {[
              { icon: ShieldCheck, t: 'Validation d’abord', s: 'Au départ, rien ne part sans votre accord. Vous relisez, corrigez, envoyez.' },
              { icon: CalendarClock, t: 'Autonomie, tâche par tâche', s: 'Quand une tâche est rodée, vous pouvez la lui confier entièrement. Les autres restent en validation.' },
              { icon: BookOpenText, t: 'Tout est tracé', s: 'Chaque action est inscrite dans un journal : ce qu’elle a fait, quand, et à partir de quoi.' },
              { icon: Lock, t: 'Accès sous contrôle', s: 'Vous choisissez les outils qu’elle voit et ceux qu’elle ne voit pas. Un accès se retire en un clic.' },
              { icon: UserRound, t: 'Droits par personne', s: 'Chacun ne voit que ce qu’il voit déjà dans vos outils. La mémoire privée reste privée.' },
              { icon: Building2, t: 'Vos données restent les vôtres', s: 'Elles ne servent pas à entraîner des modèles. Export et suppression à la demande, conformément au RGPD.' },
            ].map(({ icon: Icon, t, s }) => (
              <article key={t} className="ozi-ctl">
                <Icon size={20} aria-hidden />
                <h3>{t}</h3>
                <p>{s}</p>
              </article>
            ))}
          </div>
        </section>

        {/* PREMIÈRE TÂCHE */}
        <section className="ozi-section ozi-wrap">
          <h2 className="ozi-h2">
            Confiez-lui sa première tâche.
            <span>Elle demande avant d’agir.</span>
          </h2>
          <div className="ozi-chat" aria-label="Exemple de conversation avec Ozia dans Teams">
            <div className="ozi-chat-bar"><Users size={15} aria-hidden /> Teams · Ozia</div>
            <div className="ozi-msg ozi-msg-me">
              <span className="ozi-avatar ozi-avatar-sm">C</span>
              <p>Ozia, relance les factures en retard de plus de 15 jours, s’il te plaît.</p>
            </div>
            <div className="ozi-msg">
              <span className="ozi-avatar ozi-avatar-sm ozi-avatar-o">O</span>
              <div className="ozi-msg-card">
                <p>J’en trouve <b>6</b>, pour <b>14 380 €</b>. Le plus ancien : Atelier Morel, 41 jours. J’ai préparé une relance courtoise pour les 5 premières et un rappel plus ferme pour Morel, déjà relancé deux fois.</p>
                <div className="ozi-msg-draft">
                  <p className="ozi-msg-draft-h">Aperçu · Atelier Morel</p>
                  <p>Bonjour Madame Morel, sauf erreur de notre part, la facture F-2027-118 du 3 février reste à régler…</p>
                </div>
                {sent ? (
                  <p className="ozi-msg-done"><Check size={15} aria-hidden /> 6 relances envoyées. Je vous préviens dès qu’un paiement arrive.</p>
                ) : (
                  <div className="ozi-msg-actions">
                    <button type="button" onClick={() => setSent(true)}><Send size={14} aria-hidden /> Envoyer les 6</button>
                    <button type="button" className="ozi-msg-sec"><PencilLine size={14} aria-hidden /> Modifier</button>
                  </div>
                )}
              </div>
            </div>
            <p className="ozi-chat-note">Exemple. Rien ne part tant que vous n’avez pas cliqué.</p>
          </div>
        </section>

        {/* LISTE D'ATTENTE */}
        <section id="liste" className="ozi-section ozi-wrap">
          <div className="ozi-join">
            <div className="ozi-join-text">
              <h2 className="ozi-h2 ozi-h2-left">
                Réservez votre place.
                <span>On l’installe avec vous.</span>
              </h2>
              <p>
                Chaque ouverture se fait avec un petit groupe d’entreprises : nous branchons Ozia sur vos outils, nous lui donnons sa
                mémoire de départ et nous réglons ses premières routines avec vous.
              </p>
              <ul className="ozi-join-list">
                <li><Check size={16} aria-hidden /> Accès dans l’ordre des inscriptions</li>
                <li><Check size={16} aria-hidden /> Tarif de lancement pour les premiers inscrits</li>
                <li><Check size={16} aria-hidden /> Installation et réglages faits avec vous</li>
              </ul>
              <div className="ozi-sign">
                <span className="ozi-sign-mono" aria-hidden>WF</span>
                <div>
                  <p className="ozi-sign-name">Wilfried Fotie</p>
                  <p className="ozi-sign-role">Fondateur &amp; CTO, Ozirus Agency · je lis chaque inscription</p>
                </div>
              </div>
            </div>
            <div className="ozi-join-form">
              <WaitlistForm variant="full" />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="ozi-section ozi-wrap ozi-faq-wrap">
          <h2 className="ozi-h2">Vos questions.</h2>
          <div className="ozi-faq">
            {FAQ.map(f => (
              <details key={f.q}>
                <summary>{f.q}<ChevronDown size={18} aria-hidden /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="ozi-foot">
        <a href={mainSite('/')}>Ozirus Agency</a>
        <a href="mailto:wilfried@ozirus.agency">wilfried@ozirus.agency</a>
        <CookieSettingsLink />
      </footer>
    </div>
  );
}
