'use client';

// IA LEVERAGE — landing de formation.ozirus.agency (route /formation-ia).
// Design d'origine de la page conservé (blanc & rouge, Clash Display, animations framer-motion,
// avant/après en 3D, escalier isométrique, kit en 3D, sceau tournant, bandeaux rouges) ;
// seul le contenu change : mini-produit à 50 000 FCFA, 7 jours en vidéos enregistrées (mises à jour 1 an), skills réutilisables,
// méthode = harness engineering (contexte, instructions, skills, vérification, boucle d'amélioration).
// Inscription gratuite SUR LE SITE (WaitlistForm → /api/formation/waitlist) : tous les CTA
// mènent à #inscription. Rien d'inventé : ni témoignage, ni revenu, ni nombre d'inscrits. Aucune date, promo ni
// compte à rebours sur la page (demande explicite du 30/12/2026).
// Pas de coaching de groupe ni de limite de places (vidéos enregistrées).
// Hero = espace VSL (`VSL` de lib/formation/waitlist.ts) : cadre « bientôt en ligne » tant que `VSL.src` est vide.
import CookieSettingsLink from '@/components/CookieSettingsLink';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion, animate, AnimatePresence, MotionConfig, useInView, useMotionValue, useMotionValueEvent, useReducedMotion,
  useScroll, useSpring, useTransform,
} from 'framer-motion';
import {
  ArrowRight, CheckCircle2, Package, Briefcase, Lightbulb, Wallet, Gauge, Wifi, Check, ChevronDown, Sparkles, Layers, FileText, X, Flag,
  Wrench, Smartphone, Lock, ShieldCheck, BookOpenCheck, RefreshCw,
  Clock, Play,
} from 'lucide-react';
import { useMainSiteHref } from '@/lib/useMainSiteHref';
import { OFFER, VSL } from '@/lib/formation/waitlist';
import WaitlistForm from './WaitlistForm';
import './formation.css';

const JOIN = '#inscription';
// Même formatage manuel que /mvp : l'espace insécable d'Intl diffère entre Node et le navigateur.
const frNum = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/* ─── tokens (blanc & rouge) ────────────────────────── */
const BG = '#FFFFFF';
const SOFT = '#FFF6F7';
const SURFACE = '#FAF7F7';
const LINE = '#EFE4E5';
const INK = '#140A0C';
const MUTED = '#5F5658';
const FAINT = '#9A9193';
const RED = '#E5132B';
const RED_HI = '#FF3B4E';
const RED_DEEP = '#B30F22';
const RED_TINT = '#FDECEE';
const DISPLAY = 'var(--font-display-loaded), Clash Display, sans-serif';
// Police d'interface du design system, via la variable posée par next/font (app/layout.tsx).
const SANS = 'var(--font-sans-loaded), DM Sans, sans-serif';
// Nom de la formation dans le header : calligraphie chargée par app/formation-ia/layout.tsx.
const BRAND = 'var(--font-brand-loaded), cursive';
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const CARD_SHADOW = '0 1px 2px rgba(20,10,12,0.04), 0 18px 40px -18px rgba(20,10,12,0.14)';

const upView = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay, ease: EASE },
});

/* ─── données ───────────────────────────────────────── */
// Le système que l'on construit pendant les 7 jours (harness engineering, expliqué simplement).
const SYSTEM = [
  { icon: BookOpenCheck, t: 'Contexte métier', h: 'mémoire', s: 'Ton métier, tes clients, ton style, tes exemples : l’IA sait pour qui elle travaille.', ex: 'Ta filière, ton poste ou ton activité ; tes clients ; trois exemples de ton travail.' },
  { icon: FileText, t: 'Instructions', h: 'system prompt', s: 'Ta façon de faire, écrite noir sur blanc : étapes, format, ce qu’il ne faut jamais faire.', ex: 'Une page maximum, ton direct, toujours un exemple chiffré.' },
  { icon: Wrench, t: 'Outils & skills', h: 'skills', s: 'Une tâche que tu sais faire, emballée pour que l’IA la refasse proprement à la demande.', ex: 'Rapport, réponse client, fiche de révision, script vidéo : ce que tu refais souvent.' },
  { icon: ShieldCheck, t: 'Vérification', h: 'évals', s: 'L’IA peut se tromper avec assurance. Une grille de contrôle avant de livrer quoi que ce soit.', ex: 'Chiffres recalculés, sources vérifiées, tout relu avant d’envoyer.' },
  { icon: RefreshCw, t: 'Amélioration', h: 'boucle de feedback', s: 'Un résultat raté corrige le système (contexte, instruction ou skill), pas seulement la réponse du jour.', ex: 'Trop long ? « 120 mots maximum » ajouté au skill, une fois pour toutes.' },
];


// Une marche de l'escalier = un jour. `deliverable` = ce que l'on a entre les mains en fin de journée.
const DAYS = [
  { n: 1, theme: 'Ton point de départ', piece: 'Compétence', desc: 'Tu choisis une compétence que tu maîtrises déjà et un problème que d’autres ont besoin de résoudre. On part de ce que tu sais faire, pas de l’outil.', deliverable: 'Ta fiche « compétence → problème → pour qui ».' },
  { n: 2, theme: 'Le contexte métier', piece: 'Contexte', desc: 'Avec un modèle guidé, tu rédiges le dossier qui présente ton métier à l’IA : public, vocabulaire, exemples, ton.', deliverable: 'Ton fichier de contexte réutilisable.' },
  { n: 3, theme: 'Les instructions', piece: 'Instructions', desc: 'Tu écris ta façon de travailler : étapes, format de sortie, règles. Tu compares le résultat avant et après.', deliverable: 'Les instructions de ton assistant IA.' },
  { n: 4, theme: 'Tes premiers skills', piece: 'Skills', desc: 'Tu transformes trois tâches répétitives de ton métier en skills que tu relances à la demande.', deliverable: 'Trois skills testés sur de vrais cas.' },
  { n: 5, theme: 'La vérification', piece: 'Vérification', desc: 'Tu construis ta grille de contrôle et tu apprends à repérer les erreurs typiques de l’IA avant qu’un client ne les voie.', deliverable: 'Ta grille de vérification.' },
  { n: 6, theme: 'Ta première offre', piece: 'Offre', desc: 'Tu emballes ce que ton système sait faire en une offre simple : pour qui, quel résultat, quel délai, quel prix de départ, et un message pour la présenter.', deliverable: 'Ta fiche d’offre et ton message de présentation.' },
  { n: 7, theme: 'Tester et améliorer', piece: 'Amélioration', desc: 'Tu fais tourner ton système sur un cas réel, tu corriges ce qui coince et tu le gardes pour la suite.', deliverable: 'Ton système IA v1 et ton plan pour les 30 jours suivants.' },
];

const FAQS = [
  { q: 'Je débute complètement avec l’IA. C’est pour moi ?', a: 'Oui. On part de zéro : ce qu’est un assistant IA, comment lui parler, puis comment construire ton système pas à pas. Il faut savoir lire, écrire et utiliser un téléphone ou un ordinateur. Aucune ligne de code n’est demandée.' },
  { q: 'Combien vais-je gagner ?', a: 'Personne d’honnête ne peut te le promettre, et nous ne le faisons pas. Ce que tu as à la fin : des compétences, un système IA qui connaît ton métier et une première offre de service prête à présenter. Ce que ça te rapporte dépend ensuite de ton marché, de ton offre et de ce que tu fais après la formation.' },
  { q: 'Puis-je tout faire avec mon téléphone ?', a: 'Vidéos, exercices et assistant IA : oui. Rédiger un long fichier de contexte est plus confortable sur ordinateur, mais faisable au téléphone. Les outils sont des assistants IA grand public, avec une version gratuite pour démarrer.' },
  { q: 'Quand commence la formation ?', a: 'Tu peux commencer dès que ton paiement est confirmé. Le parcours est prévu en 7 jours, mais tu avances à ton rythme. Après ton inscription, on te contacte par e-mail ou WhatsApp pour le paiement et l’activation immédiate de ton accès.' },
  { q: 'Quand et comment je paie ?', a: `Rien aujourd’hui. Tu paies seulement à l’activation de ton accès : ${OFFER.priceLabel}.` },
  { q: 'Ce sont des vidéos en direct ?', a: `Non : des vidéos enregistrées, que tu regardes quand tu veux, autant de fois que tu veux. Elles sont mises à jour pendant ${OFFER.updatesMonths} mois, quand les outils IA évoluent. Pas de coaching de groupe ni individuel.` },
  { q: 'Combien de temps par jour ?', a: 'Une leçon courte et un exercice par jour, pensés pour le téléphone : compatible avec des cours, un emploi ou une activité. Si tu proposes un service à côté d’un emploi, vérifie ton contrat (exclusivité, non-concurrence).' },
];

