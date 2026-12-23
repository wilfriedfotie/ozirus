'use client';

/**
 * Écran iPhone du stepper Ozirus OS (étapes « Le client commande », « Il paie », « Il revient ») :
 * l'interface prend celle de la plateforme choisie par le visiteur.
 *   - WhatsApp : vraie UI WhatsApp Business (fond papier peint, bulles vertes, coches bleues,
 *     message interactif → WhatsApp Flow en feuille, message « commande » + feuille de paiement,
 *     modèle fidélité avec bouton).
 *   - Instagram (DM), Facebook (Messenger), Site web (widget de chat) : leurs codes visuels.
 * Les couleurs de marque appartiennent aux plateformes imitées, pas à la DA Ozirus OS.
 */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  BadgeCheck,
  Camera,
  Check,
  CheckCheck,
  Armchair,
  ChefHat,
  ChevronLeft,
  Clock3,
  Flame,
  Receipt,
  UtensilsCrossed,
  Ellipsis,
  Gift,
  Image as ImageIcon,
  ListChecks,
  Lock,
  Mic,
  Minus,
  Phone,
  Plus,
  SendHorizontal,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Wallet,
  Sticker,
  ThumbsUp,
  Video,
  X,
} from 'lucide-react';
import { IOSStatusBar, SAFE_TOP } from '@/app/mvp/devices';
import { SECTORS, type ChannelId, type Sector } from './osData';
import { useCurrency, useMoney, useRegion } from '@/lib/currency';
import { EU_OS_BUSINESS } from './europe';

const SANS = 'var(--font-sans-loaded), sans-serif';
const DISPLAY = 'var(--font-display-loaded), var(--font-sans-loaded), sans-serif';

/* Contenu du WhatsApp Flow et de la commande, par secteur. */
type FlowDef = { title: string; pick: [string, string]; slot: [string, string[]]; summary: string; line: string };
/* Version européenne (hors Afrique) : mêmes parcours, contenus d'ici (cf. europe.ts). */
const FLOW_EU: Record<string, Partial<FlowDef>> = {
  commerce: { pick: ['Article', 'Pull mérinos bleu · taille M'], slot: ['Retrait', ['Demain dès 10 h', 'Livraison à domicile']], summary: 'Pull mérinos bleu (M) · retrait demain', line: 'Pull mérinos bleu (M)' },
  restaurant: { summary: 'Table pour 4 · 20 h 15 · entrecôte', line: 'Précommande entrecôte ×4' },
  beaute: { pick: ['Prestation', 'Balayage · avec Inès'], summary: 'Balayage · samedi 9 h', line: 'Acompte balayage' },
  sante: { pick: ['Médecin', 'Dr Martin · cardiologie'] },
  immobilier: { line: 'Honoraires de location' },
};
const FLOW: Record<string, FlowDef> = {
  commerce: { title: 'Votre commande', pick: ['Article', 'Robe wax bleue · taille M'], slot: ['Livraison', ['Demain avant 14 h', 'Retrait en boutique']], summary: 'Robe wax bleue (M) · livraison demain', line: 'Robe wax bleue (M)' },
  restaurant: { title: 'Votre réservation', pick: ['Table', 'Terrasse · 4 personnes'], slot: ['Heure', ['20 h 15', '21 h 00']], summary: 'Table pour 4 · 20 h 15 · poulet DG', line: 'Précommande poulet DG ×4' },
  beaute: { title: 'Votre rendez-vous', pick: ['Prestation', 'Knotless · avec Kelia'], slot: ['Samedi', ['9 h 00', '13 h 00']], summary: 'Knotless · samedi 9 h', line: 'Acompte knotless' },
  sante: { title: 'Votre consultation', pick: ['Médecin', 'Dr Mbarga · cardiologie'], slot: ['Jeudi', ['10 h 00', '15 h 30']], summary: 'Cardiologie · jeudi 10 h', line: 'Consultation cardiologie' },
  immobilier: { title: 'Votre visite', pick: ['Bien', '3 pièces · centre-ville'], slot: ['Demain', ['17 h 00', '18 h 30']], summary: 'Visite 3 pièces · demain 17 h', line: 'Frais de dossier visite' },
  formation: { title: 'Votre inscription', pick: ['Formation', 'Développement web · 3 mois'], slot: ['Séance d’essai', ['Samedi 10 h', 'Mercredi 18 h']], summary: 'Dev web · essai samedi 10 h', line: 'Inscription dev web (1er mois)' },
};

/** Vrai quand le téléphone est à l'écran : l'histoire ne démarre (et ne rejoue) qu'à ce moment. */
const PlayCtx = createContext(true);

/** Nombre d'étapes d'animation écoulées depuis le dernier changement de `key` (en pause hors écran). */
function useStage(times: number[], key: string) {
  const play = useContext(PlayCtx);
  const [n, setN] = useState(0);
  const sig = play ? times.join(',') : '';
  useEffect(() => {
    setN(0);
    const ids = sig ? sig.split(',').map((t, i) => window.setTimeout(() => setN(i + 1), Number(t))) : [];
    return () => ids.forEach(id => window.clearTimeout(id));
  }, [key, sig]);
  return n;
}

export type PhoneProps = { sector: Sector; channel: ChannelId; step: number; last: number };

export default function ChannelPhone(props: PhoneProps) {
  const ref = useRef<HTMLDivElement>(null);
  // l'animation part quand le téléphone est bien visible, pas au chargement de la page
  const play = useInView(ref, { amount: 0.5 });
  const [qty, setQty] = useState(DEFAULT_QTY);
  const [touched, setTouched] = useState(false);
  const cart: Cart = { qty, touched, set: (name, q) => { setTouched(true); setQty(prev => ({ ...prev, [name]: Math.max(0, Math.min(9, q)) })); } };
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
      <PlayCtx.Provider value={play}>
        <CartCtx.Provider value={cart}>
          {props.channel === 'whatsapp' ? <WhatsAppScreen {...props} /> : <ChatScreen {...props} />}
        </CartCtx.Provider>
      </PlayCtx.Provider>
    </div>
  );
}

/** Timeline commune : ce qui est visible à chaque étape (0 = commande, 1 = paiement, last = fidélité). */
function useStory({ sector, channel, step, last }: PhoneProps) {
  const key = `${step}-${channel}-${sector.id}`;
  const live = step === 0;
  // étape 0 : réponse IA, 2e message client, message interactif, ouverture du Flow
  const a = useStage(live ? [1100, 2300, 3400, 4400] : [], key);
  // étape 1 : réponse du Flow + message IA, carte commande, feuille de paiement, succès, fermeture
  const b = useStage(step === 1 ? [500, 1300, 2200, 3600, 4600] : [], key);
  const c = useStage(step === last ? [500] : [], key);
  const done0 = !live;
  const done1 = step > 1;
  const world = useRegion() === 'world';
  const baseFlow = FLOW[sector.id] ?? FLOW.commerce;
  return {
    flow: world ? { ...baseFlow, ...FLOW_EU[sector.id] } : baseFlow,
    amount: sector.events.find(e => e.amount)?.amount ?? 25,
    seg: sector.loyalty.segments[0],
    aiReply: done0 || a >= 1,
    client2: done0 || a >= 2,
    interactive: done0 || a >= 3,
    flowOpen: live && a >= 4,
    typing: live && (a === 0 || a === 2),
    // le client tape sa 2e réponse au clavier
    draft: live && a === 1 ? sector.thread.msgs[2]?.text ?? '' : '',
    response: step >= 1 && (done1 || b >= 1),
    order: step >= 1 && (done1 || b >= 2),
    paySheet: step === 1 && b >= 3 && b < 5,
    paySuccess: b >= 4,
    paid: done1 || b >= 4,
    loyalty: step === last && c >= 1,
  };
}

/* ═══════════════════════ WhatsApp ═══════════════════════ */

const WA = {
  bar: '#F6F6F6',
  wall: '#EFE7DE',
  out: '#D9FDD3',
  ink: '#111B21',
  meta: '#667781',
  tick: '#53BDEB',
  green: '#25D366',
  teal: '#008069',
  action: '#00A884',
};
const WALLPAPER = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" fill="none" stroke="#C9BFAF" stroke-width="1.4" stroke-linecap="round" opacity="0.55"><circle cx="18" cy="20" r="6"/><path d="M60 12l6 10h-12z"/><path d="M96 18c4-6 12-6 14 0"/><rect x="14" y="62" width="12" height="9" rx="2"/><path d="M58 64c3 4 9 4 12 0"/><circle cx="100" cy="66" r="3"/><path d="M20 100l8 6M28 100l-8 6"/><path d="M62 98h12M68 92v12"/><path d="M94 104c3-5 9-5 12 0"/></svg>',
)}")`;
const TIME = '21:47';
const WA_BAR = 52;

