'use client';

/**
 * Visuel « Automatisation » de la section Projet IA (ProductOrbit) : une fenêtre d'outil de
 * workflow où une commande WhatsApp traverse les étapes toute seule. `progress` (0 → 1) allume
 * les étapes et les liens l'un après l'autre, puis le journal ajoute l'exécution terminée.
 * Dessiné en pixels « design » (AUTOMATION_W × AUTOMATION_H), mis à l'échelle par le parent.
 */
import type { CSSProperties } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { Check, FileText, MessageCircle, Package, Send, Sparkles, Zap } from 'lucide-react';
import { useStepped } from '@/app/mvp/scroll';
import { useCurrency } from '@/lib/currency';

export const AUTOMATION_W = 1000;
export const AUTOMATION_H = 700;

const ACCENT = '#7967FF';
const INK = '#0F172A';
const MUTED = '#64748B';
const LINE = '#E2E8F0';

// Étapes du workflow : position du nœud sur le canevas (px design) et moment où il s'allume.
const NODES = [
  { icon: MessageCircle, color: '#16A34A', title: 'Nouvelle commande', sub: 'WhatsApp · « 2 poulets DG, livraison Bonamoussadi »', x: 40, y: 70, at: 0.06 },
  { icon: Sparkles, color: ACCENT, title: 'L’IA lit la commande', sub: 'Produits, quantités, adresse extraits', x: 360, y: 190, at: 0.26 },
  { icon: Package, color: '#EA580C', title: 'Stock réservé', sub: 'Poulet DG : 14 → 12', x: 40, y: 320, at: 0.46 },
  { icon: FileText, color: '#2563EB', title: 'Facture générée', sub: 'F-2026-1284 · {invoice}', x: 360, y: 440, at: 0.64 },
  { icon: Send, color: '#0891B2', title: 'Client prévenu', sub: 'Lien de paiement Mobile Money envoyé', x: 40, y: 560, at: 0.82 },
] as const;
/* Hors Afrique (visiteur en €) : commande passée sur le site, plat et paiement d'ici. */
const SUB_EU: Record<string, string> = {
  'Nouvelle commande': 'Site web · « 2 entrecôtes, retrait 19 h 30 »',
  'Stock réservé': 'Entrecôte : 14 → 12',
  'Client prévenu': 'Lien de paiement par carte envoyé',
};
const NODE_W = 300;
const NODE_H = 84;

const RUNS_EU = [
  ['#1283', 'Commande · Claire M.', '2,1 s'],
  ['#1282', 'Commande · Julien R.', '1,8 s'],
  ['#1281', 'Relance impayé · Maison Lune', '0,9 s'],
  ['#1280', 'Commande · Sophie T.', '2,4 s'],
] as const;
const RUNS_AF = [
  ['#1283', 'Commande · Awa N.', '2,1 s'],
  ['#1282', 'Commande · Jean-Paul K.', '1,8 s'],
  ['#1281', 'Relance impayé · Boutique Eko', '0,9 s'],
  ['#1280', 'Commande · Mireille T.', '2,4 s'],
] as const;

function Link({ from, to, t, at }: { from: typeof NODES[number]; to: typeof NODES[number]; t: MotionValue<number>; at: [number, number] }) {
  // Courbe du bas du nœud source vers le haut du nœud cible.
  const x1 = from.x + NODE_W / 2, y1 = from.y + NODE_H;
  const x2 = to.x + NODE_W / 2, y2 = to.y;
  const my = (y1 + y2) / 2;
  const d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
  const length = useTransform(t, [at[0], at[1]], [0, 1]);
  return (
    <>
      <path d={d} fill="none" stroke={LINE} strokeWidth={2.5} strokeDasharray="6 7" />
      <motion.path d={d} fill="none" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" style={{ pathLength: length }} />
    </>
  );
}

