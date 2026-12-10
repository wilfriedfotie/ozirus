'use client';

/**
 * Conversation WhatsApp jouée dans un iPhone (IPhone de app/mvp/devices.tsx) : les messages arrivent
 * un par un (l'IA « écrit… » avant de répondre), puis la scène reprend. Démarre à l'écran seulement ;
 * mouvement réduit = conversation affichée en entier. Les couleurs sont celles de WhatsApp (l'appli imitée),
 * comme dans components/home/ChannelPhone.tsx.
 */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { BadgeCheck, Camera, CheckCheck, ChevronLeft, Image as ImageIcon, Mic, Phone, Play, Plus, Video, Wallet } from 'lucide-react';
import { IPhone, IOSStatusBar, SAFE_TOP, PHONE_W, PHONE_H } from '@/app/mvp/devices';
import type { WaMsg, WaStory } from '@/lib/sectors/whatsapp';

const WA = { bar: '#F6F6F6', wall: '#EFE7DE', out: '#D9FDD3', ink: '#111B21', meta: '#667781', tick: '#53BDEB', green: '#25D366', teal: '#008069', action: '#00A884' };
const WALLPAPER = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" fill="none" stroke="#C9BFAF" stroke-width="1.4" stroke-linecap="round" opacity="0.5"><circle cx="18" cy="20" r="6"/><path d="M60 12l6 10h-12z"/><path d="M96 18c4-6 12-6 14 0"/><rect x="14" y="62" width="12" height="9" rx="2"/><path d="M58 64c3 4 9 4 12 0"/><circle cx="100" cy="66" r="3"/><path d="M20 100l8 6M28 100l-8 6"/><path d="M62 98h12M68 92v12"/></svg>',
)}")`;
const SANS = 'var(--font-sans-loaded), sans-serif';
const SHADOW = '0 1px 0.5px rgba(11,20,26,0.13)';

/** Délai avant chaque message (ms) ; l'IA « écrit » pendant TYPING avant d'apparaître. */
const TYPING = 1100;
const gap = (m: WaMsg) => (m.from === 'ia' ? TYPING + 500 : m.from === 'system' ? 900 : 1500);
const PAUSE_END = 5000;