function WhatsAppScreen(props: PhoneProps) {
  // parcours « commande à table » : le vrai restaurant seulement (hôtel, événementiel réutilisent ses données)
  if (isResto(props.sector)) return <RestoFlow {...props} />;
  return <WaGeneric {...props} />;
}

function WaGeneric(props: PhoneProps) {
  const money = useMoney();
  const { sector } = props;
  const s = useStory(props);
  const t = sector.thread;
  return (
    <WaShell
      sector={sector}
      typing={s.typing}
      draft={s.draft}
      sheet={s.flowOpen ? <WaFlowSheet key="flow" sector={sector} flow={s.flow} /> : s.paySheet ? <WaPaySheet key="pay" sector={sector} amount={money(s.amount)} success={s.paySuccess} /> : null}
    >
        <span style={{ alignSelf: 'center', background: '#fff', color: WA.meta, fontSize: 12, fontWeight: 500, padding: '4px 10px', borderRadius: 8, boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)', marginBottom: 6 }}>Aujourd’hui</span>
        <span style={{ alignSelf: 'center', background: '#FFEECD', color: '#54656F', fontSize: 11.5, textAlign: 'center', lineHeight: 1.35, padding: '5px 10px', borderRadius: 8, maxWidth: '86%', marginBottom: 6 }}>
          <Lock size={10} style={{ verticalAlign: -1, marginRight: 3 }} />Ce compte professionnel utilise un assistant IA pour vous répondre.
        </span>
        <WaBubble me text={t.msgs[0].text} />
        {s.aiReply && <WaBubble text={t.msgs[1].text} ai />}
        {s.client2 && t.msgs[2] && <WaBubble me text={t.msgs[2].text} />}
        {s.interactive && (
          <WaBubble text={`Parfait ! Validez les détails de votre ${sector.deal} en 2 clics 👇`} ai buttons={[[ListChecks, `Finaliser ma ${sector.deal}`]]} />
        )}
        {s.response && (
          <WaBubble me>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: WA.teal, fontWeight: 600, marginBottom: 2 }}><ListChecks size={14} /> Réponse envoyée</span>
            {s.flow.summary}
          </WaBubble>
        )}
        {s.order && <WaOrder sector={sector} flow={s.flow} amount={s.amount} paid={s.paid} />}
        {s.loyalty && (
          <WaBubble ai buttons={[[Gift, 'Voir mes avantages']]}>
            <span style={{ display: 'block', fontWeight: 700, marginBottom: 3 }}>🎁 +120 points fidélité</span>
            Merci pour votre {sector.deal} ! Votre avantage du moment : {props.sector.loyalty.segments[0].action.toLowerCase()}.
            <span style={{ display: 'block', fontSize: 12.5, color: WA.meta, marginTop: 4 }}>{sector.loyalty.program}</span>
          </WaBubble>
        )}
    </WaShell>
  );
}

/** Coque WhatsApp : en-tête, papier peint, conversation ancrée en bas, saisie + clavier, feuilles. */
function WaShell({ sector, typing, draft, sheet, avatar, children }: { sector: Sector; typing: boolean; draft: string; sheet: React.ReactNode; avatar?: string; children: React.ReactNode }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: WA.wall, backgroundImage: WALLPAPER, color: WA.ink, fontFamily: SANS }}>
      {/* en-tête de conversation */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: SAFE_TOP + 56, background: WA.bar, borderBottom: '1px solid rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 8, padding: `${SAFE_TOP}px 14px 0 6px`, zIndex: 3 }}>
        <span style={{ display: 'flex', alignItems: 'center', color: WA.ink, fontSize: 16 }}><ChevronLeft size={30} strokeWidth={2.2} /><span style={{ marginLeft: -4 }}>12</span></span>
        <Avatar src={avatar} size={38} bg={WA.teal} letter={sector.business.charAt(0)} />
        <span style={{ flex: 1, minWidth: 0, lineHeight: 1.2 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
            {sector.business}
            <BadgeCheck size={16} fill={WA.green} color="#fff" strokeWidth={2.2} />
          </span>
          <span style={{ display: 'block', fontSize: 12.5, color: typing ? WA.action : WA.meta }}>{typing ? 'écrit…' : 'Compte professionnel'}</span>
        </span>
        <Video size={24} strokeWidth={1.8} />
        <Phone size={21} strokeWidth={1.8} style={{ marginLeft: 14 }} />
      </div>

      {/* conversation, ancrée en bas comme dans l'app */}
      <div style={{ position: 'absolute', top: SAFE_TOP + 56, left: 0, right: 0, bottom: KB_H + WA_BAR, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 5, padding: '10px 12px' }}>
        {children}
        {typing && <WaTyping />}
      </div>

      {/* barre de saisie, posée sur le clavier */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: KB_H, height: WA_BAR, background: WA.bar, borderTop: '1px solid rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', zIndex: 3 }}>
        <Plus size={26} strokeWidth={1.8} />
        <span style={{ flex: 1, minWidth: 0, height: 36, borderRadius: 18, background: '#fff', border: '1px solid rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px 0 12px', color: WA.meta }}>
          <Draft text={draft} />
          <Sticker size={20} strokeWidth={1.8} style={{ flexShrink: 0 }} />
        </span>
        {draft ? (
          <span style={{ width: 34, height: 34, borderRadius: '50%', background: WA.action, color: '#fff', display: 'grid', placeItems: 'center' }}><SendHorizontal size={17} /></span>
        ) : (
          <>
            <Camera size={24} strokeWidth={1.8} />
            <Mic size={23} strokeWidth={1.8} />
          </>
        )}
      </div>
      <Keyboard />

      {/* voile + feuilles (WhatsApp Flow, paiement) */}
      <AnimatePresence>
        {sheet && (
          <motion.div key="veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.32)', zIndex: 5 }} />
        )}
        {sheet}
      </AnimatePresence>
      <IOSStatusBar />
    </div>
  );
}

type Btn = [React.ComponentType<{ size?: number; strokeWidth?: number }>, string];

function WaBubble({ text, me, ai, buttons, replies, children }: { text?: string; me?: boolean; ai?: boolean; buttons?: Btn[]; replies?: string[]; children?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{ alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '80%', position: 'relative', flexShrink: 0 }}
    >
      <Tail me={me} />
      <div style={{ background: me ? WA.out : '#fff', borderRadius: 8, borderTopRightRadius: me ? 0 : 8, borderTopLeftRadius: me ? 8 : 0, boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)', overflow: 'hidden' }}>
        <div style={{ padding: '6px 9px 7px', fontSize: 15.5, lineHeight: 1.35 }}>
          {ai && <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: WA.teal, marginBottom: 2 }}><Sparkles size={11} /> Assistant IA</span>}
          {children ?? text}
          <span style={{ float: 'right', display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: WA.meta, margin: '8px 0 -4px 10px' }}>
            {TIME}
            {me && <CheckCheck size={15} color={WA.tick} strokeWidth={2.2} />}
          </span>
        </div>
        {buttons?.map(([Icon, label]) => (
          <div key={label} style={{ borderTop: '1px solid rgba(0,0,0,0.08)', height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, color: WA.action, fontSize: 15, fontWeight: 600 }}>
            <Icon size={17} strokeWidth={2} /> {label}
          </div>
        ))}
      </div>
      {replies?.map(r => (
        <div key={r} style={{ marginTop: 3, height: 38, borderRadius: 8, background: '#fff', boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)', display: 'grid', placeItems: 'center', color: WA.action, fontSize: 15, fontWeight: 600 }}>{r}</div>
      ))}
    </motion.div>
  );
}

/** Pointe de bulle WhatsApp (coin supérieur). */
function Tail({ me }: { me?: boolean }) {
  return (
    <svg width="8" height="13" viewBox="0 0 8 13" style={{ position: 'absolute', top: 0, [me ? 'right' : 'left']: -7, transform: me ? 'scaleX(-1)' : undefined }} aria-hidden>
      <path d="M8 0H1.5C0.3 0-0.3 1.4 0.5 2.3L8 11z" fill={me ? WA.out : '#fff'} />
    </svg>
  );
}

function WaTyping() {
  return (
    <div style={{ alignSelf: 'flex-start', display: 'flex', gap: 4, padding: '11px 13px', borderRadius: 8, borderTopLeftRadius: 0, background: '#fff', boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)', position: 'relative', flexShrink: 0 }}>
      <Tail />
      {[0, 1, 2].map(i => (
        <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} style={{ width: 7, height: 7, borderRadius: 99, background: WA.meta }} />
      ))}
    </div>
  );
}

