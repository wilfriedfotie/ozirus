'use client';

/**
 * Page « Vos gains » de la home, Afrique uniquement : marché encore peu informé sur l'IA, donc on part de
 * ce que le dirigeant vit (messages sans réponse, crédits clients, stock qui disparaît) et de SES chiffres.
 * Aucun gain promis : les montants de départ sont un exemple, et la part récupérée est choisie par le visiteur.
 */
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import s from './AfricaGains.module.css';

const fcfa = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} FCFA`;
const WEEKS = 4;

const HERE = [
  { t: 'Internet coupe ?', b: 'Vos ventes et votre stock restent enregistrés sur votre PC.' },
  { t: 'Vos clients paient au téléphone ?', b: 'Orange Money, MTN MoMo, Wave : chaque paiement est relié à sa commande.' },
  { t: 'Pas à l’aise avec l’informatique ?', b: 'Vous écrivez ou parlez à l’IA comme à un employé. On forme votre équipe.' },
];
const SHARES = [
  { v: 0.25, l: 'Un quart' },
  { v: 0.5, l: 'La moitié' },
];

function Row({ id, label, ai, value, max, step, show, onChange }: {
  id: string; label: string; ai?: string; value: number; max: number; step: number; show: string; onChange: (n: number) => void;
}) {
  return (
    <div className={s.row}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{show}</output>
      <input id={id} type="range" min={0} max={max} step={step} value={value} aria-valuetext={show} onChange={e => onChange(Number(e.target.value))} />
      {ai && <p>{ai}</p>}
    </div>
  );
}

export default function AfricaGains({ onContact }: { onContact: (message: string) => void }) {
  const [missed, setMissed] = useState(5);
  const [basket, setBasket] = useState(5000);
  const [credit, setCredit] = useState(50000);
  const [stock, setStock] = useState(30000);
  const [share, setShare] = useState(SHARES[0].v);

  const lost = missed * basket * WEEKS + credit + stock;
  const back = lost * share;

  return (
    <div className={`ozh-container ozh-split ${s.wrap}`}>
      <div>
        <h2 className="ozh-h2" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
          L’argent que vous perdez <span style={{ color: '#7967FF' }}>sans le voir</span>
        </h2>
        <p className="ozh-lead" style={{ maxWidth: 440 }}>
          L’IA, c’est un assistant qui lit, répond et compte, jour et nuit. Il ne remplace pas votre équipe : il rattrape ce
          qui lui échappe.
        </p>
        <ul className={s.here}>
          {HERE.map(h => <li key={h.t}><strong>{h.t}</strong><span>{h.b}</span></li>)}
        </ul>
      </div>

      <div className={s.card}>
        <p className={s.hint}>Mettez vos chiffres. Ceux-ci sont un exemple.</p>
        <Row id="g-missed" label="Ventes ratées par semaine, faute de réponse" value={missed} max={50} step={1} show={String(missed)} onChange={setMissed} />
        <Row id="g-basket" label="Montant moyen d’une vente" value={basket} max={100000} step={1000} show={fcfa(basket)} onChange={setBasket}
          ai="L’IA répond tout de suite, même la nuit et le dimanche." />
        <Row id="g-credit" label="Crédits clients non payés, par mois" value={credit} max={1000000} step={10000} show={fcfa(credit)} onChange={setCredit}
          ai="L’IA relance chaque client, poliment et à la bonne date." />
        <Row id="g-stock" label="Stock perdu, périmé ou disparu, par mois" value={stock} max={500000} step={5000} show={fcfa(stock)} onChange={setStock}
          ai="L’IA compare ventes et stock, et vous prévient en cas d’écart." />

        <div className={s.result}>
          <p className={s.lost}>Vous perdez <strong>{fcfa(lost)}</strong> par mois.</p>
          <div className={s.share} role="group" aria-label="Part récupérée grâce à l’IA">
            <span>Si l’IA en récupère</span>
            {SHARES.map(o => (
              <button type="button" key={o.v} aria-pressed={share === o.v} onClick={() => setShare(o.v)}>{o.l}</button>
            ))}
          </div>
          <p className={s.back} aria-live="polite"><strong>+{fcfa(back)}</strong> par mois, soit {fcfa(back * 12)} par an</p>
          <button
            type="button"
            className={s.cta}
            onClick={() => onContact(`Bonjour Ozirus, j’estime perdre environ ${fcfa(lost)} par mois (ventes ratées, crédits clients, stock). J’aimerais savoir ce que l’IA peut récupérer dans mon entreprise.`)}
          >
            Vérifier avec un expert, gratuitement <ArrowRight size={15} />
          </button>
        </div>
        <p className={s.note}>Calcul fait avec vos chiffres. Ce n’est pas une promesse : le diagnostic dit ce qui est vraiment récupérable.</p>
      </div>
    </div>
  );
}
