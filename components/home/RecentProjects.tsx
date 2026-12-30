import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Pause, Play, WifiOff } from 'lucide-react';
import { track } from '@vercel/analytics';
import type { Region } from '@/lib/currency';
import yaka from './chantiers/yaka.jpg';
import savings from './chantiers/savings.png';
import haziAgent from './chantiers/hazi-agent.webp';
import haziAgentWorld from './chantiers/hazi-agent-world.webp';
import patrimoine from './chantiers/hazi-patrimoine.webp';
import oziaAfrica from './chantiers/ozia-africa.webp';
import oziaWorld from './chantiers/ozia-world.webp';
import osAfrica from './chantiers/os-africa.webp';
import osWorld from './chantiers/os-world.webp';
import ProjectMotion from './ProjectMotion';
import styles from './RecentProjects.module.css';

/**
 * Quatre chantiers, chacun raconté par une scène animée : une situation, l'outil agit, le résultat.
 * Animations 100 % CSS (délai par élément via `at`), relancées quand le chantier devient actif et
 * jouées seulement si la section est à l'écran. Sans animation, l'état affiché est l'état final.
 * Hazinance, Ozia et Ozirus OS montrent leur vrai écran (boutique de démonstration) et mènent à leur site (`href`).
 * Montants et noms des scènes = démonstration. Chaque région a sa version (ni WhatsApp ni FCFA hors Afrique).
 */
type Project = {
  name: string;
  surface: string;
  accent: string;
  meta: Record<Region, string>;
  title: Record<Region, string>;
  body: Record<Region, string>;
  forYou: string;
  /** Site du produit, s'il est public. */
  href?: string;
  Scene: (props: { region: Region }) => ReactNode;
};

/** Moment d'entrée d'un élément dans la scène, en secondes. */
const at = (s: number) => ({ '--at': `${s}s` }) as CSSProperties;

/** Valeur qui change pendant la scène (stock, pourcentage) : seule la valeur finale est lue. */
function Swap({ from, to, when }: { from: string; to: string; when: number }) {
  return (
    <span className={styles.swap} style={at(when)}>
      <span aria-hidden>{from}</span>
      <span>{to}</span>
    </span>
  );
}

function YakaScene({ region }: { region: Region }) {
  const africa = region === 'africa';
  const dish = africa ? 'Poulet braisé' : 'Poulet rôti';
  return (
    <div className={styles.photoScene}>
      <Image src={yaka} alt="Isma et Manu, les mascottes de YAKA, en cuisine" placeholder="blur" fill
        sizes="(max-width: 760px) 100vw, 600px" className={styles.photo} />
      <div className={styles.chat}>
        <p className={styles.me} style={at(0.4)}>Bonsoir, vous avez quoi ce soir ?</p>
        <p className={styles.them} style={at(1.3)}>{africa ? 'Poulet braisé, poisson grillé, alloco' : 'Poulet rôti, poisson grillé, gratin'}. Je vous mets quoi ?</p>
        <p className={styles.me} style={at(2.3)}>{africa ? '2 poulets braisés' : '2 poulets rôtis'}, s’il vous plaît</p>
        <p className={styles.them} style={at(3.2)}><Check size={14} aria-hidden /> Payé, {africa ? '6 500 FCFA' : '24 €'}. On prépare.</p>
      </div>
      <div className={styles.ticket} style={at(4.2)}>
        <span>En cuisine</span>
        <strong>2 × {dish}</strong>
      </div>
    </div>
  );
}

