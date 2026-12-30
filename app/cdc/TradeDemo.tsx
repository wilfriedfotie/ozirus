'use client';

// Mini-démo animée de la page « Par métier » : ce que le métier choisi gagne, montré plutôt que dit
// (commande WhatsApp, avant / après, Reel qui décolle, créneaux qui se remplissent…).
// Remontée par `key` à chaque changement de métier : les animations CSS repartent de zéro.

import { Check, Eye, Heart, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import styles from './cdc.module.css';

export type Demo =
  | { kind: 'chat'; contact: string; msgs: { me?: boolean; text: string }[]; done: string }
  | { kind: 'reveal'; caption: string }
  | { kind: 'reel'; caption: string; views: number; likes: number }
  | { kind: 'slots'; title: string; slots: string[]; done: string }
  | { kind: 'catalog'; items: { name: string; price: string }[]; done: string }
  | { kind: 'growth'; label: string; to: number; suffix?: string; bars: number[] };

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')} k` : String(Math.round(n)));

/** Compteur qui monte de 0 à `to` (ease-out), seulement quand `run` est vrai. */
function useCount(to: number, run: boolean, ms = 1800, delay = 400) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const t0 = performance.now() + delay;
    const step = (t: number) => {
      const p = reduced ? 1 : Math.min(1, Math.max(0, (t - t0) / ms));
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, run, ms, delay]);
  return v;
}

export function TradeDemo({ demo, photo, run }: { demo: Demo; photo: string; run: boolean }) {
  const views = useCount(demo.kind === 'reel' ? demo.views : demo.kind === 'growth' ? demo.to : 0, run);
  const likes = useCount(demo.kind === 'reel' ? demo.likes : 0, run, 2000, 700);

  switch (demo.kind) {
    case 'chat':
      return (
        <div className={`${styles.demo} ${styles.demoCard}`} data-kind="chat">
          <div className={styles.demoHead}>
            <span className={styles.demoAvatar}><MessageCircle size={14} /></span>
            <span><strong>{demo.contact}</strong><small>WhatsApp Business</small></span>
          </div>
          <div className={styles.chat}>
            {demo.msgs.map((m, k) => (
              <p key={k} className={styles.bubble} data-me={m.me ? '' : undefined} style={{ ['--k' as string]: k }}>{m.text}</p>
            ))}
          </div>
          <p className={styles.demoDone} style={{ ['--k' as string]: demo.msgs.length }}><Check size={14} /> {demo.done}</p>
        </div>
      );

    case 'reveal':
      return (
        <div className={styles.reveal} aria-hidden>
          <img src={photo} alt="" className={styles.revealBefore} />
          <span className={styles.revealLine} />
          <span className={styles.revealTag} data-side="before">Avant</span>
          <span className={styles.revealTag} data-side="after">Après</span>
          <p className={`${styles.demoCard} ${styles.revealCaption}`}>{demo.caption}</p>
        </div>
      );

    case 'reel':
      return (
        <div className={`${styles.demo} ${styles.reel}`} data-kind="reel">
          <div className={styles.reelBars}><i /><i /><i /></div>
          <p className={styles.reelCaption}>{demo.caption}</p>
          <div className={styles.reelStats}>
            <span><Eye size={14} /> {fmt(views)}</span>
            <span><Heart size={14} /> {fmt(likes)}</span>
          </div>
          <span className={styles.hearts} aria-hidden>{[0, 1, 2, 3, 4].map(i => <Heart key={i} size={16} style={{ ['--h' as string]: i }} />)}</span>
        </div>
      );

    case 'slots':
      return (
        <div className={`${styles.demo} ${styles.demoCard}`} data-kind="slots">
          <p className={styles.demoTitle}>{demo.title}</p>
          <div className={styles.slots}>
            {demo.slots.map((s, k) => <span key={s} style={{ ['--k' as string]: k }}>{s}</span>)}
          </div>
          <p className={styles.demoDone} style={{ ['--k' as string]: demo.slots.length * 0.45 }}><Check size={14} /> {demo.done}</p>
        </div>
      );

    case 'catalog':
      return (
        <div className={`${styles.demo} ${styles.demoCard}`} data-kind="catalog">
          <p className={styles.demoTitle}>Catalogue WhatsApp</p>
          <ul className={styles.catalog}>
            {demo.items.map((it, k) => (
              <li key={it.name} style={{ ['--k' as string]: k }}><span>{it.name}</span><strong>{it.price}</strong></li>
            ))}
          </ul>
          <p className={styles.demoDone} style={{ ['--k' as string]: demo.items.length }}><Check size={14} /> {demo.done}</p>
        </div>
      );

    case 'growth':
      return (
        <div className={`${styles.demo} ${styles.demoCard}`} data-kind="growth">
          <p className={styles.demoTitle}>{demo.label}</p>
          <p className={styles.growthValue}>+{String(Math.round(views)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}{demo.suffix}</p>
          <div className={styles.bars}>
            {demo.bars.map((h, k) => <i key={k} style={{ ['--h' as string]: `${h}%`, ['--k' as string]: k }} />)}
          </div>
        </div>
      );
  }
}
