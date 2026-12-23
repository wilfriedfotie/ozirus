'use client';

// Fil d'activité du hero : ce qu'Ozia fait en ce moment dans des entreprises types (récits OPS_STORIES des
// pages secteur, noms fictifs). Une ligne arrive en haut toutes les 1,6 s ; mouvement réduit = liste figée.
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Clock3 } from 'lucide-react';
import { OPS_STORIES } from '@/lib/sectors/ozia';

const ORDER = ['btp', 'immobilier', 'commerce', 'sante', 'finance', 'evenementiel', 'restaurant', 'ecommerce', 'garage', 'hotellerie'];
const VISIBLE = 5;

export default function ActivityFeed() {
  const reduced = useReducedMotion();
  const items = useMemo(() => {
    // une ligne par secteur à tour de rôle, pour varier les métiers
    const lists = ORDER.map(id => OPS_STORIES[id]).filter(Boolean).map(s => s.events.map(e => ({ biz: s.business, ...e })));
    const out: { biz: string; title: string; did: string; validate?: string }[] = [];
    // décalage par secteur : les lignes « à valider » (dernières de chaque récit) ne tombent pas ensemble
    for (let i = 0; i < 5; i++) lists.forEach((l, k) => { const e = l[(i + k) % l.length]; if (e) out.push(e); });
    return out;
  }, []);
  const [head, setHead] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setHead(h => (h + 1) % items.length), 1600);
    return () => window.clearInterval(id);
  }, [reduced, items.length]);

  const shown = Array.from({ length: VISIBLE }, (_, k) => {
    const i = (head - k + items.length) % items.length;
    return { key: i, ...items[i] };
  });

  return (
    <div className="ozi-feed" aria-label="Exemples de ce qu’Ozia fait dans des entreprises types">
      <div className="ozi-feed-bar">
        <span className="ozi-feed-dot" aria-hidden />
        <span>En ce moment, chez des PME comme la vôtre</span>
        <span className="ozi-feed-tag">exemples</span>
      </div>
      <ul>
        <AnimatePresence initial={false}>
          {shown.map(item => (
            <motion.li
              key={item.key}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <span className={`ozi-feed-ic${item.validate ? ' ozi-feed-wait' : ''}`} aria-hidden>
                {item.validate ? <Clock3 size={14} /> : <Check size={14} />}
              </span>
              <span className="ozi-feed-txt">
                <b>{item.validate ? item.validate : item.did}</b>
                <span>{item.title} · {item.biz}</span>
              </span>
              <span className="ozi-feed-state">{item.validate ? 'à valider' : 'fait'}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