function HazinanceScene({ region }: { region: Region }) {
  const africa = region === 'africa';
  return (
    <div className={styles.haziScene}>
      <div className={styles.phones}>
        {africa ? (
          <>
            <Image src={patrimoine} alt="Hazinance, écran Patrimoine" placeholder="blur" sizes="200px" className={styles.phone} />
            <Image src={haziAgent} alt="Hazinance, l’agent Hazi" placeholder="blur" sizes="200px" className={styles.phone} />
            <Image src={savings} alt="Hazinance, écran Épargne" placeholder="blur" sizes="200px" className={styles.phone} />
          </>
        ) : (
          /* captures en FCFA : ailleurs, seul le haut de l'écran de l'agent (sans montant) est montré */
          <Image src={haziAgentWorld} alt="Hazinance, l’agent Hazi" placeholder="blur" sizes="270px" className={`${styles.phone} ${styles.cropped}`} />
        )}
      </div>
      <div className={styles.dark}>
        <p className={styles.notice} style={at(0.8)}>
          Vous avez dépensé moins que d’habitude ce mois-ci. Je mets {africa ? '50 000 FCFA' : '500 €'} de côté ?
        </p>
        <div className={styles.answer} style={at(1.8)}>
          <span className={styles.press} style={at(2.7)}>Oui, valider</span>
          <span className={styles.done} style={at(3.2)}><Check size={15} aria-hidden /> C’est fait</span>
        </div>
      </div>
    </div>
  );
}

const OZIA_SCREEN = { africa: oziaAfrica, world: oziaWorld };
const OS_SCREEN = { africa: osAfrica, world: osWorld };

const QUOTE: Record<Region, { lines: [string, string][]; total: string }> = {
  africa: { lines: [['Dépose', '300 000'], ['Carrelage', '720 000'], ['Plomberie', '480 000']], total: '1 500 000 FCFA' },
  world: { lines: [['Dépose', '480 €'], ['Carrelage', '1 140 €'], ['Plomberie', '1 380 €']], total: '3 000 €' },
};

function OziaScene({ region }: { region: Region }) {
  const quote = QUOTE[region];
  return (
    <div className={styles.moneyScene}>
      <Image src={OZIA_SCREEN[region]} alt="Ozia sur téléphone : le point du jour et les actions préparées" placeholder="blur"
        sizes="220px" className={styles.phone} />
      <div className={`${styles.sheet} ${styles.beside}`}>
        <div className={styles.request} style={at(0.3)}>
          <time>20:45</time>
          <p><strong>Rénovation salle de bains</strong>Demande reçue, 4 photos</p>
        </div>
        <div className={styles.quote}>
          <div className={styles.quoteHead} style={at(1.3)}><strong>Devis</strong><span>préparé par Ozia</span></div>
          {quote.lines.map(([label, price], i) => (
            <div key={label} className={styles.line} style={at(1.9 + i * 0.5)}><span>{label}</span><span>{price}</span></div>
          ))}
          <div className={styles.total} style={at(3.6)}><span>Total</span><strong>{quote.total}</strong></div>
        </div>
        <div className={styles.request} style={at(4.4)}>
          <time>07:30</time>
          <p><strong>À vous de valider</strong>Rien n’est parti sans vous</p>
        </div>
      </div>
    </div>
  );
}

const STOCK_ITEM: Record<Region, string> = { africa: 'Café moulu 250 g', world: 'Café en grains 1 kg' };

function OsScene({ region }: { region: Region }) {
  return (
    <div className={styles.osScene}>
      <Image src={OS_SCREEN[region]} alt="La caisse d’Ozirus OS, boutique de démonstration" placeholder="blur"
        sizes="(max-width: 760px) 92vw, 620px" className={styles.screen} />
      <p className={styles.offline} style={at(0.5)}><WifiOff size={16} aria-hidden /> Internet coupé, la caisse continue</p>
      <div className={styles.osNote}>
        <div className={styles.stock} style={at(1.8)}>
          <span>En stock<strong>{STOCK_ITEM[region]}</strong></span>
          <strong className={styles.big}><Swap from="7" to="4" when={2.7} /></strong>
        </div>
        <p className={styles.alert} style={at(3.6)}>Bientôt la rupture. La commande est prête.</p>
      </div>
    </div>
  );
}