/** Message « commande » de WhatsApp Business (order details), avec bouton de paiement. */
function WaOrder({ sector, flow, amount, paid }: { sector: Sector; flow: FlowDef; amount: number; paid: boolean }) {
  const money = useMoney();
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ alignSelf: 'flex-start', width: '80%', position: 'relative', flexShrink: 0 }}
    >
      <Tail />
      <div style={{ background: '#fff', borderRadius: 8, borderTopLeftRadius: 0, boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)', overflow: 'hidden' }}>
        <div style={{ margin: 4, borderRadius: 6, background: '#F0F2F5', padding: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 44, height: 44, borderRadius: 6, background: '#fff', display: 'grid', placeItems: 'center', color: WA.teal }}><ShoppingBag size={22} /></span>
          <span style={{ lineHeight: 1.25, minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 14.5, fontWeight: 600 }}>{flow.line}</span>
            <span style={{ display: 'block', fontSize: 12.5, color: WA.meta }}>1 article · {sector.business}</span>
          </span>
        </div>
        <div style={{ padding: '4px 10px 8px', fontSize: 14.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ color: WA.meta }}>Total</span>
            <span style={{ fontWeight: 700, fontSize: 17 }}>{money(amount)}</span>
          </div>
          <div style={{ marginTop: 4, fontSize: 12.5, fontWeight: 600, color: paid ? WA.teal : '#B26B00' }}>{paid ? '✓ Payée · Mobile Money' : 'En attente de paiement'}</div>
          <span style={{ display: 'block', textAlign: 'right', fontSize: 11, color: WA.meta, marginTop: -2 }}>{TIME}</span>
        </div>
        <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, color: WA.action, fontSize: 15, fontWeight: 600 }}>
          {paid ? 'Voir le reçu' : 'Revoir et payer'}
        </div>
      </div>
    </motion.div>
  );
}

const sheetMotion = {
  initial: { y: '100%' },
  animate: { y: 0 },
  exit: { y: '100%' },
  transition: { type: 'spring' as const, stiffness: 300, damping: 34 },
};

function SheetHead({ title }: { title: string }) {
  return (
    <div style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
      <X size={22} />
      <span style={{ fontSize: 16, fontWeight: 600 }}>{title}</span>
      <Ellipsis size={22} />
    </div>
  );
}

/** WhatsApp Flow : formulaire natif ouvert en feuille depuis le message interactif. */
function WaFlowSheet({ sector, flow }: { sector: Sector; flow: FlowDef }) {
  const [slotLabel, slots] = flow.slot;
  return (
    <motion.div {...sheetMotion} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: SAFE_TOP + 10, background: '#fff', borderRadius: '14px 14px 0 0', zIndex: 6, display: 'flex', flexDirection: 'column' }}>
      <SheetHead title={sector.business} />
      <div style={{ padding: '18px 18px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{flow.title}</div>
          <div style={{ fontSize: 14, color: WA.meta, marginTop: 2 }}>Vérifiez puis confirmez, on s’occupe du reste.</div>
        </div>
        <Field label={flow.pick[0]}>
          <Option label={flow.pick[1]} selected />
        </Field>
        <Field label="Quantité">
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 16, fontWeight: 600 }}>
            <span style={roundBtn}><Minus size={16} /></span>1<span style={roundBtn}><Plus size={16} /></span>
          </div>
        </Field>
        <Field label={slotLabel}>
          {slots.map((o, i) => <Option key={o} label={o} selected={i === 0} radio />)}
        </Field>
      </div>
      <div style={{ padding: '20px 18px 0' }}>
        <div style={{ height: 48, borderRadius: 24, background: WA.action, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 600 }}>Confirmer</div>
        <div style={{ textAlign: 'center', fontSize: 12, color: WA.meta, marginTop: 10 }}>
          Géré par {sector.business}. <span style={{ color: WA.action }}>En savoir plus</span>
        </div>
      </div>
    </motion.div>
  );
}

const roundBtn: React.CSSProperties = { width: 32, height: 32, borderRadius: '50%', border: '1px solid rgba(0,0,0,0.15)', display: 'grid', placeItems: 'center' };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: WA.meta, marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>{children}</div>
    </div>
  );
}

function Option({ label, selected, radio }: { label: string; selected?: boolean; radio?: boolean }) {
  return (
    <div style={{ height: 46, borderRadius: 10, border: `1.5px solid ${selected ? WA.action : 'rgba(0,0,0,0.12)'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', fontSize: 15.5 }}>
      {label}
      {radio ? (
        <span style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${selected ? WA.action : '#B0B7BB'}`, display: 'grid', placeItems: 'center' }}>
          {selected && <span style={{ width: 10, height: 10, borderRadius: '50%', background: WA.action }} />}
        </span>
      ) : (
        selected && <Check size={18} color={WA.action} strokeWidth={3} />
      )}
    </div>
  );
}