function Node({ n, t }: { n: typeof NODES[number]; t: MotionValue<number> }) {
  // montant de la facture dans la devise du visiteur (lib/currency.tsx)
  const xaf = useCurrency() === 'XAF';
  const sub = (xaf ? n.sub : SUB_EU[n.title] ?? n.sub).replace('{invoice}', xaf ? '18 000 FCFA' : '54,00 €');
  const on = useStepped(t, v => (v >= n.at ? 1 : 0)) === 1;
  const Icon = n.icon;
  return (
    <div style={{
      position: 'absolute', left: n.x, top: n.y, width: NODE_W, height: NODE_H, boxSizing: 'border-box', padding: '0 16px',
      display: 'flex', alignItems: 'center', gap: 14, borderRadius: 16, background: '#fff',
      border: `1.5px solid ${on ? n.color : LINE}`, boxShadow: on ? `0 14px 30px -14px ${n.color}88` : '0 4px 12px -6px rgba(15,23,42,.12)',
      opacity: on ? 1 : 0.55, transition: 'all .35s cubic-bezier(.22,1,.36,1)',
    }}>
      <span style={{ flexShrink: 0, width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', background: on ? n.color : '#F1F5F9', color: on ? '#fff' : MUTED, transition: 'all .35s' }}>
        <Icon size={22} />
      </span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <p style={{ margin: 0, fontSize: 17, fontWeight: 600, color: INK }}>{n.title}</p>
        <p style={{ margin: '3px 0 0', fontSize: 13, color: MUTED, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</p>
      </div>
      {on && <span style={{ flexShrink: 0, width: 22, height: 22, borderRadius: 99, display: 'grid', placeItems: 'center', background: '#DCFCE7', color: '#16A34A' }}><Check size={14} strokeWidth={3} /></span>}
    </div>
  );
}

export default function AutomationFlow({ progress }: { progress: MotionValue<number> }) {
  const done = useStepped(progress, v => (v >= 0.92 ? 1 : 0)) === 1;
  const count = useStepped(progress, v => (v >= 0.92 ? 1284 : 1283));
  const RUNS = useCurrency() === 'XAF' ? RUNS_AF : RUNS_EU;
  return (
    <div style={{
      position: 'relative', width: AUTOMATION_W, height: AUTOMATION_H, borderRadius: 22, overflow: 'hidden', background: '#fff',
      fontFamily: 'var(--font-sans-loaded), sans-serif', color: INK, textAlign: 'left',
      boxShadow: '0 0 0 1px rgba(15,23,42,.08), 0 60px 100px -40px rgba(30,20,90,.45), 0 24px 40px -20px rgba(15,23,42,.25)',
    }}>
      {/* barre de fenêtre */}
      <div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 9, padding: '0 20px', background: '#F8FAFC', borderBottom: `1px solid ${LINE}` }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map(c => <span key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c }} />)}
        <span style={{ marginLeft: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600 }}>
          <Zap size={16} color={ACCENT} /> {RUNS === RUNS_AF ? 'Commandes WhatsApp' : 'Commandes en ligne'} → facture
        </span>
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 600, color: '#16A34A', background: '#DCFCE7', padding: '6px 12px', borderRadius: 99 }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: '#16A34A' }} /> Actif
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '700px 1fr', height: AUTOMATION_H - 52 }}>
        {/* canevas */}
        <div style={{ position: 'relative', backgroundImage: 'radial-gradient(#E2E8F0 1.4px, transparent 1.4px)', backgroundSize: '22px 22px', borderRight: `1px solid ${LINE}` }}>
          <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-28px)' }}>
            <svg width={700} height={AUTOMATION_H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              {NODES.slice(1).map((n, i) => <Link key={n.title} from={NODES[i]} to={n} t={progress} at={[NODES[i].at + 0.04, n.at]} />)}
            </svg>
            {NODES.map(n => <Node key={n.title} n={n} t={progress} />)}
          </div>
        </div>

        {/* journal des exécutions */}
        <div style={{ padding: '22px 20px', background: '#FCFCFD' }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: MUTED, textTransform: 'uppercase', letterSpacing: '.06em' }}>Aujourd’hui</p>
          <p style={{ margin: '6px 0 0', fontSize: 40, fontWeight: 600, letterSpacing: '-.02em', fontFamily: 'var(--font-display-loaded), sans-serif' }}>{count.toLocaleString('fr-FR')}</p>
          <p style={{ margin: '2px 0 18px', fontSize: 13, color: MUTED }}>exécutions, 0 erreur</p>
          <div style={{ display: 'grid', gap: 8 }}>
            {done && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={runStyle(true)}>
                <RunRow id="#1284" label="Commande · Chez Mama Lou" time="2,3 s" fresh />
              </motion.div>
            )}
            {RUNS.slice(0, done ? 3 : 4).map(([id, label, time]) => (
              <div key={id} style={runStyle(false)}><RunRow id={id} label={label} time={time} /></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const runStyle = (fresh: boolean): CSSProperties => ({
  padding: '10px 12px', borderRadius: 12, border: `1px solid ${fresh ? '#C4BCFF' : LINE}`, background: fresh ? '#F4F2FF' : '#fff',
});

function RunRow({ id, label, time, fresh }: { id: string; label: string; time: string; fresh?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 20, height: 20, borderRadius: 99, display: 'grid', placeItems: 'center', background: '#DCFCE7', color: '#16A34A', flexShrink: 0 }}><Check size={12} strokeWidth={3} /></span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</p>
        <p style={{ margin: 0, fontSize: 12, color: fresh ? ACCENT : MUTED }}>{id} · {time}</p>
      </div>
    </div>
  );
}