const PROJECTS: Project[] = [
  {
    name: 'Hazinance', surface: '#D4EEE1', accent: '#24634A', Scene: HazinanceScene,
    meta: { africa: 'Finances personnelles. En développement.', world: 'Finances personnelles. En développement.' },
    title: { africa: 'L’application propose, vous dites oui.', world: 'L’application propose, vous dites oui.' },
    body: {
      africa: 'L’agent Hazi suit les comptes et les objectifs, repère le bon moment et prépare l’action. Un geste suffit pour valider.',
      world: 'L’agent Hazi suit les comptes et les objectifs, repère le bon moment et prépare l’action. Un geste suffit pour valider.',
    },
    href: 'https://hazinance.com',
    forYou: 'un produit qui aide vos utilisateurs à agir, au lieu d’un tableau de plus.',
  },
  {
    name: 'YAKA', surface: '#F8E6CD', accent: '#28523C', Scene: YakaScene,
    meta: { africa: 'Livraison de repas, Libreville. Pilote en cours.', world: 'Livraison de repas. Pilote en cours.' },
    title: { africa: 'Vos clients commandent sans quitter WhatsApp.', world: 'Commander devient aussi simple qu’un message.' },
    body: {
      africa: 'Le menu, le panier et le paiement tiennent dans la conversation. Le restaurant reçoit une commande claire, prête à cuisiner.',
      world: 'Le menu, le panier et le paiement tiennent dans une conversation. Le restaurant reçoit une commande claire, prête à cuisiner.',
    },
    href: 'https://yaka.ga',
    forYou: 'vendre là où vos clients parlent déjà, sans application à télécharger.',
  },
  {
    name: 'Ozia', surface: '#E7E2FF', accent: '#5037BD', Scene: OziaScene,
    meta: { africa: 'IA d’entreprise. Démonstration.', world: 'IA d’entreprise. Démonstration.' },
    title: { africa: 'La demande arrive le soir. Le devis est prêt au matin.', world: 'La demande arrive le soir. Le devis est prêt au matin.' },
    body: {
      africa: 'Ozia retrouve le dossier du client, applique vos tarifs et prépare le devis. Vous relisez, puis vous envoyez.',
      world: 'Ozia retrouve le dossier du client, applique vos tarifs et prépare le devis. Vous relisez, puis vous envoyez.',
    },
    href: 'https://ozia.me',
    forYou: 'répondre avant vos concurrents, sans y passer vos soirées.',
  },
  {
    name: 'Ozirus OS', surface: '#ECECF1', accent: '#5B49D6', Scene: OsScene,
    meta: { africa: 'Gestion de commerce. Notre produit.', world: 'Gestion de commerce. Notre produit.' },
    title: { africa: 'Internet coupe. Vous continuez à vendre.', world: 'Internet coupe. Vous continuez à vendre.' },
    body: {
      africa: 'Chaque vente met le stock à jour, même hors ligne. L’IA tourne sur l’ordinateur du commerce et vous prévient avant la rupture.',
      world: 'Chaque vente met le stock à jour, même hors ligne. L’IA tourne sur l’ordinateur du commerce et vous prévient avant la rupture.',
    },
    href: 'https://ozia.me',
    forYou: 'savoir ce qui sort, ce qui reste et quoi commander.',
  },
];