/** Feuille de paiement (Mobile Money) ouverte depuis « Revoir et payer ». */
function WaPaySheet({ sector, amount, success, methods = [['MTN Mobile Money', '#FFCC00', true], ['Orange Money', '#FF7900', false], ['Carte bancaire', '#1A1F71', false]] }: { sector: Sector; amount: string; success: boolean; methods?: [string, string, boolean][] }) {
  return (
    <motion.div {...sheetMotion} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 230, background: '#fff', borderRadius: '14px 14px 0 0', zIndex: 6, display: 'flex', flexDirection: 'column' }}>
      <SheetHead title="Paiement" />
      {success ? (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 70 }}>
          <span style={{ width: 64, height: 64, borderRadius: '50%', background: WA.action, color: '#fff', display: 'grid', placeItems: 'center' }}><Check size={34} strokeWidth={3} /></span>
          <span style={{ fontSize: 20, fontWeight: 700 }}>Paiement réussi</span>
          <span style={{ fontSize: 14, color: WA.meta }}>{amount} payés à {sector.business}</span>
        </motion.div>
      ) : (
        <div style={{ padding: '16px 18px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 13, color: WA.meta }}>Montant à payer</div>
          <div style={{ fontFamily: DISPLAY, fontSize: 30, fontWeight: 600, marginBottom: 6 }}>{amount}</div>
          {methods.map(([m, color, sel]) => (
            <div key={m} style={{ height: 46, borderRadius: 10, border: `1.5px solid ${sel ? WA.action : 'rgba(0,0,0,0.12)'}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', fontSize: 15 }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: color }} />
              <span style={{ flex: 1 }}>{m}</span>
              {sel && <Check size={18} color={WA.action} strokeWidth={3} />}
            </div>
          ))}
          <div style={{ marginTop: 10, height: 48, borderRadius: 24, background: WA.action, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 600 }}>Payer {amount}</div>
        </div>
      )}
    </motion.div>
  );
}

/* ═══════════════ Instagram, Messenger, site web ═══════════════ */

type Skin = {
  bg: string;
  meBg: string;
  meInk: string;
  themBg: string;
  accent: string;
  radius: number;
  subtitle: (s: Sector) => string;
  header: 'light' | 'brand';
  input: 'instagram' | 'messenger' | 'web';
};
const slug = (b: string) => b.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '.');
const SKINS: Record<Exclude<ChannelId, 'whatsapp'>, Skin> = {
  instagram: { bg: '#fff', meBg: 'linear-gradient(160deg, #A033FF 0%, #6A4BFF 55%, #3797F0 100%)', meInk: '#fff', themBg: '#EFEFEF', accent: '#3797F0', radius: 22, subtitle: s => slug(s.business), header: 'light', input: 'instagram' },
  facebook: { bg: '#fff', meBg: '#0866FF', meInk: '#fff', themBg: '#F0F0F0', accent: '#0866FF', radius: 18, subtitle: () => 'En ligne', header: 'light', input: 'messenger' },
  tiktok: { bg: '#fff', meBg: '#FE2C55', meInk: '#fff', themBg: '#F1F1F2', accent: '#FE2C55', radius: 14, subtitle: s => `@${slug(s.business)}`, header: 'light', input: 'web' },
  web: { bg: '#F7F7FB', meBg: '#7967FF', meInk: '#fff', themBg: '#fff', accent: '#7967FF', radius: 18, subtitle: () => 'Chat du site · répond tout de suite', header: 'brand', input: 'web' },
};

function ChatScreen(props: PhoneProps) {
  const skin = SKINS[props.channel as Exclude<ChannelId, 'whatsapp'>] ?? SKINS.web;
  if (isResto(props.sector)) return <RestoFlow {...props} skin={skin} />;
  return <ChatGeneric {...props} skin={skin} />;
}

function ChatGeneric(props: PhoneProps & { skin: Skin }) {
  const money = useMoney();
  const { sector, skin } = props;
  const s = useStory(props);
  const world = useRegion() === 'world';
  const t = sector.thread;
  return (
    <ChatShell sector={sector} channel={props.channel} skin={skin} typing={s.typing} draft={s.draft} sheet={null}>
      <ChatBubble skin={skin} me text={t.msgs[0].text} />
      {s.aiReply && <ChatBubble skin={skin} ai text={t.msgs[1].text} />}
      {s.client2 && t.msgs[2] && <ChatBubble skin={skin} me text={t.msgs[2].text} />}
      {s.order && t.msgs[3] && <ChatBubble skin={skin} ai text={t.msgs[3].text} />}
      {s.order && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ alignSelf: 'flex-start', width: '80%', background: '#fff', borderRadius: 20, padding: 14, border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 8px 24px rgba(16,16,20,0.06)', flexShrink: 0 }}
        >
          <div style={{ fontSize: 13, color: '#737373', fontWeight: 500 }}>{s.flow.line}</div>
          <div style={{ fontFamily: DISPLAY, fontSize: 28, fontWeight: 600, margin: '2px 0 10px' }}>{money(s.amount)}</div>
          <div style={{ height: 44, borderRadius: 999, background: s.paid ? '#16A34A' : skin.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 15, fontWeight: 600, transition: 'background .4s' }}>
            {s.paid ? <><Check size={17} strokeWidth={3} /> Payé</> : world ? 'Payer par carte' : 'Payer avec Mobile Money'}
          </div>
        </motion.div>
      )}
      {s.loyalty && <ChatBubble skin={skin} ai text={`🎁 +120 points fidélité ! ${sector.loyalty.segments[0].action}.`} />}
    </ChatShell>
  );
}

/** Coque Instagram / Messenger / site : en-tête de la plateforme, conversation, saisie + clavier, feuilles. */
function ChatShell({ sector, channel, skin, typing, draft, sheet, avatar, children }: { sector: Sector; channel: ChannelId; skin: Skin; typing: boolean; draft: string; sheet: React.ReactNode; avatar?: string; children: React.ReactNode }) {
  const brand = skin.header === 'brand';
  const dark = '#000';
  const ig = channel === 'instagram';
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: skin.bg, color: dark, fontFamily: SANS }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: SAFE_TOP + 58, padding: `${SAFE_TOP}px 16px 0 8px`, display: 'flex', alignItems: 'center', gap: 10, background: brand ? skin.accent : '#fff', color: brand ? '#fff' : dark, borderBottom: brand ? 'none' : '1px solid rgba(0,0,0,0.08)', zIndex: 3 }}>
        <ChevronLeft size={30} strokeWidth={2} color={brand || ig ? undefined : skin.accent} />
        <span style={{ padding: ig ? 2 : 0, borderRadius: '50%', background: ig ? 'linear-gradient(45deg, #FEDA75, #FA7E1E, #D62976, #962FBF)' : 'none', flexShrink: 0, display: 'flex' }}>
          <span style={{ borderRadius: '50%', border: ig ? '2px solid #fff' : 'none', display: 'flex' }}>
            <Avatar src={avatar} size={36} bg={brand ? '#fff' : '#1C1C1E'} ink={brand ? skin.accent : '#fff'} letter={sector.business.charAt(0)} />
          </span>
        </span>
        <span style={{ flex: 1, minWidth: 0, lineHeight: 1.2 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16, fontWeight: 600, whiteSpace: 'nowrap' }}>
            {sector.business}
            {!brand && <BadgeCheck size={15} fill={skin.accent} color="#fff" strokeWidth={2.2} />}
          </span>
          <span style={{ display: 'block', fontSize: 12.5, opacity: brand ? 0.85 : 1, color: brand ? '#fff' : '#737373' }}>{typing ? 'écrit…' : skin.subtitle(sector)}</span>
        </span>
        {brand ? <X size={22} /> : (
          <>
            <Phone size={22} strokeWidth={1.9} color={channel === 'facebook' ? skin.accent : dark} />
            <Video size={25} strokeWidth={1.9} color={channel === 'facebook' ? skin.accent : dark} style={{ marginLeft: 12 }} />
          </>
        )}
      </div>

      <div style={{ position: 'absolute', top: SAFE_TOP + 58, left: 0, right: 0, bottom: KB_H + CHAT_BAR, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 6, padding: '10px 14px' }}>
        <div style={{ alignSelf: 'center', fontSize: 12, color: '#8E8E93', fontWeight: 500, marginBottom: 4 }}>Aujourd’hui {TIME}</div>
        {children}
        {typing && (
          <div style={{ alignSelf: 'flex-start', display: 'flex', gap: 5, padding: '13px 15px', borderRadius: skin.radius, background: skin.themBg, flexShrink: 0 }}>
            {[0, 1, 2].map(i => (
              <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} style={{ width: 7, height: 7, borderRadius: 99, background: '#8E8E93' }} />
            ))}
          </div>
        )}
      </div>

      <ChatInput skin={skin} draft={draft} />
      <Keyboard />
      <AnimatePresence>
        {sheet && (
          <motion.div key="veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.32)', zIndex: 5 }} />
        )}
        {sheet}
      </AnimatePresence>
      <IOSStatusBar tone={brand ? 'light' : 'dark'} />
    </div>
  );
}

/** Photo de profil (ou initiale). */
function Avatar({ src, size, bg, ink = '#fff', letter }: { src?: string; size: number; bg: string; ink?: string; letter: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />;
  }
  return <span style={{ width: size, height: size, borderRadius: '50%', background: bg, color: ink, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: size * 0.42, flexShrink: 0 }}>{letter}</span>;
}

function ChatBubble({ skin, text, me, ai }: { skin: Skin; text: string; me?: boolean; ai?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{ alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '78%', padding: '9px 14px', borderRadius: skin.radius, background: me ? skin.meBg : skin.themBg, color: me ? skin.meInk : '#000', fontSize: 15.5, lineHeight: 1.35, flexShrink: 0, boxShadow: !me && skin.themBg === '#fff' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none' }}
    >
      {ai && <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: skin.accent, marginBottom: 2 }}><Sparkles size={11} /> Réponse IA</span>}
      {text}
    </motion.div>
  );
}

const CHAT_BAR = 60;

function ChatInput({ skin, draft }: { skin: Skin; draft: string }) {
  const wrap: React.CSSProperties = { position: 'absolute', left: 0, right: 0, bottom: KB_H, height: CHAT_BAR, background: '#fff', padding: '0 12px', display: 'flex', alignItems: 'center', gap: 12, zIndex: 3 };
  if (skin.input === 'instagram') {
    return (
      <div style={wrap}>
        <span style={{ flex: 1, height: 46, borderRadius: 23, background: '#EFEFEF', display: 'flex', alignItems: 'center', gap: 12, padding: '0 6px', color: '#000' }}>
          <span style={{ width: 34, height: 34, borderRadius: '50%', background: skin.accent, color: '#fff', display: 'grid', placeItems: 'center' }}><Camera size={18} /></span>
          <span style={{ flex: 1, minWidth: 0, display: 'flex' }}><Draft text={draft} placeholder="Message…" color="#737373" /></span>
          <Mic size={21} strokeWidth={1.8} /><ImageIcon size={21} strokeWidth={1.8} /><Sticker size={21} strokeWidth={1.8} style={{ marginRight: 8 }} />
        </span>
      </div>
    );
  }
  if (skin.input === 'messenger') {
    const c = skin.accent;
    return (
      <div style={wrap}>
        <Plus size={24} color={c} strokeWidth={2.2} /><Camera size={23} color={c} /><ImageIcon size={23} color={c} /><Mic size={23} color={c} />
        <span style={{ flex: 1, minWidth: 0, height: 38, borderRadius: 19, background: '#F0F2F5', display: 'flex', alignItems: 'center', padding: '0 14px' }}><Draft text={draft} placeholder="Aa" color="#65676B" /></span>
        <ThumbsUp size={24} color={c} fill={c} />
      </div>
    );
  }
  return (
    <div style={{ ...wrap, borderTop: '1px solid rgba(0,0,0,0.07)' }}>
      <span style={{ flex: 1, minWidth: 0, height: 44, borderRadius: 22, border: '1px solid rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', padding: '0 16px' }}><Draft text={draft} placeholder="Écrivez un message…" color="#8E8E93" /></span>
      <span style={{ width: 44, height: 44, borderRadius: '50%', background: skin.accent, color: '#fff', display: 'grid', placeItems: 'center' }}><SendHorizontal size={19} /></span>
    </div>
  );
}

/* ═══════════════ Clavier iOS (AZERTY) ═══════════════
   Toujours ouvert, comme pendant une vraie conversation. Sur grand écran le bas du téléphone est
   coupé (clip + fondu) : seules les premières rangées restent visibles, le reste de l'histoire
   (bulles, feuilles Flow et paiement) est donc dessiné au-dessus de cette limite. */
export const KB_H = 300;
const ROWS = ['AZERTYUIOP', 'QSDFGHJKLM', "WXCVBN'"];

function Keyboard() {
  const key: React.CSSProperties = { height: 42, borderRadius: 6, background: '#fff', boxShadow: '0 1px 0 rgba(0,0,0,0.3)', display: 'grid', placeItems: 'center', fontSize: 22, color: '#000' };
  const fn: React.CSSProperties = { ...key, background: '#ABB0BA', fontSize: 15 };
  const row: React.CSSProperties = { display: 'flex', gap: 6, justifyContent: 'center' };
  return (
    <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: KB_H, background: '#D1D4DA', padding: '8px 3px 0', display: 'flex', flexDirection: 'column', gap: 11, zIndex: 3, fontFamily: SANS }}>
      {ROWS.slice(0, 2).map(r => (
        <div key={r} style={row}>{r.split('').map(c => <span key={c} style={{ ...key, flex: 1 }}>{c}</span>)}</div>
      ))}
      <div style={row}>
        <span style={{ ...fn, width: 44, flexShrink: 0 }}>⇧</span>
        <span style={{ flex: 1, display: 'flex', gap: 6, padding: '0 6px' }}>{ROWS[2].split('').map(c => <span key={c} style={{ ...key, flex: 1 }}>{c}</span>)}</span>
        <span style={{ ...fn, width: 44, flexShrink: 0 }}>⌫</span>
      </div>
      <div style={row}>
        <span style={{ ...fn, width: 92, flexShrink: 0 }}>123</span>
        <span style={{ ...key, flex: 1, fontSize: 15 }}>espace</span>
        <span style={{ ...fn, width: 92, flexShrink: 0 }}>retour</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 20px 0', color: '#50555C' }}>
        <Smile size={26} strokeWidth={1.7} />
        <Mic size={24} strokeWidth={1.7} />
      </div>
    </div>
  );
}

/** Contenu du champ de saisie : texte en cours de frappe + curseur, sinon le placeholder. */
function Draft({ text, placeholder = '', color = WA.meta }: { text: string; placeholder?: string; color?: string }) {
  return (
    <span style={{ flex: 1, minWidth: 0, fontSize: 15.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', direction: 'ltr', color: text ? '#000' : color }}>
      {text || placeholder}
      {text && <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} style={{ display: 'inline-block', width: 2, height: 19, background: WA.action, verticalAlign: -4, marginLeft: 1 }} />}
    </span>
  );
}

/* ═══════════════ Restaurant : parcours « commande à table » d'Ozirus Core ═══════════════
   Repris de app/admin/core/coreData.ts (resto_whatsapp_order) : QR de la table → accueil →
   menu (catalogue + Flow panier) → commande → paiement Mobile Money (Orange, MTN, Wave) →
   suivi en cuisine → servi → note → points fidélité.
   Un seul parcours, dessiné avec les codes de chaque plateforme (FlowTheme) : WhatsApp,
   Instagram, Messenger ou le chat du site. Réservé au vrai restaurant : hôtel et événementiel
   réutilisent ses données mais gardent le parcours générique. */
const RESTO_BUSINESS = SECTORS.find(x => x.id === 'restaurant')?.business;
const isResto = (s: Sector) => s.id === 'restaurant' && (s.business === RESTO_BUSINESS || s.business === EU_OS_BUSINESS.restaurant);

type MenuCat = 'Plats' | 'Boissons' | 'Desserts';
const MENU_CATS: MenuCat[] = ['Plats', 'Boissons', 'Desserts'];
// `price` en centimes d'euro, `xaf` en FCFA (prix de carte dans chaque devise) ; `qty` : panier de la démo animée (ce que « Lina » ajoute toute seule).
const MENU_ITEMS: { name: string; price: number; xaf: number; img: string; qty: number; cat: MenuCat }[] = [
  { name: 'Ndolé crevettes', price: 750, xaf: 5000, img: '/home/ndole-480.webp', qty: 1, cat: 'Plats' },
  { name: 'Poulet DG', price: 690, xaf: 4500, img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=240&h=240&q=70', qty: 0, cat: 'Plats' },
  { name: 'Jus de bissap', price: 150, xaf: 1000, img: 'https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=240&h=240&q=70', qty: 1, cat: 'Boissons' },
  { name: 'Jus de gingembre', price: 180, xaf: 1200, img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=240&h=240&q=70', qty: 0, cat: 'Boissons' },
  { name: 'Yaourt fraise', price: 230, xaf: 1500, img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=240&h=240&q=70', qty: 0, cat: 'Desserts' },
  { name: 'Crêpes chantilly', price: 300, xaf: 2000, img: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=240&h=240&q=70', qty: 0, cat: 'Desserts' },
];
/* Carte européenne (visiteur hors Afrique) : plats d'une brasserie, prix de carte en euros. */
const U240 = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=240&h=240&q=70`;
const MENU_ITEMS_EU: typeof MENU_ITEMS = [
  { name: 'Entrecôte frites', price: 2400, xaf: 15700, img: U240('photo-1600891964092-4316c288032e'), qty: 1, cat: 'Plats' },
  { name: 'Burger du chef', price: 1690, xaf: 11100, img: U240('photo-1568901346375-23c9450c58cd'), qty: 0, cat: 'Plats' },
  { name: 'Citronnade maison', price: 450, xaf: 3000, img: U240('photo-1556679343-c7306c1976bc'), qty: 1, cat: 'Boissons' },
  { name: 'Café', price: 250, xaf: 1600, img: U240('photo-1509042239860-f550ce710b93'), qty: 0, cat: 'Boissons' },
  { name: 'Crème brûlée', price: 750, xaf: 4900, img: U240('photo-1470124182917-cc6e71b22ecc'), qty: 0, cat: 'Desserts' },
  { name: 'Crêpes chantilly', price: 650, xaf: 4300, img: U240('photo-1587314168485-3236d6710814'), qty: 0, cat: 'Desserts' },
];
/** Carte affichée : africaine (FCFA) ou européenne (€), selon la région du visiteur. */
const useMenu = () => (useRegion() === 'world' ? MENU_ITEMS_EU : MENU_ITEMS);
// Prix en centimes d'euro (équivalents des prix FCFA d'origine, 1 € = 655,957 FCFA, arrondis comme sur une carte).
const eur = (cents: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(cents / 100);
const fcfa = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n).replace(/\u202f|\u00a0/g, ' ')} FCFA`;
/** Prix d'un plat et format des montants du menu dans la devise du visiteur (lib/currency.tsx). */
function useMenuMoney() {
  const xaf = useCurrency() === 'XAF';
  return { priceOf: (i: { price: number; xaf: number }) => (xaf ? i.xaf : i.price), fmt: (v: number) => (xaf ? fcfa(v) : eur(v)) };
}
const DEFAULT_QTY: Record<string, number> = Object.fromEntries([...MENU_ITEMS, ...MENU_ITEMS_EU].map(i => [i.name, i.qty]));

/* Panier : le visiteur peut cliquer dans le menu (onglets, + / −). Son panier est repris par les
   étapes suivantes (carte commande, paiement, plat servi) ; vide, on revient au panier de la démo. */
type Cart = { qty: Record<string, number>; touched: boolean; set: (name: string, q: number) => void };
const CartCtx = createContext<Cart>({ qty: DEFAULT_QTY, touched: false, set: () => {} });
function useOrder() {
  const { qty } = useContext(CartCtx);
  const { priceOf, fmt } = useMenuMoney();
  const menu = useMenu();
  let items = menu.filter(i => (qty[i.name] ?? 0) > 0).map(i => ({ ...i, qty: qty[i.name] }));
  if (!items.length) items = menu.filter(i => i.qty);
  return { items, total: items.reduce((n, i) => n + priceOf(i) * i.qty, 0), count: items.reduce((n, i) => n + i.qty, 0), fmt, priceOf };
}
const TABLE = 'Table 7';
const EASE = [0.22, 1, 0.36, 1] as const;

type FlowTheme = { kind: 'wa' | 'chat'; accent: string; soft: string; meta: string; meBg: string; meInk: string; themBg: string; radius: number };
const WA_THEME: FlowTheme = { kind: 'wa', accent: WA.action, soft: '#E7F8F2', meta: WA.meta, meBg: WA.out, meInk: WA.ink, themBg: '#fff', radius: 8 };
const chatTheme = (k: Skin): FlowTheme => ({ kind: 'chat', accent: k.accent, soft: k.accent + '14', meta: '#737373', meBg: k.meBg, meInk: k.meInk, themBg: k.themBg, radius: k.radius });
const ThemeCtx = createContext<FlowTheme>(WA_THEME);

function RestoFlow(props: PhoneProps & { skin?: Skin }) {
  const { sector, channel, step, last, skin } = props;
  const theme = skin ? chatTheme(skin) : WA_THEME;
  const key = `${step}-${channel}-${sector.id}`;
  const first = sector.thread.name.split(' ')[0];
  const order = useOrder();
  const world = useRegion() === 'world';
  const avatar = world ? U240('photo-1600891964092-4316c288032e') : '/home/ndole-96.webp';
  const a = useStage(step === 0 ? [700, 1800, 2700, 3800, 5000] : [], key);
  const b = useStage(step === 1 ? [500, 1300, 2300, 3700, 4700, 5600] : [], key);
  const c = useStage(step === last ? [500, 1400, 2300, 3300] : [], key);
  const d0 = step > 0;
  const d1 = step > 1;
  const st = {
    welcome: d0 || a >= 1,
    askMenu: d0 || a >= 2,
    catalog: d0 || a >= 3,
    menuOpen: step === 0 && a >= 4,
    added: a >= 5,
    cart: step >= 1 && (d1 || b >= 1),
    order: step >= 1 && (d1 || b >= 2),
    payOpen: step === 1 && b >= 3 && b < 5,
    paid: d1 || b >= 4,
    tracker: step >= 1 && (d1 || b >= 5),
    kitchen: d1 || b >= 6,
    served: step === last && c >= 1,
    rating: step === last && c >= 2,
    stars: step === last && c >= 3,
    points: step === last && c >= 4,
  };
  const typing = (step === 0 && (a === 0 || a === 2)) || (step === 1 && b === 1) || (step === last && (c === 0 || c === 1 || c === 3));
  const sheet = st.menuOpen ? <MenuSheet key="menu" sector={sector} added={st.added} /> : st.payOpen ? <PaySheet key="pay" success={st.paid} /> : null;

  const body = (
    <>
      {step === 0 && <SysChip>📷 QR code scanné · {TABLE}</SysChip>}
      {step === 0 && <RBubble me text={`Bonjour ! Je suis à la ${TABLE.toLowerCase()} 👋`} />}
      {step === 0 && st.welcome && (
        <RBubble replies={['Voir le menu', 'Appeler un serveur']}>
          Bienvenue chez <b>{sector.business}</b> {world ? '✨' : '🌴'} Je suis Lina : je prends votre commande, sans attendre le serveur.
        </RBubble>
      )}
      {step === 0 && st.askMenu && <RBubble me text="Voir le menu" />}
      {step === 0 && st.catalog && <Catalog />}

      {step === 1 && st.cart && <RBubble me text={`🛒 ${order.count} article${order.count > 1 ? 's' : ''} · ${order.fmt(order.total)}`} />}
      {step === 1 && st.order && <OrderCard paid={st.paid} />}
      {step >= 1 && step < last && st.tracker && <Tracker done={st.kitchen ? 2 : 1} />}

      {step === last && st.served && <Served first={first} />}
      {step === last && st.rating && <Rating filled={st.stars} />}
      {step === last && st.points && <Points />}
    </>
  );

  return (
    <ThemeCtx.Provider value={theme}>
      {skin ? (
        <ChatShell sector={sector} channel={channel} skin={skin} typing={typing} draft="" sheet={sheet} avatar={avatar}>{body}</ChatShell>
      ) : (
        <WaShell sector={sector} typing={typing} draft="" sheet={sheet} avatar={avatar}>{body}</WaShell>
      )}
    </ThemeCtx.Provider>
  );
}

/** Ligne système (QR scanné…) : bulle jaune WhatsApp, texte gris centré ailleurs. */
function SysChip({ children }: { children: React.ReactNode }) {
  const t = useContext(ThemeCtx);
  return t.kind === 'wa' ? (
    <span style={{ alignSelf: 'center', background: '#FFEECD', color: '#54656F', fontSize: 12.5, padding: '5px 11px', borderRadius: 8, marginBottom: 4, flexShrink: 0 }}>{children}</span>
  ) : (
    <span style={{ alignSelf: 'center', color: t.meta, fontSize: 12.5, marginBottom: 4, flexShrink: 0 }}>{children}</span>
  );
}

/** Bulle de texte + réponses rapides, au style de la plateforme. */
function RBubble({ me, text, replies, children }: { me?: boolean; text?: string; replies?: string[]; children?: React.ReactNode }) {
  const t = useContext(ThemeCtx);
  if (t.kind === 'wa') return <WaBubble me={me} text={text} replies={replies}>{children}</WaBubble>;
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: EASE }}
        style={{ alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '78%', padding: '9px 14px', borderRadius: t.radius, background: me ? t.meBg : t.themBg, color: me ? t.meInk : '#000', fontSize: 15.5, lineHeight: 1.35, flexShrink: 0, boxShadow: !me && t.themBg === '#fff' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none' }}
      >
        {children ?? text}
      </motion.div>
      {replies && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} style={{ alignSelf: 'flex-end', display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 6, flexShrink: 0 }}>
          {replies.map(r => (
            <span key={r} style={{ padding: '7px 14px', borderRadius: 99, border: `1.5px solid ${t.accent}`, color: t.accent, background: '#fff', fontSize: 14, fontWeight: 600 }}>{r}</span>
          ))}
        </motion.div>
      )}
    </>
  );
}

type Action = [React.ComponentType<{ size?: number; strokeWidth?: number }>, string, boolean?];

/** Carte riche (message interactif) : média, contenu, boutons d'action. */
function RCard({ media, actions, width = '84%', children }: { media?: React.ReactNode; actions?: Action[]; width?: string; children: React.ReactNode }) {
  const t = useContext(ThemeCtx);
  const wa = t.kind === 'wa';
  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4, ease: EASE }} style={{ alignSelf: 'flex-start', width, position: 'relative', flexShrink: 0 }}>
      {wa && <Tail />}
      <div style={{ background: '#fff', borderRadius: wa ? 8 : 18, borderTopLeftRadius: wa ? 0 : 18, boxShadow: wa ? '0 1px 0.5px rgba(11,20,26,0.13)' : '0 1px 2px rgba(0,0,0,0.04)', border: wa ? 'none' : '1px solid #E4E4E7', overflow: 'hidden' }}>
        {media && <div style={{ margin: wa ? 3 : 0, borderRadius: wa ? 6 : 0, overflow: 'hidden' }}>{media}</div>}
        <div style={{ padding: wa ? '8px 10px 8px' : '11px 14px 12px', fontSize: 15, lineHeight: 1.35 }}>
          {children}
          {wa && <span style={{ display: 'block', textAlign: 'right', fontSize: 11, color: WA.meta, marginTop: 2 }}>{TIME}</span>}
        </div>
        {actions?.map(([Icon, label, primary]) => (
          <div key={label} style={{ borderTop: primary ? 'none' : '1px solid rgba(0,0,0,0.08)', margin: primary ? '0 10px 10px' : 0, height: primary ? 42 : 40, borderRadius: primary ? (wa ? 8 : 12) : 0, background: primary ? t.accent : 'transparent', color: primary ? '#fff' : t.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, fontSize: 15, fontWeight: 600 }}>
            <Icon size={17} strokeWidth={2} /> {label}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

const Img = ({ src, h, r = 0 }: { src: string; h: number | string; r?: number }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" style={{ display: 'block', width: '100%', height: h, objectFit: 'cover', borderRadius: r }} />
);

/** Catalogue « Menu du jour » : mosaïque de photos + bouton. */
function Catalog() {
  const { priceOf, fmt } = useMenuMoney();
  const MENU_ITEMS = useMenu();
  const t = useContext(ThemeCtx);
  return (
    <RCard
      actions={[[ShoppingBag, 'Voir le menu']]}
      media={
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gridTemplateRows: '1fr 1fr', gap: 2, height: 118 }}>
          <div style={{ gridRow: '1 / 3' }}><Img src={MENU_ITEMS[0].img} h="100%" /></div>
          <Img src={MENU_ITEMS[1].img} h="100%" />
          <Img src={MENU_ITEMS[2].img} h="100%" />
        </div>
      }
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <b style={{ fontSize: 16 }}>Menu du jour</b>
        <span style={{ fontSize: 12.5, color: t.meta, whiteSpace: 'nowrap' }}>dès {fmt(Math.min(...MENU_ITEMS.map(priceOf)))}</span>
      </div>
      <span style={{ display: 'block', fontSize: 13.5, color: t.meta }}>8 plats · 6 boissons · servi à table</span>
    </RCard>
  );
}

/** En-tête des feuilles : WhatsApp Flow, ou page web intégrée (Messenger, Instagram, site). */
function FlowHead({ title }: { title: string }) {
  const t = useContext(ThemeCtx);
  if (t.kind === 'wa') return <SheetHead title={title} />;
  return (
    <div style={{ height: 56, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
      <X size={22} />
      <span style={{ lineHeight: 1.2, flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 15.5, fontWeight: 600 }}>{title}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: t.meta }}><Lock size={10} /> ozirus.app · paiement sécurisé</span>
      </span>
      <Ellipsis size={22} />
    </div>
  );
}

/** Menu (Flow) : table, catégories, plats en cartes photo, barre panier. Cliquable par le visiteur :
 *  un onglet fait défiler le menu jusqu'à sa catégorie, + / − sur chaque plat, la barre panier suit.
 *  Le défilement est uniquement piloté par les onglets (overflow masqué) : la molette garde la main
 *  sur la pagination de la page. */
function MenuSheet({ sector, added }: { sector: Sector; added: boolean }) {
  const t = useContext(ThemeCtx);
  const cart = useContext(CartCtx);
  const { priceOf, fmt } = useMenuMoney();
  const MENU_ITEMS = useMenu();
  const [cat, setCat] = useState<MenuCat>('Plats');
  const listRef = useRef<HTMLDivElement>(null);
  const goCat = (c: MenuCat) => {
    setCat(c);
    const list = listRef.current;
    const sec = list?.querySelector<HTMLElement>(`[data-cat="${c}"]`);
    // offsetTop est relatif à la liste (position: relative) ; 12 = son padding haut
    if (list && sec) list.scrollTo({ top: sec.offsetTop - 12, behavior: 'smooth' });
  };
  // avant que la démo n'ajoute les plats (et tant que le visiteur n'a rien touché) : panier vide
  const shown = added || cart.touched;
  const qtyOf = (name: string) => (shown ? cart.qty[name] ?? 0 : 0);
  const count = MENU_ITEMS.reduce((n, i) => n + qtyOf(i.name), 0);
  const total = MENU_ITEMS.reduce((n, i) => n + qtyOf(i.name) * priceOf(i), 0);
  const bump = (name: string, d: number) => cart.set(name, qtyOf(name) + d);
  const btn: React.CSSProperties = { border: 'none', background: 'none', color: 'inherit', padding: 0, display: 'grid', placeItems: 'center', cursor: 'pointer', font: 'inherit' };
  return (
    <motion.div {...sheetMotion} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: SAFE_TOP + 10, background: '#fff', borderRadius: '14px 14px 0 0', zIndex: 6, display: 'flex', flexDirection: 'column' }}>
      <FlowHead title={sector.business} />
      <div style={{ padding: '12px 16px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 99, background: t.soft, color: t.accent, fontSize: 13, fontWeight: 600 }}><Armchair size={14} /> {TABLE} · sur place</span>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: t.meta }}><Clock3 size={13} /> ~15 min</span>
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em' }}>Menu du jour</div>
        <div style={{ display: 'flex', gap: 6 }} role="tablist" aria-label="Catégories du menu">
          {MENU_CATS.map(c => (
            <button key={c} type="button" role="tab" aria-selected={c === cat} onClick={() => goCat(c)} style={{ ...btn, display: 'inline-block', padding: '6px 13px', borderRadius: 99, fontSize: 13.5, fontWeight: 600, background: c === cat ? '#111B21' : '#F0F2F5', color: c === cat ? '#fff' : '#3B4A54', transition: 'background .2s, color .2s' }}>{c}</button>
          ))}
        </div>
      </div>
      {/* hauteur de deux rangées de plats : la barre panier reste juste dessous, dans la partie visible du téléphone */}
      <div ref={listRef} style={{ position: 'relative', height: 330, overflow: 'hidden', padding: '12px 16px 0' }}>
        {MENU_CATS.map(c => (
          <div key={c} data-cat={c} style={{ paddingBottom: 14 }}>
            {c !== 'Plats' && <div style={{ fontSize: 15, fontWeight: 700, margin: '2px 0 10px' }}>{c}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {MENU_ITEMS.filter(i => i.cat === c).map(i => {
                const q = qtyOf(i.name);
                return (
                  <div key={i.name}>
                    <div style={{ position: 'relative' }}>
                      <Img src={i.img} h={100} r={12} />
                      <span style={{ position: 'absolute', right: 6, bottom: 6 }}>
                        {q ? (
                          <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }} style={{ display: 'flex', alignItems: 'center', gap: 9, height: 30, padding: '0 8px', borderRadius: 15, background: t.accent, color: '#fff', fontSize: 14, fontWeight: 700, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
                            <button type="button" aria-label={`Retirer un ${i.name}`} onClick={() => bump(i.name, -1)} style={btn}><Minus size={13} strokeWidth={3} /></button>
                            {q}
                            <button type="button" aria-label={`Ajouter un ${i.name}`} onClick={() => bump(i.name, 1)} style={btn}><Plus size={13} strokeWidth={3} /></button>
                          </motion.span>
                        ) : (
                          <button type="button" aria-label={`Ajouter ${i.name}`} onClick={() => bump(i.name, 1)} style={{ ...btn, width: 30, height: 30, borderRadius: '50%', background: '#fff', color: t.accent, boxShadow: '0 2px 8px rgba(0,0,0,0.18)' }}><Plus size={17} strokeWidth={2.6} /></button>
                        )}
                      </span>
                    </div>
                    <div style={{ fontSize: 14.5, fontWeight: 600, marginTop: 6 }}>{i.name}</div>
                    <div style={{ fontSize: 13.5, color: t.meta }}>{fmt(priceOf(i))}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {/* marge de fin : la dernière catégorie peut remonter en haut de la liste */}
        <div aria-hidden style={{ height: 200 }} />
      </div>
      <div style={{ padding: '6px 16px 0', background: '#fff' }}>
        <div style={{ height: 52, borderRadius: 14, background: count ? t.accent : '#C7CED3', color: '#fff', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', fontSize: 15.5, fontWeight: 600, transition: 'background .3s' }}>
          {count ? (
            <>
              <span style={{ minWidth: 26, height: 26, borderRadius: 8, background: 'rgba(255,255,255,0.25)', display: 'grid', placeItems: 'center', fontSize: 14 }}>{count}</span>
              Voir le panier
              <span style={{ marginLeft: 'auto' }}>{fmt(total)}</span>
            </>
          ) : (
            <span style={{ margin: '0 auto' }}>Ajoutez vos plats</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/** Commande récapitulée : vignettes, total, statut, bouton de paiement. */
function OrderCard({ paid }: { paid: boolean }) {
  const t = useContext(ThemeCtx);
  const { items: ORDERED, total: ORDER_TOTAL, fmt, priceOf } = useOrder();
  return (
    <RCard actions={[paid ? [Receipt, 'Voir le reçu'] : [Wallet, `Payer ${fmt(ORDER_TOTAL)}`, true]]}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <b>Commande #LP-1847</b>
        <span style={{ marginLeft: 'auto', fontSize: 11.5, fontWeight: 700, padding: '3px 8px', borderRadius: 99, background: paid ? '#DCFCE7' : '#FEF3C7', color: paid ? '#15803D' : '#B45309', transition: 'all .3s' }}>{paid ? 'Payée' : 'À payer'}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, margin: '9px 0' }}>
        {ORDERED.map(i => (
          <div key={i.name} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 14.5 }}>
            <span style={{ width: 34, flexShrink: 0 }}><Img src={i.img} h={34} r={7} /></span>
            <span style={{ flex: 1 }}>{i.qty}× {i.name}</span>
            <span style={{ fontWeight: 600 }}>{fmt(priceOf(i) * i.qty)}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px dashed rgba(0,0,0,0.15)', fontWeight: 700, fontSize: 16 }}>
        <span>Total</span><span>{fmt(ORDER_TOTAL)}</span>
      </div>
      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: t.meta, marginTop: 3 }}><Armchair size={12} /> {TABLE} · prêt en ~15 min</span>
    </RCard>
  );
}

/** Paiement Mobile Money : récapitulatif, moyens (Orange Money, MTN MoMo, Wave), succès. */
function PaySheet({ success }: { success: boolean }) {
  const t = useContext(ThemeCtx);
  const { items: ORDERED, total: ORDER_TOTAL, count, fmt } = useOrder();
  const pay = usePayLabels();
  const methods = pay.methods;
  return (
    <motion.div {...sheetMotion} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 200, background: '#fff', borderRadius: '14px 14px 0 0', zIndex: 6 }}>
      <FlowHead title="Paiement" />
      <AnimatePresence mode="wait" initial={false}>
        {success ? (
          <motion.div key="ok" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, paddingTop: 54 }}>
            <span style={{ position: 'relative', width: 72, height: 72, display: 'grid', placeItems: 'center' }}>
              <motion.span initial={{ scale: 0.6, opacity: 0.6 }} animate={{ scale: 1.6, opacity: 0 }} transition={{ duration: 0.9 }} style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: t.accent }} />
              <span style={{ width: 72, height: 72, borderRadius: '50%', background: t.accent, color: '#fff', display: 'grid', placeItems: 'center' }}><Check size={38} strokeWidth={3} /></span>
            </span>
            <span style={{ fontSize: 21, fontWeight: 700, marginTop: 6 }}>Paiement réussi</span>
            <span style={{ fontSize: 14, color: t.meta }}>{fmt(ORDER_TOTAL)} · {pay.name}</span>
            <span style={{ fontSize: 12.5, color: t.meta }}>Reçu {pay.receipt} · commande envoyée en cuisine</span>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0 }} style={{ padding: '14px 18px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, background: '#F5F6F7' }}>
              <span style={{ display: 'flex' }}>
                {ORDERED.map((i, k) => <span key={i.name} style={{ width: 34, marginLeft: k ? -10 : 0, border: '2px solid #F5F6F7', borderRadius: 9 }}><Img src={i.img} h={30} r={7} /></span>)}
              </span>
              <span style={{ fontSize: 13, color: t.meta, flex: 1 }}>{count} article{count > 1 ? 's' : ''} · {TABLE}</span>
              <span style={{ fontFamily: DISPLAY, fontSize: 20, fontWeight: 600 }}>{fmt(ORDER_TOTAL)}</span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: t.meta, marginTop: 4 }}>Payer avec</div>
            {methods.map(([m, abbr, bg, ink, sel]) => (
              <div key={m} style={{ height: 50, borderRadius: 12, border: `1.5px solid ${sel ? t.accent : 'rgba(0,0,0,0.1)'}`, background: sel ? t.soft : '#fff', display: 'flex', alignItems: 'center', gap: 11, padding: '0 12px', fontSize: 15, fontWeight: 500 }}>
                <span style={{ minWidth: 34, height: 26, padding: '0 5px', borderRadius: 7, background: bg, color: ink, display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 800 }}>{abbr}</span>
                <span style={{ flex: 1 }}>{m}</span>
                <span style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${sel ? t.accent : '#C5CDD1'}`, display: 'grid', placeItems: 'center' }}>
                  {sel && <span style={{ width: 10, height: 10, borderRadius: '50%', background: t.accent }} />}
                </span>
              </div>
            ))}
            <motion.div animate={{ scale: [1, 0.97, 1] }} transition={{ duration: 0.3, delay: 1 }} style={{ marginTop: 6, height: 50, borderRadius: 14, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 16, fontWeight: 600 }}>
              <Lock size={15} /> Payer {fmt(ORDER_TOTAL)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** Moyens de paiement du parcours resto : Mobile Money en Afrique, carte / Apple Pay ailleurs. */
function usePayLabels() {
  const world = useRegion() === 'world';
  const methods: [string, string, string, string, boolean][] = world
    ? [['Carte bancaire', 'CB', '#1A1F71', '#fff', true], ['Apple Pay', 'Pay', '#000', '#fff', false], ['Google Pay', 'G', '#fff', '#1A73E8', false]]
    : [['Orange Money', 'OM', '#FF7900', '#fff', true], ['MTN MoMo', 'MoMo', '#FFCC00', '#000', false], ['Wave', 'W', '#1DC4FF', '#fff', false]];
  return world ? { methods, name: 'carte bancaire', receipt: '#CB-72841' } : { methods, name: 'Orange Money', receipt: '#OM-72841' };
}

/** Suivi de commande : temps restant, étapes illustrées, reçu. */
function Tracker({ done }: { done: number }) {
  const pay = usePayLabels();
  const t = useContext(ThemeCtx);
  const steps: [React.ComponentType<{ size?: number; strokeWidth?: number }>, string][] = [[Wallet, 'Payée'], [ChefHat, 'Cuisine'], [Flame, 'Préparation'], [UtensilsCrossed, 'Servie']];
  return (
    <RCard>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 38, height: 38, borderRadius: 12, background: t.soft, color: t.accent, display: 'grid', placeItems: 'center' }}><ChefHat size={20} /></span>
        <span style={{ flex: 1, lineHeight: 1.2 }}>
          <b style={{ display: 'block', fontSize: 15.5 }}>{done >= 2 ? 'En préparation' : 'Envoyée en cuisine'}</b>
          <span style={{ fontSize: 12.5, color: t.meta }}>Commande #LP-1847 · {TABLE}</span>
        </span>
        <span style={{ textAlign: 'right', lineHeight: 1.1 }}>
          <b style={{ display: 'block', fontFamily: DISPLAY, fontSize: 22, color: t.accent }}>12</b>
          <span style={{ fontSize: 11, color: t.meta }}>min</span>
        </span>
      </div>
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', margin: '14px 4px 4px' }}>
        <span style={{ position: 'absolute', left: 14, right: 14, top: 13, height: 3, borderRadius: 3, background: '#E2E6E8' }} />
        <motion.span initial={false} animate={{ width: `calc(${(Math.min(done, 3) / 3) * 100}% - 28px)` }} transition={{ duration: 0.6 }} style={{ position: 'absolute', left: 14, top: 13, height: 3, borderRadius: 3, background: t.accent }} />
        {steps.map(([Icon, label], i) => {
          const ok = i < done;
          const now = i === done;
          return (
            <span key={label} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 58 }}>
              <span style={{ width: 29, height: 29, borderRadius: '50%', display: 'grid', placeItems: 'center', background: ok ? t.accent : '#fff', color: ok ? '#fff' : now ? t.accent : '#A6B0B5', border: ok ? 'none' : `2px solid ${now ? t.accent : '#E2E6E8'}` }}>
                {now ? <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ display: 'grid' }}><Icon size={14} strokeWidth={2.4} /></motion.span> : <Icon size={14} strokeWidth={2.4} />}
              </span>
              <span style={{ fontSize: 11, fontWeight: ok || now ? 600 : 500, color: ok || now ? '#111' : t.meta }}>{label}</span>
            </span>
          );
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(0,0,0,0.07)', fontSize: 12.5, color: t.meta }}>
        <Receipt size={13} /> Reçu {pay.receipt} · payé par {pay.name}
      </div>
    </RCard>
  );
}

