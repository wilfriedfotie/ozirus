'use client';

/**
 * Positionnement d'Ozirus (page « Votre IA » de la home) : le modèle se loue, l'architecture cognitive
 * (mémoire, règles, méthodes, accès, tests, historique) reste chez le client.
 * Démo pilotée par le visiteur : il choisit où vit cette architecture, puis change de fournisseur, et voit
 * ce qui reste. Aucun chiffre : c'est un schéma, pas une mesure.
 */
import Link from 'next/link';
import { useState } from 'react';
import type { Region } from '@/lib/currency';
import { ArrowRight } from 'lucide-react';
import s from './OwnYourAI.module.css';

const PARTS = [
  { t: 'Mémoire', b: 'clients, documents, décisions' },
  { t: 'Règles', b: 'ce que l’IA a le droit de faire' },
  { t: 'Méthodes', b: 'votre façon de travailler' },
  { t: 'Accès', b: 'vos outils et vos comptes' },
  { t: 'Tests', b: 'vos cas réels, pour vérifier' },
  { t: 'Historique', b: 'chaque action, relisible' },
];
const MODELS = ['Claude', 'GPT', 'Gemini', 'Mistral', 'Modèle local'];
const LOCAL = MODELS.length - 1;

const SWAP = { t: 'Le modèle se remplace', b: 'On teste le nouveau sur vos cas réels, puis on bascule.' };
const PROMISES: Record<Region, { t: string; b: string }[]> = {
  world: [
    { t: 'Votre mémoire est chez vous', b: 'Dans une base à votre nom, que vous pouvez exporter.' },
    { t: 'Vos règles sont lisibles', b: 'Consignes et méthodes sont écrites dans des fichiers qui vous appartiennent.' },
    SWAP,
  ],
  africa: [
    { t: 'Vos données deviennent utilisables', b: 'Cahiers, Excel, conversations : tout est rangé dans une base à votre nom.' },
    { t: 'Votre IA peut tourner sur place', b: 'Avec un modèle local sur votre PC, elle répond même quand internet tombe.' },
    { t: 'Un cerveau, tous vos canaux', b: 'Logiciel dédié, Telegram, WhatsApp, e-mail : vous changez d’outil, il garde tout.' },
  ],
};
/** Rapport 2026 de l'Africa Data Centres Association, repris par ITWeb. */
const SOURCE = 'https://www.itweb.co.za/article/africas-data-centre-capacity-on-back-foot-despite-investment-push/dgp45MaBbknqX9l8';

export default function OwnYourAI({ region, onContact }: { region: Region; onContact: () => void }) {
  const [mine, setMine] = useState(true);
  const [model, setModel] = useState(0);
  // Fournisseur chez qui l'architecture a été construite (utile seulement si elle vit chez lui).
  const [home, setHome] = useState(0);
  const lost = !mine && model !== home;

  const place = (own: boolean) => {
    // un modèle local n'a pas de fournisseur : la démo « chez le fournisseur » repart du premier
    const from = !own && model === LOCAL ? 0 : model;
    setMine(own); setModel(from); setHome(from);
  };

  return (
    <div className={`ozh-container ozh-split ${s.wrap}`}>
      <div>
        <h2 className="ozh-h2" style={{ color: '#fff', fontSize: 'clamp(2rem, 4vw, 2.9rem)' }}>
          Louez le modèle.
          <br />
          <span style={{ color: '#A99DFF' }}>Gardez le cerveau.</span>
        </h2>
        {region === 'africa' ? (
          <p className={`ozh-lead ${s.lead}`}>
            L’Afrique, c’est 20 % de la population mondiale et{' '}
            <a href={SOURCE} target="_blank" rel="noopener noreferrer">0,6 % de la capacité des centres de données</a>.
            Vos données partent ailleurs, puis on vous loue les réponses. C’est comme laisser votre cahier de clients chez un
            fournisseur : le jour où vous partez, il le garde. Avec nous, le cahier reste à vous.
          </p>
        ) : (
          <p className={`ozh-lead ${s.lead}`}>
            Si votre fournisseur d’IA détient la mémoire, les règles et les méthodes de votre entreprise, vous ne pouvez plus
            partir. Il fixe le prix, il fixe les limites, et vous obéissez. Cette architecture cognitive doit rester à vous.
          </p>
        )}
        <ul className={s.promises}>
          {PROMISES[region].map(p => <li key={p.t}><strong>{p.t}</strong><span>{p.b}</span></li>)}
        </ul>
        <div className={s.actions}>
          <button type="button" className="ozh-pill-btn ozh-pill-dark" onClick={onContact}>
            Vérifier ma dépendance <ArrowRight size={15} />
          </button>
          <Link href="/architecture-cognitive">Comprendre en 3 minutes</Link>
        </div>
      </div>

      <div className={s.demo}>
        <div className={s.switch} role="group" aria-label="Où vit le cerveau de votre entreprise ?">
          <button type="button" aria-pressed={mine} onClick={() => place(true)}>Cerveau chez vous</button>
          <button type="button" aria-pressed={!mine} onClick={() => place(false)}>Cerveau chez le fournisseur</button>
        </div>

        <div className={s.brain} data-lost={lost || undefined} data-mine={mine || undefined}>
          <p className={s.owner}>{mine ? 'Votre entreprise' : `Chez ${MODELS[home]}`}</p>
          <ul className={s.parts}>
            {PARTS.map(p => (
              <li key={p.t}><strong>{p.t}</strong><span>{lost ? 'à reconstruire' : p.b}</span></li>
            ))}
          </ul>
        </div>

        <div className={s.models}>
          <p>Changez de modèle :</p>
          <div role="group" aria-label="Modèle d’IA utilisé">
            {MODELS.map((m, i) => (
              <button type="button" key={m} aria-pressed={i === model} onClick={() => setModel(i)}>{m}</button>
            ))}
          </div>
        </div>

        <p className={s.verdict} data-lost={lost || undefined} aria-live="polite">
          {mine
            ? <><strong>{model === LOCAL ? 'Un modèle local' : MODELS[model]} travaille pour vous.</strong> Demain un autre prend sa place, votre cerveau ne bouge pas.</>
            : lost
              ? <><strong>Vous repartez de zéro.</strong> Tout ce que l’IA savait de vous est resté chez {MODELS[home]}.</>
              : <><strong>Tout va bien, tant que vous restez.</strong> Essayez de changer de modèle.</>}
        </p>
      </div>
    </div>
  );
}