export default function WhatsAppStory({ story, scale = 1 }: { story: WaStory; scale?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduced = useReducedMotion();
  const total = story.thread.length;
  const [shown, setShown] = useState(reduced ? total : 0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (reduced) { setShown(total); return; }
    if (!inView) return;
    const ids: number[] = [];
    const next = story.thread[shown];
    if (shown >= total) {
      ids.push(window.setTimeout(() => setShown(0), PAUSE_END));
    } else {
      const d = gap(next);
      if (next.from === 'ia' || next.from === 'team') ids.push(window.setTimeout(() => setTyping(true), Math.max(0, d - TYPING)));
      ids.push(window.setTimeout(() => { setTyping(false); setShown(n => n + 1); }, shown === 0 ? 600 : d));
    }
    return () => ids.forEach(id => window.clearTimeout(id));
  }, [shown, inView, reduced, total, story.thread]);

  return (
    <div ref={ref} style={{ width: PHONE_W * scale, height: PHONE_H * scale }} aria-label={`Exemple de conversation WhatsApp avec ${story.business}`} role="img">
      <div style={{ transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <IPhone>
          <div style={{ position: 'absolute', inset: 0, background: WA.wall, backgroundImage: WALLPAPER, color: WA.ink, fontFamily: SANS }}>
            {/* en-tête */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: SAFE_TOP + 56, background: WA.bar, borderBottom: '1px solid rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 8, padding: `${SAFE_TOP}px 14px 0 6px`, zIndex: 3 }}>
              <ChevronLeft size={30} strokeWidth={2.2} />
              <span style={{ width: 38, height: 38, borderRadius: 99, background: WA.teal, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>{story.business.charAt(0)}</span>
              <span style={{ flex: 1, minWidth: 0, lineHeight: 1.2 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {story.business} <BadgeCheck size={16} fill={WA.green} color="#fff" strokeWidth={2.2} style={{ flexShrink: 0 }} />
                </span>
                <span style={{ display: 'block', fontSize: 12.5, color: typing ? WA.action : WA.meta }}>{typing ? 'écrit…' : 'Compte professionnel'}</span>
              </span>
              <Video size={24} strokeWidth={1.8} />
              <Phone size={21} strokeWidth={1.8} style={{ marginLeft: 12 }} />
            </div>

            {/* conversation ancrée en bas */}
            <div style={{ position: 'absolute', top: SAFE_TOP + 56, left: 0, right: 0, bottom: 84, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 6, padding: '10px 12px' }}>
              <span style={{ alignSelf: 'center', background: '#fff', color: WA.meta, fontSize: 12, fontWeight: 500, padding: '4px 10px', borderRadius: 8, boxShadow: SHADOW, marginBottom: 4, flexShrink: 0 }}>Aujourd’hui</span>
              <AnimatePresence initial={false}>
                {story.thread.slice(0, shown).map((m, i) => <Bubble key={i} m={m} />)}
                {typing && <Typing key="typing" />}
              </AnimatePresence>
            </div>

            {/* barre de saisie */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 84, background: WA.bar, borderTop: '1px solid rgba(0,0,0,0.06)', display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 14px 0', color: WA.ink }}>
              <Plus size={26} strokeWidth={1.8} style={{ marginTop: 5 }} />
              <span style={{ flex: 1, height: 36, borderRadius: 18, background: '#fff', border: '1px solid rgba(0,0,0,0.08)' }} />
              <Camera size={24} strokeWidth={1.8} style={{ marginTop: 6 }} />
              <Mic size={23} strokeWidth={1.8} style={{ marginTop: 6 }} />
            </div>
            <IOSStatusBar />
          </div>
        </IPhone>
      </div>
    </div>
  );
}

const pop = {
  initial: { opacity: 0, y: 10, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
};

function Bubble({ m }: { m: WaMsg }) {
  if (m.from === 'system') {
    return (
      <motion.span {...pop} style={{ alignSelf: 'center', background: '#FFEECD', color: '#54656F', fontSize: 12.5, fontWeight: 500, textAlign: 'center', padding: '5px 10px', borderRadius: 8, boxShadow: SHADOW, maxWidth: '86%', flexShrink: 0 }}>
        {m.text}
      </motion.span>
    );
  }
  const me = m.from === 'client';
  return (
    <motion.div {...pop} style={{ alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '82%', flexShrink: 0 }}>
      <div style={{ background: me ? WA.out : '#fff', borderRadius: 8, borderTopRightRadius: me ? 0 : 8, borderTopLeftRadius: me ? 8 : 0, boxShadow: SHADOW, overflow: 'hidden' }}>
        {'photo' in m && (
          <div style={{ margin: 4, marginBottom: m.text ? 0 : 4, height: 120, borderRadius: 6, background: '#B5AB9E', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12.5, fontWeight: 600 }}>
            <ImageIcon size={26} strokeWidth={1.6} /> {m.photo}
          </div>
        )}
        <div style={{ padding: '6px 9px 7px', fontSize: 15, lineHeight: 1.35 }}>
          {m.from === 'ia' && <Label color={WA.teal}>Assistant IA</Label>}
          {m.from === 'team' && <Label color="#7967FF">Équipe</Label>}
          {'voice' in m ? (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 190 }}>
                <Play size={18} fill={WA.meta} color={WA.meta} />
                <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2, height: 22 }}>
                  {Array.from({ length: 26 }, (_, i) => <i key={i} style={{ width: 2.5, borderRadius: 2, background: '#8696A0', height: 4 + ((i * 7) % 15) }} />)}
                </span>
                <span style={{ fontSize: 12, color: WA.meta }}>{m.voice}</span>
              </span>
              {m.text && <span style={{ display: 'block', fontSize: 13, fontStyle: 'italic', color: WA.meta, marginTop: 5 }}>{m.text}</span>}
            </>
          ) : 'pay' in m ? (
            <span style={{ display: 'block', minWidth: 200 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: WA.meta, marginBottom: 4 }}><Wallet size={14} /> Demande de paiement</span>
              <span style={{ display: 'block', fontSize: 14 }}>{m.pay.what}</span>
              <span style={{ display: 'block', fontSize: 20, fontWeight: 700, margin: '4px 0 2px' }}>{m.pay.amount}</span>
            </span>
          ) : (
            'text' in m && m.text
          )}
          <span style={{ float: 'right', display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: WA.meta, margin: '6px 0 -4px 10px' }}>
            21:47 {me && <CheckCheck size={15} color={WA.tick} strokeWidth={2.2} />}
          </span>
        </div>
        {'pay' in m && <Action>Payer par Mobile Money</Action>}
        {m.from === 'ia' && 'buttons' in m && m.buttons?.map(b => <Action key={b}>{b}</Action>)}
      </div>
    </motion.div>
  );
}

const Label = ({ color, children }: { color: string; children: React.ReactNode }) => (
  <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color, marginBottom: 2 }}>{children}</span>
);

const Action = ({ children }: { children: React.ReactNode }) => (
  <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', color: WA.action, fontSize: 14.5, fontWeight: 600 }}>{children}</div>
);

function Typing() {
  return (
    <motion.div {...pop} style={{ alignSelf: 'flex-start', display: 'flex', gap: 4, padding: '11px 13px', borderRadius: 8, borderTopLeftRadius: 0, background: '#fff', boxShadow: SHADOW, flexShrink: 0 }}>
      {[0, 1, 2].map(i => (
        <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} style={{ width: 7, height: 7, borderRadius: 99, background: WA.meta }} />
      ))}
    </motion.div>
  );
}