/** Plat servi : photo et mot de la maison. */
function Served({ first }: { first: string }) {
  const t = useContext(ThemeCtx);
  const { items } = useOrder();
  const names = items.map(i => i.name).join(' · ');
  return (
    <RCard media={<Img src={items[0].img} h={104} />}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <b>Servi à la {TABLE.toLowerCase()}</b>
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#15803D' }}><Check size={13} strokeWidth={3} /> 12 min</span>
      </div>
      <span style={{ display: 'block', fontSize: 13.5, color: t.meta }}>{names.charAt(0) + names.slice(1).toLowerCase()}. Bon appétit, {first} !</span>
    </RCard>
  );
}

/** Note du repas : les étoiles se remplissent quand le client répond. */
function Rating({ filled }: { filled: boolean }) {
  const t = useContext(ThemeCtx);
  return (
    <RCard>
      <b>Comment était votre repas ?</b>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
        {[0, 1, 2, 3, 4].map(i => (
          <motion.span key={i} initial={false} animate={filled ? { scale: [1, 1.3, 1] } : { scale: 1 }} transition={{ duration: 0.35, delay: filled ? i * 0.12 : 0 }} style={{ display: 'grid' }}>
            <Star size={30} strokeWidth={1.6} color={filled ? '#F5B301' : '#C5CDD1'} fill={filled ? '#F5B301' : 'none'} style={{ transition: `all .2s ${filled ? i * 0.12 : 0}s` }} />
          </motion.span>
        ))}
        <AnimatePresence>{filled && <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }} style={{ marginLeft: 4, fontSize: 14, fontWeight: 700, color: t.accent }}>Excellent !</motion.span>}</AnimatePresence>
      </div>
    </RCard>
  );
}