export default function RecentProjects({ region, onContact }: { region: Region; onContact: (name: string) => void }) {
  const root = useRef<HTMLDivElement>(null);
  // `leaving` : carte qui part sur la gauche (suivant) ; `back` : la carte affichée revient de la gauche (précédent)
  const [{ current, leaving, back }, setPile] = useState({ current: 0, leaving: -1, back: false });
  const [auto, setAuto] = useState(true);
  const [live, setLive] = useState(false);
  const [motion, setMotion] = useState(false); // explication animée ouverte sur la carte affichée
  const opener = useRef<HTMLButtonElement | null>(null);

  const show = (index: number) => { setMotion(false); setPile(p => (index === p.current ? p : { current: index, leaving: p.current, back: false })); };
  const next = () => { setMotion(false); setPile(p => ({ current: (p.current + 1) % PROJECTS.length, leaving: p.current, back: false })); };
  const previous = () => { setMotion(false); setPile(p => ({ current: (p.current - 1 + PROJECTS.length) % PROJECTS.length, leaving: -1, back: true })); };
  const closeMotion = useCallback(() => { setMotion(false); requestAnimationFrame(() => opener.current?.focus({ preventScroll: true })); }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting), { threshold: 0.35 });
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const active = PROJECTS[current];

  return (
    <div ref={root} className={`ozh-container ${styles.root}`} role="region" aria-labelledby="projects-title"
      data-live={live ? '' : undefined} data-auto={auto ? '' : undefined}>
      <header className={styles.header}>
        <h2 id="projects-title" className="ozh-h2">Nos <span>4 derniers</span> chantiers</h2>
        <div className={styles.controls}>
          <button type="button" className={styles.toggle} onClick={() => { setMotion(false); setAuto(a => !a); }}
            aria-label={auto ? 'Arrêter le défilement' : 'Reprendre le défilement'}>
            {auto ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}
          </button>
          <button type="button" aria-label="Chantier précédent" onClick={() => { setAuto(false); previous(); }}><ArrowLeft size={18} aria-hidden /></button>
          <button type="button" aria-label="Chantier suivant" onClick={() => { setAuto(false); next(); }}><ArrowRight size={18} aria-hidden /></button>
        </div>
      </header>

      <div className={styles.tabs} role="group" aria-label="Choisir un chantier">
        {PROJECTS.map((p, i) => (
          <button type="button" key={p.name} aria-pressed={current === i} onClick={() => { setAuto(false); show(i); }}>
            {p.name}
            {/* la barre pilote le défilement : arrivée au bout, on passe au chantier suivant */}
            <span className={styles.track} aria-hidden>
              <span style={{ background: p.accent }} onAnimationEnd={next} />
            </span>
          </button>
        ))}
      </div>

      <div className={styles.stage} data-motion={motion ? '' : undefined}>
        {PROJECTS.map(({ name, surface, meta, title, body, forYou, href, Scene }, i) => (
          <article key={name} className={styles.card} data-on={current === i ? '' : undefined}
            data-out={leaving === i ? '' : undefined} data-back={back && current === i ? '' : undefined}
            inert={current !== i || motion} style={{ background: surface, '--depth': (i - current + PROJECTS.length) % PROJECTS.length } as CSSProperties}>
            <div className={styles.copy}>
              <h3>{title[region]}</h3>
              <p>{body[region]}</p>
              <p><strong>Pour vous :</strong> {forYou}</p>
              <div className={styles.actions}>
                <button type="button" onClick={() => onContact(name)}>Je veux le même outil</button>
                {href && (
                  <a href={href} target="_blank" rel="noopener" onClick={() => track('home_product', { project: name })}>
                    Voir {href.replace('https://', '')} <ArrowUpRight size={16} aria-hidden />
                  </a>
                )}
              </div>
              <small>{meta[region]}</small>
            </div>
            <div className={styles.visual}>
              <Scene region={region} />
              <button type="button" className={styles.watch} onClick={e => { opener.current = e.currentTarget; setAuto(false); setMotion(true); track('home_motion', { project: name }); }}>
                <span aria-hidden><Play size={13} fill="currentColor" /></span> Comprendre en 15 s
              </button>
            </div>
          </article>
        ))}
        {motion && (
          <ProjectMotion key={active.name} name={active.name} surface={active.surface} accent={active.accent} region={region}
            onClose={closeMotion} onContact={() => onContact(active.name)} />
        )}
      </div>
    </div>
  );
}