/* ─── utilitaires ───────────────────────────────────── */
// Texte révélé mot à mot (montée + flou). `inView` : au défilement ; sinon dès le chargement.
function Words({ text, delay = 0, stagger = 0.05, inView = false }: { text: string; delay?: number; stagger?: number; inView?: boolean }) {
  const words = text.split(' ');
  const shown = { opacity: 1, y: 0, filter: 'blur(0px)' };
  return (
    <>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <motion.span
            style={{ display: 'inline-block' }}
            initial={{ opacity: 0, y: '0.45em', filter: 'blur(8px)' }}
            {...(inView ? { whileInView: shown, viewport: { once: true, margin: '-40px' } } : { animate: shown })}
            transition={{ duration: 0.6, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  );
}

// Nombre qui défile jusqu'à `value` quand il entre à l'écran (ressort).
function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(spring, v => frNum(v));
  useEffect(() => {
    if (!inView) return;
    if (reduce) { mv.jump(value); spring.jump(value); } else mv.set(value);
  }, [inView, value, reduce, mv, spring]);
  return <motion.span ref={ref} style={{ fontVariantNumeric: 'tabular-nums' }}>{text}</motion.span>;
}

function useIsMobile(query = '(max-width: 720px)') {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return mobile;
}

// Bouton principal : mène toujours à l'inscription sur la page (plus de WhatsApp).
// Une seule taille de bouton sur toute la page (même gabarit que le bouton du formulaire, .ial-btn).
function CtaButton({ children, href = JOIN }: { children: React.ReactNode; href?: string }) {
  return (
    <motion.a
      href={href}
      whileHover={{ scale: 1.02, boxShadow: '0 18px 44px rgba(229,19,43,0.38)' }}
      whileTap={{ scale: 0.98 }}
      style={{
        position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        padding: '14px 26px', borderRadius: 12, overflow: 'hidden',
        background: `linear-gradient(135deg, ${RED_HI} 0%, ${RED} 60%, ${RED_DEEP} 100%)`,
        color: '#fff', fontSize: 15.5, fontWeight: 700, textDecoration: 'none',
        boxShadow: '0 10px 30px rgba(229,19,43,0.28), inset 0 1px 0 rgba(255,255,255,0.25)',
      }}
    >
      <motion.span
        aria-hidden
        animate={{ left: ['-60%', '160%'] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'linear', repeatDelay: 1.4 }}
        style={{ position: 'absolute', top: 0, width: '40%', height: '100%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }}
      />
      <span style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>{children}</span>
    </motion.a>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: RED, marginBottom: 16 }}>
      <motion.span initial={{ width: 0 }} whileInView={{ width: 18 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE, delay: 0.2 }} style={{ height: 2, background: RED, borderRadius: 2 }} />
      {children}
    </p>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: React.ReactNode; sub?: string }) {
  return (
    <motion.div {...upView()} className="fo-shead" style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto 56px' }}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 'clamp(1.9rem, 4.2vw, 3rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: INK, marginBottom: sub ? 18 : 0 }}>{title}</h2>
      {sub && <p className="fo-ssub" style={{ fontSize: 17, color: MUTED, lineHeight: 1.7 }}>{sub}</p>}
    </motion.div>
  );
}

function Section({ id, children, style }: { id?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <section id={id} className="fo-section" style={{ position: 'relative', padding: '96px 20px', scrollMarginTop: 64, ...style }}>
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>{children}</div>
    </section>
  );
}

const Red = ({ children }: { children: React.ReactNode }) => <span style={{ color: RED }}>{children}</span>;

// Mot clé du titre : en rouge, souligné d'un trait « au feutre » qui se dessine.
function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', color: RED, whiteSpace: 'nowrap' }}>
      {children}
      <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" style={{ position: 'absolute', left: '-2%', bottom: '-0.12em', width: '104%', height: '0.28em', overflow: 'visible' }}>
        <motion.path
          d="M4 14 C 70 4, 150 4, 296 10"
          fill="none"
          stroke={RED}
          strokeWidth={7}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: EASE, delay: 1 }}
        />
      </svg>
    </span>
  );
}

/* ─── hero : espace VSL (vidéo de présentation) ─────── */
// Lien YouTube / Vimeo → URL d'intégration ; sinon fichier vidéo servi tel quel.
function embedUrl(src: string): string | null {
  const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&modestbranding=1`;
  const vm = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`;
  return null;
}