/** Points fidélité : crédit, jauge jusqu'au dessert offert, avis Google. */
function Points() {
  const t = useContext(ThemeCtx);
  return (
    <RCard actions={[[Star, 'Laisser un avis Google']]}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 38, height: 38, borderRadius: 12, background: '#FEF3C7', display: 'grid', placeItems: 'center', fontSize: 19 }}>🎁</span>
        <span style={{ lineHeight: 1.2 }}>
          <b style={{ display: 'block', fontFamily: DISPLAY, fontSize: 20, color: t.accent }}>+60 points</b>
          <span style={{ fontSize: 12.5, color: t.meta }}>Merci pour votre avis !</span>
        </span>
        <span style={{ marginLeft: 'auto', fontSize: 13, color: t.meta }}><b style={{ color: '#111' }}>180</b> / 200</span>
      </div>
      <span style={{ display: 'block', height: 8, borderRadius: 9, background: '#EEF0F2', marginTop: 10, overflow: 'hidden' }}>
        <motion.span initial={{ width: '60%' }} animate={{ width: '90%' }} transition={{ duration: 0.9, delay: 0.25, ease: EASE }} style={{ display: 'block', height: '100%', background: t.accent, borderRadius: 9 }} />
      </span>
      <span style={{ display: 'block', fontSize: 13.5, marginTop: 7 }}>Encore <b>20 points</b> : dessert offert 🍰</span>
    </RCard>
  );
}