// Grand écran, mouvement autorisé : la vidéo est épinglée et grandit au défilement (effet de /mvp).
const PIN_VSL = '(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)';
// useLayoutEffect côté navigateur : la mesure tombe avant l'affichage (pas de saut de taille au chargement).
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
function usePinnedVsl() {
  const [pinned, setPinned] = useState(false);
  useIsoLayoutEffect(() => {
    const mq = window.matchMedia(PIN_VSL);
    const update = () => setPinned(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return pinned;
}

// Contenu du cadre : lecteur, ou affiche avec bouton lecture pulsant. Sans vidéo (`VSL.src` vide) :
// affiche « bientôt disponible », jamais de faux lecteur.
function VslCard({ playing, setPlaying }: { playing: boolean; setPlaying: (v: boolean) => void }) {
  const [soon, setSoon] = useState(false);
  const src = VSL.src.trim();
  const embed = src ? embedUrl(src) : null;
  const play = () => {
    if (src) { setPlaying(true); return; }
    setSoon(true);
    window.setTimeout(() => setSoon(false), 2600);
  };
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', color: '#fff', background: 'radial-gradient(ellipse at 70% 20%, rgba(229,19,43,0.55), transparent 60%), radial-gradient(ellipse at 10% 100%, rgba(229,19,43,0.32), transparent 55%), #0D0607' }}>
      <AnimatePresence mode="wait">
        {playing && src ? (
          <motion.div key="player" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} style={{ position: 'absolute', inset: 0, background: '#000' }}>
            {embed
              ? <iframe src={embed} title="IA LEVERAGE — vidéo de présentation" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={{ width: '100%', height: '100%', border: 0 }} />
              : <video src={src} poster={VSL.poster} controls autoPlay playsInline onEnded={() => setPlaying(false)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
            <button type="button" onClick={() => setPlaying(false)} style={{ position: 'absolute', top: 16, right: 16, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(10px)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: SANS }}>
              <X size={14} /> Réduire
            </button>
          </motion.div>
        ) : (
          <motion.button key="poster" type="button" onClick={play} aria-label="Lire la vidéo de présentation" initial="rest" animate="rest" whileHover="hover" exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', color: '#fff', fontFamily: SANS }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {VSL.poster && <img src={VSL.poster} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
            {!VSL.poster && <span aria-hidden style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />}
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ position: 'relative', width: 'clamp(64px, 8vw, 92px)', aspectRatio: '1' }}>
                {[0, 1.2].map(delay => (
                  <motion.span key={delay} aria-hidden animate={{ scale: [1, 1.75], opacity: [0.5, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut', delay }} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.65)' }} />
                ))}
                <motion.span variants={{ rest: { scale: 1 }, hover: { scale: 1.1 } }} transition={{ type: 'spring', stiffness: 320, damping: 18 }} style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.35)' }}>
                  <Play size={28} fill={RED} color={RED} style={{ marginLeft: 4 }} />
                </motion.span>
              </span>
            </span>
            {!VSL.poster && (
              <span className="fo-vsl-t" style={{ position: 'absolute', left: '5%', bottom: '8%', textAlign: 'left', fontFamily: DISPLAY, fontSize: 'clamp(1rem, 2vw, 1.5rem)', fontWeight: 600, lineHeight: 1.2, maxWidth: '55%' }}>
                Ta compétence + l&apos;IA : la méthode en vidéo.
              </span>
            )}
            <span style={{ position: 'absolute', right: '4%', bottom: '8%', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.18)', fontSize: 12, fontWeight: 600 }}>
              {src ? <><Play size={11} fill="#fff" /> {VSL.duration || 'Regarder'}</> : 'Bientôt disponible'}
            </span>
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {soon && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: EASE }} style={{ position: 'absolute', top: 16, left: '50%', translateX: '-50%', padding: '10px 16px', borderRadius: 12, background: '#fff', color: INK, fontSize: 14, fontWeight: 600, boxShadow: '0 12px 30px rgba(0,0,0,0.25)', whiteSpace: 'nowrap' }}>
            La vidéo arrive très bientôt.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Vidéo de présentation, effet de /mvp : sur grand écran, la piste est épinglée et le défilement agrandit
// la vidéo jusqu'à ~86 % de l'écran (cadre blanc qui s'efface, coins qui se resserrent) ; arrivée grande,
// elle le reste et la page reprend. En lecture, elle reste grande. Ailleurs : cadre fixe 16:9.
const HEADER_H = 64;
function VslBlock() {
  const pinned = usePinnedVsl();
  const trackRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [stage, setStage] = useState({ w: 1200, h: 800 });
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const held = useMotionValue(0);
  // Agrandissement rapide : pleine taille après ~180 px de défilement épinglé (au lieu d'~500).
  const grow = useTransform(scrollYProgress, [0, 0.45], [0, 1], { clamp: true });
  const size = useTransform([grow, held], ([g, h]: number[]) => Math.max(g, h));

  useIsoLayoutEffect(() => {
    if (!pinned) return;
    const update = () => setStage({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [pinned]);
  useEffect(() => {
    const controls = animate(held, playing ? 1 : 0, { duration: 0.6, ease: EASE });
    return () => controls.stop();
  }, [playing, held]);

  // Départ = 86 % de la hauteur utile (16:9) ; arrivée = toute la hauteur sous le header, quasi bord à bord.
  const avail = stage.h - HEADER_H;
  const smallW = Math.min(stage.w * 0.86, (avail * 0.86 * 16) / 9);
  const bigW = Math.max(smallW, Math.min(stage.w - 24, (avail * 16) / 9));
  // Bornes en motion values : la taille suit toujours la mesure courante de l'écran (pas de valeur figée au 1er rendu).
  const smallMv = useMotionValue(smallW);
  const bigMv = useMotionValue(bigW);
  useIsoLayoutEffect(() => { smallMv.set(smallW); bigMv.set(bigW); }, [smallW, bigW, smallMv, bigMv]);
  const width = useTransform([size, smallMv, bigMv], ([v, a, b]: number[]) => a + (b - a) * v);
  const height = useTransform(width, w => (w * 9) / 16);
  const radius = useTransform(size, v => 24 - 12 * v);
  const frame = useTransform(size, v => 8 * (1 - v));

  if (pinned) {
    // La vidéo est centrée sous le header dans un écran épinglé : on remonte la piste pour que son
    // haut arrive à ~40 px sous le texte du hero au lieu de laisser une demi-hauteur d'écran vide.
    const lift = HEADER_H + (avail - (smallW * 9) / 16) / 2 - 40;
    return (
      <div id="video" ref={trackRef} style={{ position: 'relative', height: '150vh', width: '100vw', marginLeft: 'calc(50% - 50vw)', marginTop: -lift }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh' }}>
          <motion.div style={{ position: 'absolute', left: '50%', top: `calc(50% + ${HEADER_H / 2}px)`, x: '-50%', y: '-50%', width, height, padding: frame, borderRadius: radius, background: '#fff', boxShadow: '0 50px 100px -30px rgba(229,19,43,0.45), 0 0 0 1px rgba(20,10,12,0.06)', zIndex: 2 }}>
            <motion.div style={{ width: '100%', height: '100%', borderRadius: radius, overflow: 'hidden' }}>
              <VslCard playing={playing} setPlaying={setPlaying} />
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div id="video" ref={trackRef} style={{ maxWidth: 880, margin: '0 auto', padding: 6, borderRadius: 24, background: '#fff', boxShadow: '0 50px 100px -30px rgba(229,19,43,0.45), 0 0 0 1px rgba(20,10,12,0.06)' }}>
      <div className="fo-video" style={{ aspectRatio: '16 / 9', borderRadius: 18, overflow: 'hidden' }}>
        <VslCard playing={playing} setPlaying={setPlaying} />
      </div>
    </div>
  );
}

/* ─── méthode : circuit horizontal des 5 pièces ────── */
// Les 5 pièces en ligne, reliées ; une flèche de retour dessine la boucle (le dernier raté améliore le contexte).
// Une pièce active à la fois (défilement automatique tant que le visiteur n'a pas cliqué) : un seul panneau de détail.
function Pipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!inView || !auto || reduce) return;
    const t = setTimeout(() => setActive(a => (a + 1) % SYSTEM.length), 3200);
    return () => clearTimeout(t);
  }, [active, inView, auto, reduce]);
  const cur = SYSTEM[active];
  const pick = (i: number) => { setAuto(false); setActive(i); };

  return (
    <div ref={ref}>
      <div className="fo-pipe-wrap" style={{ position: 'relative', paddingBottom: 34 }}>
        <div className="fo-pipe" role="tablist" aria-label="Les 5 pièces du système" style={{ position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${SYSTEM.length}, 1fr)`, gap: 0 }}>
          {/* rail + progression */}
          <span aria-hidden className="fo-pipe-rail" style={{ position: 'absolute', top: 27, left: '10%', right: '10%', height: 3, borderRadius: 3, background: LINE }} />
          <motion.span aria-hidden className="fo-pipe-rail" animate={{ width: `${(active / (SYSTEM.length - 1)) * 80}%` }} transition={{ duration: 0.6, ease: EASE }} style={{ position: 'absolute', top: 27, left: '10%', height: 3, borderRadius: 3, background: RED }} />
          {SYSTEM.map((p, i) => {
            const on = i === active;
            const done = i < active;
            return (
              <button key={p.t} role="tab" aria-selected={on} onClick={() => pick(i)} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '0 4px', border: 'none', background: 'none', cursor: 'pointer', fontFamily: SANS, color: INK }}>
                <motion.span animate={{ scale: on ? 1.12 : 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }} style={{ width: 56, height: 56, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? RED : done ? RED_TINT : '#fff', border: `2px solid ${on || done ? RED : LINE}`, boxShadow: on ? '0 14px 30px -10px rgba(229,19,43,0.6)' : 'none', transition: 'background .3s, border-color .3s' }}>
                  <p.icon size={22} color={on ? '#fff' : RED} />
                </motion.span>
                <span style={{ fontSize: 14, fontWeight: 700, color: on ? INK : MUTED, textAlign: 'center', lineHeight: 1.25 }}>{p.t}</span>
                <span style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 11, color: on ? RED : FAINT }}>{p.h}</span>
              </button>
            );
          })}
        </div>
        {/* boucle : du dernier au premier */}
        <svg aria-hidden className="fo-pipe-loop" viewBox="0 0 1000 40" preserveAspectRatio="none" style={{ position: 'absolute', left: '10%', width: '80%', bottom: 0, height: 34, overflow: 'visible' }}>
          <motion.path d="M1000 0 C 1000 36, 1000 36, 960 36 L 40 36 C 0 36, 0 36, 0 0" fill="none" stroke={active === SYSTEM.length - 1 ? RED : '#E3D6D8'} strokeWidth={2} strokeDasharray="6 6" vectorEffect="non-scaling-stroke" animate={{ strokeDashoffset: [0, -24] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} />
        </svg>
        <span className="fo-pipe-loop" style={{ position: 'absolute', left: '50%', bottom: -4, transform: 'translateX(-50%)', fontSize: 11.5, fontWeight: 700, color: active === SYSTEM.length - 1 ? RED : FAINT, background: '#fff', padding: '0 8px', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <RefreshCw size={12} /> chaque raté améliore le système
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={cur.t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: EASE }} className="fo-pipe-detail" style={{ marginTop: 24, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, borderRadius: 20, overflow: 'hidden', border: `1px solid ${LINE}`, background: '#fff', boxShadow: CARD_SHADOW }}>
          <div style={{ padding: '20px 24px' }}>
            <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: RED, marginBottom: 6 }}>0{active + 1} · {cur.t}</p>
            <p style={{ fontSize: 16, lineHeight: 1.55, color: INK }}>{cur.s}</p>
          </div>
          <div style={{ padding: '20px 24px', background: SOFT, borderLeft: `1px solid ${RED_TINT}` }}>
            <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: FAINT, marginBottom: 6 }}>Concrètement</p>
            <p style={{ fontSize: 15, lineHeight: 1.55, color: MUTED }}>{cur.ex}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─── réalité locale : petit budget, tokens, data ──── */
// Le harness sert aussi à dépenser moins : contexte court réutilisé, demandes précises, moins d'allers-retours.
// Aucune promesse chiffrée : les limites des versions gratuites changent selon les éditeurs.
const LOCAL = [
  { icon: Wallet, t: 'Version gratuite d’abord', short: 'Aucun abonnement obligatoire', s: 'On construit tout avec les offres gratuites. Un abonnement n’est ni inclus, ni obligatoire.' },
  { icon: Gauge, t: 'Économe en tokens', short: 'Tes crédits durent plus', s: 'Un contexte court rechargé, des skills ciblés : moins de messages gaspillés, tes crédits durent plus.' },
  { icon: Wifi, t: 'Peu de data', short: 'Demandes courtes et précises', s: 'Des demandes courtes et précises au lieu de longues conversations qui consomment ton forfait.' },
  { icon: Smartphone, t: 'Téléphone d’abord', short: 'Ordinateur utile, pas exigé', s: 'Leçons et skills utilisables au téléphone ; l’ordinateur aide, il n’est pas exigé.' },
];

function LocalReality() {
  return (
    <motion.div {...upView(0.1)} className="fo-local" style={{ marginTop: 32, borderRadius: 18, background: '#140A0C', color: '#fff', display: 'grid', gridTemplateColumns: `auto repeat(${LOCAL.length}, 1fr)`, alignItems: 'stretch', overflow: 'hidden' }}>
      <p className="fo-local-h" style={{ display: 'flex', alignItems: 'center', padding: '14px 20px', background: RED, fontFamily: DISPLAY, fontSize: 16, fontWeight: 600, lineHeight: 1.15, maxWidth: 170 }}>Pensé pour la réalité d&apos;ici</p>
      {LOCAL.map((l, i) => (
        <div key={l.t} title={l.s} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderLeft: i ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
          <l.icon size={18} color={RED_HI} style={{ flexShrink: 0 }} />
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 14, fontWeight: 700, lineHeight: 1.2 }}>{l.t}</span>
            <span style={{ display: 'block', fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.35, marginTop: 2 }}>{l.short}</span>
          </span>
        </div>
      ))}
    </motion.div>
  );
}

/* ─── pour qui / pas pour qui ───────────────────────── */
const FOR_YOU = [
  'Tu sais faire quelque chose et tu veux le démultiplier avec l’IA',
  'Tu débutes avec l’IA, ou tu l’utilises sans méthode',
  'Tu peux pratiquer un peu chaque jour pendant 7 jours',
  'Tu veux un résultat concret : du temps gagné, un service à proposer',
];
const NOT_FOR_YOU = [
  'Tu cherches de l’argent facile, sans rien faire',
  'Tu veux devenir développeur ou ingénieur en IA',
  'Tu attends qu’on te garantisse un montant de revenus',
  'Tu veux un accompagnement individuel en direct',
];

function ForWho() {
  return (
    <div className="fo-paths" style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 20 }}>
      <motion.div {...upView()} style={{ borderRadius: 24, padding: 34, background: '#fff', border: `2px solid ${RED}`, boxShadow: '0 30px 60px -30px rgba(229,19,43,0.35)' }}>
        <p style={{ fontFamily: DISPLAY, fontSize: 24, fontWeight: 600, marginBottom: 22 }}>C&apos;est pour toi si…</p>
        <div style={{ display: 'grid', gap: 16 }}>
          {FOR_YOU.map((t, i) => (
            <motion.div key={t} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE, delay: 0.2 + i * 0.08 }} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <motion.span initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.3 + i * 0.08 }} style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={14} color="#fff" strokeWidth={3} /></motion.span>
              <span style={{ fontSize: 16, lineHeight: 1.5, fontWeight: 500 }}>{t}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
      <motion.div {...upView(0.1)} style={{ borderRadius: 24, padding: 34, background: '#F3F0F0', border: `1px solid ${LINE}` }}>
        <p style={{ fontFamily: DISPLAY, fontSize: 24, fontWeight: 600, marginBottom: 22, color: MUTED }}>Ce n&apos;est pas pour toi si…</p>
        <div style={{ display: 'grid', gap: 16 }}>
          {NOT_FOR_YOU.map((t, i) => (
            <motion.div key={t} initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE, delay: 0.3 + i * 0.08 }} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, background: '#D9D1D2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={14} color="#fff" strokeWidth={3} /></span>
              <span style={{ fontSize: 16, lineHeight: 1.5, color: MUTED }}>{t}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// Le contenu de la formation présenté comme un « kit » : des cartes empilées en 3D qui se posent
// une à une, et que la souris fait pivoter.
const KIT = [
  { icon: Layers, t: 'Le parcours de 7 jours en vidéo', s: 'Une vidéo courte, un exercice et un livrable par jour' },
  { icon: RefreshCw, t: 'Mises à jour pendant 1 an', s: 'Les vidéos suivent l’évolution des outils IA' },
  { icon: Wrench, t: 'Une bibliothèque de skills réutilisables', s: 'Tes skills + ceux de la formation, à adapter' },
  { icon: FileText, t: 'Les modèles de départ', s: 'Contexte, instructions, grille de vérification, fiche d’offre' },
  { icon: Sparkles, t: 'La méthode harness engineering', s: 'Expliquée simplement, appliquée à ton métier' },
  { icon: Clock, t: 'À ton rythme', s: 'Regarde quand tu veux, autant de fois que tu veux' },
];

function KitStack() {
  const ref = useRef<HTMLDivElement>(null);
  const mobile = useIsMobile();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotY = useSpring(useTransform(px, [-0.5, 0.5], [-22, 2]), { stiffness: 70, damping: 16 });
  const rotX = useSpring(useTransform(py, [-0.5, 0.5], [24, 8]), { stiffness: 70, damping: 16 });
  const onMove = (e: React.MouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => { px.set(0); py.set(0); };

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} style={{ perspective: 1400, padding: '10px 0' }}>
      <motion.div style={{ rotateX: mobile ? 0 : rotX, rotateY: mobile ? 0 : rotY, transformStyle: 'preserve-3d', display: 'grid', gap: mobile ? 10 : 12 }}>
        {KIT.map((k, i) => (
          <motion.div
            key={k.t}
            initial={{ opacity: 0, z: 160, y: -30 }}
            animate={inView ? { opacity: 1, z: i * 6, y: 0 } : {}}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.12 }}
            style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 18px', borderRadius: 18, background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 18px 36px -16px rgba(20,10,12,0.25)' }}
          >
            <span style={{ width: 44, height: 44, borderRadius: 13, flexShrink: 0, background: i < 2 ? RED : RED_TINT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <k.icon size={21} color={i < 2 ? '#fff' : RED} />
            </span>
            <span style={{ flex: 1 }}>
              <span style={{ display: 'block', fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>{k.t}</span>
              <span style={{ display: 'block', fontSize: 13.5, color: MUTED, marginTop: 2 }}>{k.s}</span>
            </span>
            <Check size={20} color={RED} strokeWidth={3} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── avant / après : la machine (ce qui entre → la formation → ce qui en sort) ─── */
// Analogie visuelle : à gauche ce que le visiteur apporte, au centre les 7 jours (un jour s'allume à la fois),
// à droite ce qu'il emporte. Des flux pointillés animés relient les trois. Sans jargon.
const MACHINE_IN = [
  { icon: Briefcase, t: 'Ce que tu sais faire' },
  { icon: Sparkles, t: 'Une IA gratuite' },
  { icon: Smartphone, t: 'Ton téléphone' },
  { icon: Lightbulb, t: 'Des idées en vrac' },
];
const MACHINE_OUT = [
  { icon: BookOpenCheck, t: 'Une IA qui connaît ton travail' },
  { icon: Wrench, t: 'Tes outils prêts à réutiliser' },
  { icon: Gauge, t: 'Moins de crédits gaspillés' },
  { icon: Package, t: 'Une offre prête à proposer' },
];
const CHIP_H = 64;
const CHIP_GAP = 12;
const COL_H = MACHINE_IN.length * CHIP_H + (MACHINE_IN.length - 1) * CHIP_GAP;
const chipY = (i: number) => i * (CHIP_H + CHIP_GAP) + CHIP_H / 2;

function Flow({ side, on }: { side: 'in' | 'out'; on: boolean }) {
  const W = 80;
  return (
    <svg aria-hidden className="fo-flow" width={W} height={COL_H} viewBox={`0 0 ${W} ${COL_H}`} preserveAspectRatio="none" style={{ overflow: 'visible' }}>
      {MACHINE_IN.map((_, i) => {
        const y = chipY(i);
        const mid = COL_H / 2;
        const d = side === 'in' ? `M0 ${y} C ${W * 0.6} ${y}, ${W * 0.4} ${mid}, ${W} ${mid}` : `M0 ${mid} C ${W * 0.6} ${mid}, ${W * 0.4} ${y}, ${W} ${y}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={side === 'in' ? '#E3D6D8' : RED_TINT} strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <motion.path d={d} fill="none" stroke={side === 'in' ? '#B9AFB1' : RED} strokeWidth={2} strokeDasharray="4 10" strokeLinecap="round" animate={on ? { strokeDashoffset: [0, -28] } : {}} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear', delay: i * 0.12 }} />
          </g>
        );
      })}
    </svg>
  );
}

function BeforeAfter() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [day, setDay] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setDay(d => (d + 1) % DAYS.length), 1100);
    return () => clearTimeout(t);
  }, [day, inView, reduce]);
  const d = DAYS[day];

  const chip = (it: { icon: typeof Briefcase; t: string }, i: number, out: boolean) => (
    <motion.div key={it.t} initial={{ opacity: 0, x: out ? 16 : -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, ease: EASE, delay: (out ? 0.6 : 0) + i * 0.08 }} style={{ height: CHIP_H, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', borderRadius: 16, background: out ? '#fff' : '#F3F0F0', border: out ? `1.5px solid ${RED}` : `1px solid ${LINE}`, boxShadow: out ? '0 14px 30px -18px rgba(229,19,43,0.5)' : 'none' }}>
      <span style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, background: out ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><it.icon size={17} color={out ? '#fff' : FAINT} /></span>
      <span style={{ fontSize: 15, lineHeight: 1.3, fontWeight: out ? 700 : 500, color: out ? INK : MUTED }}>{it.t}</span>
    </motion.div>
  );

  return (
    <div ref={ref}>
      <div className="fo-machine" style={{ display: 'grid', gridTemplateColumns: '1fr 80px 250px 80px 1fr', alignItems: 'center', maxWidth: 1040, margin: '0 auto' }}>
        <div>
          <p className="fo-mlabel" style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: FAINT, marginBottom: 10 }}>Ce que tu apportes</p>
          <div style={{ display: 'grid', gap: CHIP_GAP }}>{MACHINE_IN.map((it, i) => chip(it, i, false))}</div>
        </div>
        <div style={{ paddingTop: 28 }}><Flow side="in" on={inView && !reduce} /></div>

        <div style={{ paddingTop: 28 }}>
          <div style={{ position: 'relative', height: COL_H, borderRadius: 26, padding: 20, color: '#fff', background: `linear-gradient(160deg, ${RED} 0%, ${RED_DEEP} 100%)`, boxShadow: '0 40px 80px -30px rgba(229,19,43,0.65)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', textAlign: 'center', overflow: 'hidden' }}>
            <motion.span aria-hidden animate={inView && !reduce ? { rotate: 360 } : {}} transition={{ duration: 14, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', width: 360, height: 360, top: -180, right: -180, borderRadius: '50%', border: '1px dashed rgba(255,255,255,0.25)' }} />
            <p style={{ position: 'relative', fontSize: 12, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.85 }}>La formation</p>
            <div style={{ position: 'relative' }}>
              <p style={{ fontFamily: BRAND, fontSize: 40, lineHeight: 1 }}>IA Leverage</p>
              <p style={{ fontSize: 13.5, opacity: 0.85, marginTop: 6 }}>7 jours · en vidéo</p>
            </div>
            <div style={{ position: 'relative', width: '100%' }}>
              <AnimatePresence mode="wait">
                <motion.p key={d.n} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>
                  Jour {d.n} · {d.piece}
                </motion.p>
              </AnimatePresence>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${DAYS.length}, 1fr)`, gap: 4 }}>
                {DAYS.map((x, k) => (
                  <span key={x.n} style={{ height: 6, borderRadius: 3, background: k <= day ? '#fff' : 'rgba(255,255,255,0.25)', transition: 'background .3s' }} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ paddingTop: 28 }}><Flow side="out" on={inView && !reduce} /></div>
        <div>
          <p className="fo-mlabel" style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: RED, marginBottom: 10 }}>Ce que tu emportes</p>
          <div style={{ display: 'grid', gap: CHIP_GAP }}>{MACHINE_OUT.map((it, i) => chip(it, i, true))}</div>
        </div>
      </div>
    </div>
  );
}

/* ─── parcours : escalier isométrique en SVG (7 jours) ─ */
const ISO = { w: 74, d: 104, h: 30 };
const C30 = Math.cos(Math.PI / 6);
// Axe x (la progression) vers le haut à droite, axe y (la profondeur) vers le bas à droite :
// chaque marche apparaît plus haute que la précédente.
const iso = (x: number, y: number, z: number): [number, number] => [(x + y) * C30, (y - x) * 0.5 - z];
const poly = (pts: [number, number, number][]) => pts.map(p => iso(...p).map(n => n.toFixed(1)).join(',')).join(' ');

function Staircase() {
  const [sel, setSel] = useState(0);
  const boxes = DAYS.map((w, i) => {
    const x0 = i * ISO.w, x1 = x0 + ISO.w, d = ISO.d, h = (i + 1) * ISO.h;
    return {
      day: w,
      top: poly([[x0, 0, h], [x1, 0, h], [x1, d, h], [x0, d, h]]),
      front: poly([[x0, d, 0], [x1, d, 0], [x1, d, h], [x0, d, h]]),
      side: poly([[x0, 0, 0], [x0, d, 0], [x0, d, h], [x0, 0, h]]),
      label: iso((x0 + x1) / 2, d / 2, h),
    };
  });
  const all = boxes.flatMap((_, i) => {
    const x0 = i * ISO.w, x1 = x0 + ISO.w, h = (i + 1) * ISO.h;
    return [iso(x0, 0, 0), iso(x0, ISO.d, 0), iso(x1, ISO.d, 0), iso(x0, 0, h), iso(x1, 0, h), iso(x1, ISO.d, h)];
  });
  const minX = Math.min(...all.map(p => p[0])) - 40;
  const maxX = Math.max(...all.map(p => p[0])) + 150;
  const minY = Math.min(...all.map(p => p[1])) - 80;
  const maxY = Math.max(...all.map(p => p[1])) + 40;

  const colors = (i: number) => {
    if (i === sel) return { top: RED_HI, front: RED, side: RED_DEEP, text: '#fff' };
    if (i < sel) return { top: '#FFC2C9', front: '#F6909C', side: '#E86676', text: RED_DEEP };
    return { top: '#F6F1F1', front: '#E9E1E2', side: '#DDD2D3', text: FAINT };
  };

  const w = DAYS[sel];
  const flag = boxes[boxes.length - 1].label;
  const start = iso(0, ISO.d / 2, 0);

  return (
    <div className="fo-stairs" style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 40, alignItems: 'center' }}>
      <div>
        <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }} role="group" aria-label="Les 7 jours du parcours">
          {/* de la marche la plus lointaine à la plus proche */}
          {boxes.map((b, i) => ({ b, i })).reverse().map(({ b, i }) => {
            const c = colors(i);
            return (
              <motion.g
                key={b.day.n}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.7, ease: EASE, delay: i * 0.1 }}
                onClick={() => setSel(i)}
                style={{ cursor: 'pointer' }}
                role="button"
                tabIndex={0}
                aria-label={`Jour ${b.day.n} : ${b.day.theme}`}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(i); } }}
              >
                <polygon points={b.side} fill={c.side} stroke="#fff" strokeWidth={1.5} style={{ transition: 'fill .35s' }} />
                <polygon points={b.front} fill={c.front} stroke="#fff" strokeWidth={1.5} style={{ transition: 'fill .35s' }} />
                <polygon points={b.top} fill={c.top} stroke="#fff" strokeWidth={1.5} style={{ transition: 'fill .35s' }} />
                <text x={b.label[0]} y={b.label[1] + 7} textAnchor="middle" fill={c.text} fontSize={19} fontWeight={800} style={{ pointerEvents: 'none', fontFamily: SANS, transition: 'fill .35s' }}>
                  J{b.day.n}
                </text>
              </motion.g>
            );
          })}
          <motion.g initial={{ opacity: 0, y: -10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.9 }}>
            <line x1={flag[0] + 30} y1={flag[1] - 6} x2={flag[0] + 30} y2={flag[1] - 62} stroke={INK} strokeWidth={2} />
            <polygon points={`${flag[0] + 31},${flag[1] - 62} ${flag[0] + 66},${flag[1] - 52} ${flag[0] + 31},${flag[1] - 42}`} fill={RED} />
            <text x={flag[0] + 72} y={flag[1] - 46} fill={INK} fontSize={15} fontWeight={700} style={{ fontFamily: SANS }}>Système v1 + 1re offre</text>
          </motion.g>
          <text x={start[0]} y={start[1] + 34} textAnchor="middle" fill={FAINT} fontSize={14} fontWeight={600} style={{ fontFamily: SANS }}>Jour 1</text>
        </svg>
        <p style={{ textAlign: 'center', fontSize: 13, color: FAINT, marginTop: 8 }}>Clique sur une marche pour voir la journée.</p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={w.n}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35, ease: EASE }}
          style={{ borderRadius: 24, padding: 32, background: '#fff', border: `1px solid ${w.n === DAYS.length ? RED : LINE}`, boxShadow: CARD_SHADOW }}
        >
          <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ color: RED }}>Jour {w.n}</span>
            <span style={{ color: FAINT }}>· {w.piece}</span>
          </p>
          <h3 style={{ fontSize: 22, fontWeight: 700, color: INK, marginBottom: 12 }}>{w.theme}</h3>
          <p style={{ fontSize: 15, color: MUTED, lineHeight: 1.65, marginBottom: 24 }}>{w.desc}</p>
          <div style={{ padding: '16px 18px', borderRadius: 14, background: SOFT, border: `1px solid ${RED_TINT}`, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <Flag size={18} color={RED} style={{ marginTop: 2, flexShrink: 0 }} />
            <p style={{ fontSize: 14.5, lineHeight: 1.5, color: INK }}><strong>En fin de journée, tu as :</strong> <span style={{ color: MUTED }}>{w.deliverable}</span></p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22 }}>
            <button onClick={() => setSel(Math.max(0, sel - 1))} disabled={sel === 0} style={{ background: 'none', border: 'none', color: sel === 0 ? '#D6CDCE' : MUTED, cursor: sel === 0 ? 'default' : 'pointer', fontSize: 14, fontWeight: 600 }}>← Précédent</button>
            <button onClick={() => setSel(Math.min(DAYS.length - 1, sel + 1))} disabled={sel === DAYS.length - 1} style={{ background: 'none', border: 'none', color: sel === DAYS.length - 1 ? '#D6CDCE' : RED, cursor: sel === DAYS.length - 1 ? 'default' : 'pointer', fontSize: 14, fontWeight: 700 }}>Suivant →</button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─── FAQ ───────────────────────────────────────────── */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: `1px solid ${LINE}` }}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '22px 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: INK }}
      >
        <span style={{ fontSize: 16.5, fontWeight: 600 }}>{q}</span>
        <ChevronDown size={18} color={open ? RED : FAINT} style={{ flexShrink: 0, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s' }} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: MUTED, paddingBottom: 22 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── page ──────────────────────────────────────────── */
export default function FormationPage() {
  const siteHref = useMainSiteHref();
  const price = OFFER.priceXaf;
  const priceLabel = OFFER.priceLabel;
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, 'change', v => setScrolled(v > 700));
  // La barre collante mobile se retire quand le formulaire est à l'écran.
  const joinRef = useRef<HTMLElement>(null);
  const joinVisible = useInView(joinRef, { amount: 0.15 });
  const showSticky = scrolled && !joinVisible;

  return (
    <MotionConfig reducedMotion="user">
      <main style={{ background: BG, color: INK, fontFamily: SANS, overflowX: 'clip' }}>
        <style>{`
          .fo-navlink { color: ${MUTED}; font-size: 14px; font-weight: 500; text-decoration: none; transition: color .15s; }
          .fo-navlink:hover { color: ${RED}; }
          .fo-sticky { display: none; }
          @media (max-width: 900px) {
            .fo-hero, .fo-stairs, .fo-offer, .fo-paths, .fo-join { grid-template-columns: 1fr !important; }
            .fo-machine { grid-template-columns: 1fr 40px 220px 40px 1fr !important; }
            .fo-flow { width: 40px; }

            .fo-trust { grid-template-columns: 1fr 1fr !important; }
            .fo-local { grid-template-columns: 1fr 1fr !important; }
            .fo-local-h { grid-column: 1 / -1; max-width: none !important; }
          }
          .fo-short { display: none; }
          @media (max-width: 720px) {
            .fo-nav, .fo-long { display: none !important; }
            .fo-short { display: inline; }
            .fo-section { padding: 60px 16px !important; }
            .fo-shead { margin-bottom: 32px !important; }
            .fo-ssub { font-size: 15.5px !important; }
            .fo-herosec { padding: 28px 16px 52px !important; }
            .fo-badge { font-size: 12.5px !important; padding: 6px 12px !important; margin-bottom: 20px !important; }
            .fo-h1 { font-size: clamp(2.05rem, 9.4vw, 2.6rem) !important; margin-bottom: 18px !important; }
            .fo-lead { font-size: 16px !important; margin-bottom: 28px !important; }
            .fo-video { border-radius: 16px !important; }
            .fo-vsl-t { font-size: 1rem !important; }
            .fo-local { grid-template-columns: 1fr !important; }
            .fo-local > div { border-left: none !important; border-top: 1px solid rgba(255,255,255,0.1); }
            .fo-pipe { display: flex !important; overflow-x: auto; scroll-snap-type: x mandatory; gap: 4px !important; margin: 0 -16px; padding: 4px 16px 0; scrollbar-width: none; }
            .fo-pipe::-webkit-scrollbar { display: none; }
            .fo-pipe > button { flex: 0 0 31%; scroll-snap-align: start; }
            .fo-pipe-rail, .fo-pipe-loop { display: none !important; }
            .fo-pipe-wrap { padding-bottom: 0 !important; }
            .fo-pipe-detail { grid-template-columns: 1fr !important; }
            .fo-machine { grid-template-columns: 1fr !important; gap: 14px; }
            .fo-machine > div { padding-top: 0 !important; }
            .fo-flow { display: none; }
            .fo-pipe-detail > div:last-child { border-left: none !important; border-top: 1px solid #FDECEE; }
            .fo-cta-wrap { margin-top: 28px !important; align-items: stretch !important; }
            .fo-cta-wrap > a { width: 100%; }
            .fo-trust { grid-template-columns: 1fr 1fr !important; gap: 8px !important; margin-top: 28px !important; }
            .fo-trust-item { padding: 10px !important; gap: 9px !important; }
            .fo-trust-item > span:first-child { width: 32px !important; height: 32px !important; }
            .fo-trust-sub { display: none !important; }
            .fo-band { padding: 60px 18px 68px !important; }
            .fo-band-text { font-size: 1.45rem !important; }
            .fo-faq { padding: 2px 18px !important; }
            .fo-sticky { display: flex; }
            .fo-footer { padding-bottom: 96px !important; }
          }
        `}</style>

        <motion.div aria-hidden style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 3, zIndex: 70, background: `linear-gradient(90deg, ${RED_HI}, ${RED})`, scaleX: progress, transformOrigin: '0 50%' }} />


        {/* ── HEADER (autonome : la page vit sur formation.ozirus.agency) ── */}
        <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: `1px solid ${LINE}` }}>
          <div style={{ maxWidth: 1080, margin: '0 auto', height: 64, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <a href="#" aria-label="IA LEVERAGE — haut de page" style={{ display: 'flex', alignItems: 'baseline', textDecoration: 'none', whiteSpace: 'nowrap' }}>
              <span style={{ fontFamily: BRAND, fontWeight: 400, fontSize: 34, lineHeight: 1, color: INK }}>
                IA <span style={{ color: RED }}>Leverage</span>
              </span>
            </a>
            <nav className="fo-nav" style={{ display: 'flex', gap: 26 }}>
              {[['#methode', 'La méthode'], ['#pour-qui', 'Pour qui'], ['#parcours', 'Les 7 jours'], ['#faq', 'FAQ']].map(([href, label]) => (
                <a key={href} href={href} className="fo-navlink">{label}</a>
              ))}
            </nav>
            <a href={JOIN} style={{ display: 'inline-flex', alignItems: 'center', padding: '10px 18px', borderRadius: 10, textDecoration: 'none', background: RED, color: '#fff', fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 4px 16px rgba(229,19,43,0.28)' }}>
              <span className="fo-long">M&apos;inscrire gratuitement</span><span className="fo-short">S&apos;inscrire</span>
            </a>
          </div>
        </header>

        {/* ── HERO : promesse + système + CTA ── */}
        <section className="fo-herosec" style={{ position: 'relative', padding: '64px 20px 72px', overflow: 'clip', background: `radial-gradient(ellipse 70% 55% at 50% 0%, ${RED_TINT} 0%, rgba(255,255,255,0) 70%)` }}>
          <motion.div aria-hidden animate={{ x: [0, 60, 0], y: [0, 30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', top: 80, left: '-8%', width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(229,19,43,0.14), transparent 65%)', filter: 'blur(10px)', pointerEvents: 'none' }} />
          <motion.div aria-hidden animate={{ x: [0, -50, 0], y: [0, 40, 0] }} transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', top: 260, right: '-10%', width: 480, height: 480, borderRadius: '50%', background: 'radial-gradient(circle, rgba(229,19,43,0.12), transparent 65%)', filter: 'blur(10px)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative', maxWidth: 960, margin: '0 auto', textAlign: 'center' }}>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
              <h1 className="fo-h1" style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'clamp(2.4rem, 6.4vw, 5rem)', lineHeight: 1.04, letterSpacing: '-0.035em', marginBottom: 26 }}>
                <span style={{ display: 'block' }}><Words text="Tes compétences." delay={0.1} /></span>
                <span style={{ display: 'block' }}>
                  <Words text="La puissance de" delay={0.3} />{' '}
                  <motion.span initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: EASE, delay: 0.5 }} style={{ display: 'inline-block' }}>
                    <Highlight>l&apos;IA.</Highlight>
                  </motion.span>
                </span>
                <span style={{ display: 'block' }}><Words text="De nouvelles opportunités." delay={0.65} /></span>
              </h1>
              <p className="fo-lead" style={{ fontSize: 'clamp(1.05rem, 2vw, 1.25rem)', color: MUTED, lineHeight: 1.65, maxWidth: 700, margin: '0 auto 44px' }}>
                Tu sais faire quelque chose ? Apprends à en faire un levier avec l&apos;IA pour <strong style={{ color: INK }}>monter en compétence, gagner du temps et créer des services que tu peux vendre</strong>.
              </p>
            </motion.div>

            <VslBlock />

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.3 }} className="fo-cta-wrap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginTop: 36 }}>
              <CtaButton>Je m&apos;inscris gratuitement <ArrowRight size={18} /></CtaButton>
              <p style={{ fontSize: 14, color: MUTED }}>
                <strong style={{ color: INK }}>{OFFER.priceLabel}</strong>
                {' '}· accès <strong style={{ color: INK }}>après paiement</strong> · mises à jour <strong style={{ color: INK }}>1 an</strong>
              </p>
            </motion.div>

            <aside id="preuves" className="fo-proof" aria-labelledby="fo-proof-title">
              <header>
                <div>
                  <h2 id="fo-proof-title">L’équipe derrière IA LEVERAGE</h2>
                  <p><strong>Wilfried Fotie</strong>, fondateur d’Ozirus, a livré plus de 15 applications web et mobiles.</p>
                </div>
                <a href="https://www.linkedin.com/in/wilfried-fotie/" target="_blank" rel="noopener noreferrer">
                  Profil LinkedIn de Wilfried <ArrowRight size={16} aria-hidden />
                </a>
              </header>
              <p>Deux résultats rapportés par Ozirus chez ses clients</p>
              <div className="fo-cases">
                {[
                  { place: 'Supérette · Bonamoussadi', value: '−42 %', result: 'de pertes de stock en 8 semaines',
                    work: 'Le gérant suit son stock en temps réel et reçoit des alertes sur WhatsApp.',
                    exercise: 'À partir d’un inventaire, rédige une alerte de réapprovisionnement et vérifie chaque quantité.' },
                  { place: 'Transformation de manioc · Bafoussam', value: '−38 %', result: 'de pertes après la production',
                    work: 'L’équipe suit les prix du marché et ajuste sa production chaque semaine selon la demande prévue.',
                    exercise: 'À partir des commandes de la semaine, prépare un plan de production et signale les données manquantes.' },
                ].map(c => (
                  <details key={c.place}>
                    <summary>
                      <span>{c.place}</span>
                      <b>{c.value}</b>
                      <strong>{c.result}</strong>
                      <span className="fo-more">Voir le cas et un exercice <ChevronDown size={16} aria-hidden /></span>
                    </summary>
                    <p>{c.work}</p>
                    <p><strong>Exercice à essayer avec l’IA</strong><br />{c.exercise}</p>
                  </details>
                ))}
              </div>
            </aside>

            <div className="fo-trust" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 48 }}>
              {[
                { icon: Clock, t: '7 jours', s: 'Un livrable concret par jour' },
                { icon: Play, t: 'Vidéos enregistrées', s: 'À ton rythme, mises à jour 1 an' },
                { icon: Wrench, t: 'Skills réutilisables', s: 'Tu les gardes après' },
                { icon: Smartphone, t: 'Pensé pour le téléphone', s: 'Ordinateur utile pour certains exercices' },
              ].map(({ icon: Icon, t, s }, i) => (
                <motion.div key={t} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ y: -4, boxShadow: CARD_SHADOW }} transition={{ duration: 0.5, ease: EASE, delay: i * 0.08 }} className="fo-trust-item" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, background: '#fff', border: `1px solid ${LINE}`, textAlign: 'left' }}>
                  <span style={{ width: 38, height: 38, borderRadius: 11, flexShrink: 0, background: RED_TINT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={18} color={RED} /></span>
                  <span>
                    <span style={{ display: 'block', fontSize: 14, fontWeight: 700 }}>{t}</span>
                    <span className="fo-trust-sub" style={{ display: 'block', fontSize: 12.5, color: FAINT }}>{s}</span>
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── LE PROBLÈME (bandeau rouge) ── */}
        <section className="fo-band" style={{ position: 'relative', padding: '88px 20px', background: `linear-gradient(160deg, ${RED} 0%, ${RED_DEEP} 100%)`, color: '#fff', overflow: 'hidden' }}>
          <div aria-hidden style={{ position: 'absolute', top: -160, right: -120, width: 480, height: 480, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.16), transparent 70%)' }} />
          <motion.div {...upView()} style={{ position: 'relative', maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>
            <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.8, marginBottom: 20 }}>Soyons honnêtes</p>
            <p className="fo-band-text" style={{ fontFamily: DISPLAY, fontSize: 'clamp(1.6rem, 3.8vw, 2.7rem)', lineHeight: 1.2, fontWeight: 600 }}>
              Tu connais ChatGPT. On te répète que l&apos;IA « va tout changer ».
              Mais personne ne t&apos;a montré <motion.span
                initial={{ backgroundSize: '0% 100%', color: '#FFFFFF' }}
                whileInView={{ backgroundSize: '100% 100%', color: RED }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
                style={{ backgroundImage: 'linear-gradient(#fff, #fff)', backgroundRepeat: 'no-repeat', backgroundPosition: 'left center', padding: '0 10px', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}
              >comment en faire un levier</motion.span>, avec ce que tu sais déjà faire.
            </p>
            <p style={{ fontSize: 18, opacity: 0.85, marginTop: 26, lineHeight: 1.7 }}>
              Le problème n&apos;est ni l&apos;outil, ni ton niveau. Une bonne question ne suffit pas : il faut <strong>un système autour de l&apos;IA</strong>, construit pour ton métier.
            </p>
          </motion.div>
        </section>

        {/* ── LA MÉTHODE (harness engineering) ── */}
        <Section id="methode">
          <SectionHead eyebrow="La méthode" title={<>Pas une liste de prompts. <Red>Un système</Red> qui travaille avec toi.</>} sub="Le harness engineering, expliqué simplement : cinq pièces autour de l'IA, appliquées à ce que tu fais." />
          <Pipeline />
          <LocalReality />
        </Section>

        {/* ── POUR TOI / PAS POUR TOI ── */}
        <Section id="pour-qui" style={{ background: SURFACE }}>
          <SectionHead eyebrow="Pour qui" title={<>Ton parcours importe peu. <Red>Ta compétence</Red>, si.</>} sub="Pas besoin d'expérience avec l'IA : une compétence, même petite, et un peu de pratique chaque jour." />
          <ForWho />
        </Section>

        {/* ── AVANT / APRÈS ── */}
        <Section id="avant-apres">
          <SectionHead eyebrow="Avant / Après" title={<>Ce qui change <Red>en 7 jours</Red></>} sub="Tu entres avec ce que tu as. Tu sors avec un système qui travaille pour toi." />
          <BeforeAfter />
          <motion.div {...upView()} style={{ display: 'flex', justifyContent: 'center', marginTop: 48 }}>
            <CtaButton>Je m&apos;inscris gratuitement <ArrowRight size={18} /></CtaButton>
          </motion.div>
        </Section>

        {/* ── PARCOURS ── */}
        <Section id="parcours" style={{ background: SURFACE }}>
          <SectionHead eyebrow="Le parcours" title={<>7 marches. <Red>Ton système IA</Red> au sommet.</>} sub="Chaque jour : une leçon courte, un exercice, un livrable que tu gardes." />
          <Staircase />
        </Section>

        {/* ── OFFRE ── */}
        <Section id="offre">
          <SectionHead eyebrow="L'offre" title={<>Tout ce que tu reçois pour <Red>construire ton système</Red></>} sub="Inscription gratuite aujourd'hui, paiement seulement à l'activation de ton accès." />
          <div className="fo-offer" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, alignItems: 'stretch' }}>
            <div>
              <KitStack />
              <p style={{ marginTop: 18, padding: '14px 18px', borderRadius: 14, background: '#fff', border: `1px solid ${LINE}`, fontSize: 14.5, color: MUTED, lineHeight: 1.6 }}>
                <strong style={{ color: INK }}>Non inclus :</strong> l’accompagnement individuel, les abonnements payants aux outils IA (non obligatoires) et toute garantie de revenus.
              </p>
            </div>

            <motion.div
              {...upView(0.1)}
              style={{ position: 'relative', borderRadius: 24, padding: 36, color: '#fff', background: `linear-gradient(160deg, ${RED} 0%, ${RED_DEEP} 100%)`, boxShadow: '0 40px 90px -30px rgba(229,19,43,0.55)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              <div aria-hidden style={{ position: 'absolute', top: -120, right: -120, width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.2), transparent 70%)' }} />
              <p style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
                <span style={{ opacity: 0.85 }}>Prix</span>
              </p>
              <p style={{ position: 'relative', fontFamily: DISPLAY, fontSize: 'clamp(2.4rem, 5vw, 3.4rem)', fontWeight: 600, lineHeight: 1 }}>
                <AnimatedNumber value={price} /> <span style={{ fontSize: '0.45em' }}>FCFA</span>
              </p>
              <p style={{ position: 'relative', fontSize: 14.5, opacity: 0.85, marginTop: 10, marginBottom: 26 }}>7 jours en vidéo · mises à jour 1 an · accès après paiement</p>
              <p style={{ position: 'relative', fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Comment ça se passe</p>
              <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 28 }}>
                {[['0 F', 'aujourd’hui, pour t’inscrire'], ['Contact', 'par e-mail ou WhatsApp'], [`${frNum(price)} F`, 'payé à l’activation de ton accès']].map(([a, b]) => (
                  <div key={a} style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.22)', borderRadius: 12, padding: '12px 6px', textAlign: 'center' }}>
                    <p style={{ fontSize: 16, fontWeight: 800 }}>{a}</p>
                    <p style={{ fontSize: 11.5, opacity: 0.85, marginTop: 3, lineHeight: 1.35 }}>{b}</p>
                  </div>
                ))}
              </div>
              <motion.a
                href={JOIN}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{ position: 'relative', marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: '#fff', color: RED, padding: '14px 26px', borderRadius: 12, fontSize: 15.5, fontWeight: 700, textDecoration: 'none', boxShadow: '0 12px 30px rgba(0,0,0,0.18)' }}
              >
                Je m&apos;inscris gratuitement <ArrowRight size={18} />
              </motion.a>
              <p style={{ position: 'relative', fontSize: 12, opacity: 0.8, marginTop: 12, textAlign: 'center' }}>Moyens de paiement précisés lors de l’activation de ton accès.</p>
            </motion.div>
          </div>

        </Section>

        {/* ── INSCRIPTION (sur le site) ── */}
        <section ref={joinRef} id="inscription" className="fo-section" style={{ position: 'relative', padding: '96px 20px', scrollMarginTop: 64, background: SURFACE }}>
          <div className="fo-join" style={{ maxWidth: 1080, margin: '0 auto', display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: 48, alignItems: 'start' }}>
            <motion.div {...upView()}>
              <Eyebrow>Inscription</Eyebrow>
              <h2 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 'clamp(1.9rem, 4.2vw, 3rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: INK, marginBottom: 18 }}>
                Inscris-toi. <Red>C&apos;est gratuit.</Red>
              </h2>
              <div style={{ display: 'grid', gap: 18, marginTop: 28 }}>
                {[
                  ['Tu t’inscris ici', 'Prénom, e-mail, WhatsApp. Une minute, sans paiement.'],
                  ['On te contacte personnellement', 'Par e-mail ou WhatsApp pour le paiement et l’activation immédiate de ton accès.'],
                  ['Tu décides', `Si tu veux l’accès, tu règles ${priceLabel} et tu reçois les vidéos. Sinon, rien à faire.`],
                ].map(([t, s], i) => (
                  <div key={t} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <span style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0, background: i === 0 ? RED : '#fff', border: `2px solid ${RED}`, color: i === 0 ? '#fff' : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 600 }}>{i + 1}</span>
                    <div>
                      <p style={{ fontSize: 16.5, fontWeight: 700, color: INK }}>{t}</p>
                      <p style={{ fontSize: 15, color: MUTED, lineHeight: 1.55, marginTop: 3 }}>{s}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 28, padding: '16px 18px', borderRadius: 16, background: SOFT, border: `1px solid ${RED_TINT}`, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <Lock size={18} color={RED} style={{ marginTop: 2, flexShrink: 0 }} />
                <p style={{ fontSize: 14, lineHeight: 1.6, color: MUTED }}>
                  Tes coordonnées restent privées : pas de liste publique, pas de partage, aucun ajout automatique à un groupe. Elles servent uniquement à te recontacter au sujet d&apos;IA LEVERAGE.
                </p>
              </div>
            </motion.div>
            <motion.div {...upView(0.1)} className="ial-scope">
              <WaitlistForm />
            </motion.div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <Section id="faq">
          <SectionHead eyebrow="FAQ" title="Questions fréquentes" />
          <motion.div {...upView()} style={{ maxWidth: 760, margin: '0 auto', borderRadius: 24, padding: '6px 32px', background: '#fff', border: `1px solid ${LINE}`, boxShadow: CARD_SHADOW }} className="fo-faq">
            {FAQS.map(f => <FaqItem key={f.q} q={f.q} a={f.a} />)}
          </motion.div>
        </Section>

        {/* ── APPEL FINAL (bandeau rouge) ── */}
        <section className="fo-band" style={{ position: 'relative', padding: '96px 20px 110px', background: `linear-gradient(160deg, ${RED} 0%, ${RED_DEEP} 100%)`, color: '#fff', overflow: 'hidden' }}>
          <div aria-hidden style={{ position: 'absolute', bottom: -200, left: -150, width: 560, height: 560, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.14), transparent 70%)' }} />
          <div style={{ position: 'relative', maxWidth: 960, margin: '0 auto' }}>
            <h2 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 'clamp(2rem, 5vw, 3.4rem)', lineHeight: 1.05, letterSpacing: '-0.03em', textAlign: 'center', marginBottom: 32 }}>
              <Words text="Tes compétences." inView /><br /><Words text="Quel levier demain ?" inView delay={0.25} />
            </h2>
            <motion.div {...upView(0.1)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <motion.a href={JOIN} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: '#fff', color: RED, padding: '14px 26px', borderRadius: 12, fontSize: 15.5, fontWeight: 700, textDecoration: 'none', boxShadow: '0 12px 30px rgba(0,0,0,0.18)' }}>
                Je m&apos;inscris gratuitement <ArrowRight size={18} />
              </motion.a>
              <p style={{ fontSize: 13.5, opacity: 0.85 }}>Inscription gratuite · {priceLabel} pour accéder aux vidéos</p>
            </motion.div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="fo-footer" style={{ borderTop: `1px solid ${LINE}`, padding: '24px 20px' }}>
          <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="Ozirus" style={{ height: 22, filter: 'brightness(0)', opacity: 0.5 }} />
              <span style={{ fontSize: 13, color: FAINT }}>IA LEVERAGE · © {new Date().getFullYear()} Ozirus Agency</span>
            </div>
            <div style={{ display: 'flex', gap: 20, fontSize: 13, flexWrap: 'wrap' }}>
              <Link href={siteHref('/')} style={{ color: FAINT, textDecoration: 'none' }}>Accueil</Link>
              <Link href={siteHref('/terms')} style={{ color: FAINT, textDecoration: 'none' }}>Conditions</Link>
              <Link href={siteHref('/privacy')} style={{ color: FAINT, textDecoration: 'none' }}>Confidentialité</Link>
              <CookieSettingsLink style={{ color: FAINT }} />
              <a href="mailto:wilfried@ozirus.agency" style={{ color: FAINT, textDecoration: 'none' }}>wilfried@ozirus.agency</a>
            </div>
          </div>
        </footer>

        {/* ── CTA collant mobile ── */}
        <motion.div className="fo-sticky" data-hidden={!showSticky} initial={{ y: '110%' }} animate={{ y: showSticky ? '0%' : '110%' }} transition={{ duration: 0.4, ease: EASE }} style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 60, padding: '12px 16px calc(12px + env(safe-area-inset-bottom))', gap: 12, alignItems: 'center', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)', borderTop: `1px solid ${LINE}`, boxShadow: '0 -10px 30px rgba(20,10,12,0.08)' }}>
          <div style={{ flex: 1, lineHeight: 1.25 }}>
            <p style={{ fontSize: 15, fontWeight: 800 }}>IA LEVERAGE <span style={{ fontSize: 12, fontWeight: 500, color: FAINT, whiteSpace: 'nowrap' }}>· {frNum(price)} F</span></p>
            <p style={{ fontSize: 12, color: RED, fontWeight: 600 }}>Inscription gratuite</p>
          </div>
          <a href={JOIN} tabIndex={showSticky ? 0 : -1} style={{ padding: '13px 18px', borderRadius: 12, textDecoration: 'none', background: RED, color: '#fff', fontWeight: 700, fontSize: 14.5, whiteSpace: 'nowrap' }}>S&apos;inscrire</a>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
