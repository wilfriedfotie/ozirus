import type { CSSProperties, ReactNode } from 'react';
import type { Region } from '@/lib/currency';
import s from './projectArt.module.css';

/**
 * Illustrations SVG des mini motions (ProjectMotion.tsx) : une scène dessinée par plan, repère 400 × 260.
 * Les fonds débordent largement du repère : la scène remplit son cadre à tous les formats.
 * Mouvement : `<A k="…" at={…}>` (projectArt.module.css). Sans animation, on voit l'état final.
 */
const INK = '#171524';
const SKIN = '#8A5434';
const HAIR = '#1D1416';

type Kind = 'rise' | 'pop' | 'come' | 'leave' | 'draw' | 'grow' | 'shake' | 'float' | 'steam' | 'blink' | 'nod' | 'tap';
/** Élément animé : départ à `at` s ; `dx`/`dy` = d'où il vient (`come`) ou vers où il part (`leave`). */
function A({ k, at = 0, dx = 0, dy = 0, children }: { k: Kind; at?: number; dx?: number; dy?: number; children: ReactNode }) {
  return <g className={s[k]} style={{ '--at': `${at}s`, '--dx': `${dx}px`, '--dy': `${dy}px` } as CSSProperties}>{children}</g>;
}
const At = ({ x, y, r = 0, z = 1, children }: { x: number; y: number; r?: number; z?: number; children: ReactNode }) =>
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${z})`}>{children}</g>;

const T = ({ x, y, children, size = 16, fill = INK, anchor = 'middle', weight = 700 }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number }) =>
  <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={weight}>{children}</text>;

/** Mur + sol, bien plus larges que le repère. */
function Room({ wall, floor, y = 208 }: { wall: string; floor: string; y?: number }) {
  return <><rect x={-900} y={-900} width={2200} height={900 + y} fill={wall} /><rect x={-900} y={y} width={2200} height={1200} fill={floor} /></>;
}

/** Buste, origine à la base du cou. */
function Person({ shirt, look, skin = SKIN, happy = true }: { shirt: string; look: 'isma' | 'manu' | 'bun' | 'short'; skin?: string; happy?: boolean }) {
  return (
    <g>
      {look === 'manu' && <><circle cx={0} cy={-26} r={45} fill={HAIR} /><circle cx={-30} cy={-4} r={20} fill={HAIR} /><circle cx={30} cy={-4} r={20} fill={HAIR} /></>}
      {look === 'bun' && <circle cx={4} cy={-62} r={15} fill={HAIR} />}
      <path d="M-56 110 V62 Q-56 20 -14 20 H14 Q56 20 56 62 V110 Z" fill={shirt} />
      <path d="M-12 4 H12 V22 Q0 34 -12 22 Z" fill={skin} />
      <path d="M-12 12 Q0 22 12 12 V17 Q0 27 -12 17 Z" fill="#0003" />
      <circle cx={-28} cy={-14} r={6} fill={skin} /><circle cx={28} cy={-14} r={6} fill={skin} />
      <rect x={-28} y={-48} width={56} height={62} rx={27} fill={skin} />
      {look === 'isma' && <><path d="M-30 -24 V-16 H-25 V-26 Z M30 -24 V-16 H25 V-26 Z" fill={HAIR} /><path d="M-32 -26 Q-32 -62 0 -62 Q32 -62 32 -26 Q0 -36 -32 -26 Z" fill="#1F5A3E" /><path d="M-32 -26 Q0 -38 32 -26 V-20 Q0 -31 -32 -20 Z" fill="#17442F" /></>}
      {(look === 'bun' || look === 'short') && <path d="M-29 -16 Q-33 -54 0 -54 Q33 -54 29 -16 Q24 -36 4 -36 Q-20 -36 -29 -16 Z" fill={HAIR} />}
      <A k="blink"><ellipse cx={-11} cy={-13} rx={3.4} ry={4} fill={HAIR} /><ellipse cx={11} cy={-13} rx={3.4} ry={4} fill={HAIR} /></A>
      <path d="M-17 -24 Q-11 -28 -5 -25 M5 -25 Q11 -28 17 -24" stroke={HAIR} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-5} rx={5} ry={4} fill="#0002" />
      {look === 'isma' && <path d="M-15 4 Q-8 -4 0 0 Q8 -4 15 4 Q7 6 0 4 Q-7 6 -15 4 Z" fill={HAIR} />}
      {look === 'manu' && <><g fill="none" stroke={HAIR} strokeWidth={2.6}><circle cx={-11} cy={-13} r={9.5} /><circle cx={11} cy={-13} r={9.5} /></g><circle cx={-29} cy={0} r={3.5} fill="#F2B632" /><circle cx={29} cy={0} r={3.5} fill="#F2B632" /></>}
      {happy
        ? <path d={look === 'isma' ? 'M-7 7 Q0 13 7 7 Z' : 'M-9 3 Q0 13 9 3 Z'} fill="#fff" />
        : <path d="M-7 7 Q0 2 7 7" stroke={HAIR} strokeWidth={2.4} fill="none" strokeLinecap="round" />}
    </g>
  );
}

/** Ozia, l'IA d'Ozirus : petit personnage violet au chignon. */
function Ozia() {
  return (
    <A k="float">
      <circle cx={0} cy={-46} r={11} fill={HAIR} />
      <path d="M-38 6 Q-38 -40 0 -40 Q38 -40 38 6 Q38 42 0 42 Q-38 42 -38 6 Z" fill="#7967FF" />
      <path d="M-25 2 Q-25 -27 0 -27 Q25 -27 25 2 Q25 20 0 20 Q-25 20 -25 2 Z" fill={SKIN} />
      <path d="M-25 -2 Q-24 -28 0 -28 Q24 -28 25 -2 Q15 -17 0 -17 Q-15 -17 -25 -2 Z" fill={HAIR} />
      <A k="blink"><circle cx={-9} cy={-2} r={3.4} fill={HAIR} /><circle cx={9} cy={-2} r={3.4} fill={HAIR} /></A>
      <path d="M-7 7 Q0 14 7 7 Z" fill="#fff" />
    </A>
  );
}

/** Hazi, l'agent de Hazinance. */
function Hazi() {
  return (
    <A k="float">
      <path d="M0 -44 V-58" stroke="#24634A" strokeWidth={5} /><circle cx={0} cy={-62} r={7} fill="#F2B632" />
      <rect x={-42} y={-46} width={84} height={72} rx={28} fill="#24634A" />
      <rect x={-30} y={-32} width={60} height={42} rx={19} fill="#0F2C20" />
      <A k="blink"><circle cx={-12} cy={-13} r={5} fill="#8CF0C0" /><circle cx={12} cy={-13} r={5} fill="#8CF0C0" /></A>
      <path d="M-8 0 Q0 7 8 0" stroke="#8CF0C0" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M-26 32 H26 L20 60 Q0 68 -20 60 Z" fill="#2E7D5D" />
    </A>
  );
}

function Phone({ children, frame = INK }: { children?: ReactNode; frame?: string }) {
  return <><rect x={-54} y={-100} width={108} height={200} rx={20} fill={frame} /><rect x={-47} y={-93} width={94} height={186} rx={14} fill="#fff" /><rect x={-14} y={-88} width={28} height={7} rx={3.5} fill={frame} />{children}</>;
}

function Bubble({ w, children, fill = '#fff', color = INK, side = 'left', size = 16 }: { w: number; children: ReactNode; fill?: string; color?: string; side?: 'left' | 'right'; size?: number }) {
  return <><path d={side === 'left' ? `M6 28 L-6 44 L24 36 Z` : `M${w - 6} 28 L${w + 6} 44 L${w - 24} 36 Z`} fill={fill} /><rect width={w} height={38} rx={14} fill={fill} /><T x={w / 2} y={24.5} fill={color} size={size}>{children}</T></>;
}

const Steam = ({ x, y }: { x: number; y: number }) => <g fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
  {[0, 1, 2].map(i => <A key={i} k="steam" at={i * 0.5}><path d={`M${x + i * 16} ${y} q-8 -10 0 -20 t0 -20`} /></A>)}
</g>;
const Tick = ({ r = 18, fill = '#1E8A54' }: { r?: number; fill?: string }) => <><circle r={r} fill={fill} /><path d={`M${-r * 0.42} 0 L${-r * 0.1} ${r * 0.34} L${r * 0.46} ${-r * 0.32}`} stroke="#fff" strokeWidth={r * 0.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>;
const Coin = ({ r = 14 }: { r?: number }) => <><circle r={r} fill="#F2B632" /><circle r={r * 0.68} fill="none" stroke="#C98A12" strokeWidth={r * 0.16} /></>;
const Jar = ({ color }: { color: string }) => <><rect x={-13} y={-44} width={26} height={9} rx={3} fill={INK} /><path d="M-11 -36 H11 L16 -26 V-4 Q16 0 12 0 H-12 Q-16 0 -16 -4 V-26 Z" fill={color} /><rect x={-16} y={-23} width={32} height={14} fill="#fff" /></>;
const Plant = () => <><path d="M0 -20 Q-34 -40 -28 -72 Q-2 -58 0 -20 Q2 -66 30 -80 Q38 -42 0 -20" fill="#3C8A5E" /><path d="M-18 -22 H18 L13 10 H-13 Z" fill="#C9683C" /></>;
const WifiOff = ({ color = '#D8443A' }: { color?: string }) => <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round"><path d="M-30 -8 Q0 -34 30 -8 M-18 6 Q0 -9 18 6" /><circle cy={18} r={2} /><path d="M-28 -28 L28 24" stroke={INK} /></g>;
const Laptop = ({ children }: { children?: ReactNode }) => <><rect x={-66} y={-84} width={132} height={86} rx={9} fill={INK} /><rect x={-59} y={-77} width={118} height={72} rx={4} fill="#fff" />{children}<path d="M-82 2 H82 L76 11 H-76 Z" fill="#B9B6C9" /></>;

/** Fenêtre : nuit (lune, étoiles) ou matin (soleil qui se lève). */
function Window({ morning = false }: { morning?: boolean }) {
  return (
    <>
      <rect x={-56} y={-62} width={112} height={124} rx={10} fill="#fff" />
      <svg x={-48} y={-54} width={96} height={108} viewBox="0 0 96 108">
        <rect width={96} height={108} fill={morning ? '#BFE3FF' : '#221C4E'} />
        {morning
          ? <><A k="come" at={0.3} dy={60}><circle cx={50} cy={52} r={21} fill="#FFC23D" /></A><path d="M0 84 Q30 62 58 82 T96 76 V108 H0 Z" fill="#6DBB8B" /></>
          : <><circle cx={62} cy={32} r={17} fill="#FFE9A8" /><circle cx={54} cy={27} r={15} fill="#221C4E" />{[[18, 22], [30, 56], [76, 70], [14, 80]].map(([x, y], i) => <A key={i} k="blink" at={i * 0.4}><circle cx={x} cy={y} r={2.4} fill="#fff" /></A>)}<path d="M0 90 H18 V76 H36 V94 H52 V70 H70 V88 H96 V108 H0 Z" fill="#140F33" /></>}
      </svg>
      <path d="M0 -54 V54 M-48 0 H48" stroke="#fff" strokeWidth={6} />
    </>
  );
}

function Clock({ h, m }: { h: number; m: number }) {
  return <><circle r={29} fill="#fff" /><circle r={29} fill="none" stroke={INK} strokeWidth={5} /><g stroke={INK} strokeWidth={4.5} strokeLinecap="round"><path d="M0 0 V-13" transform={`rotate(${h * 30 + m / 2})`} /><path d="M0 0 V-19" transform={`rotate(${m * 6})`} /></g></>;
}

/** Boutique, auvent rayé. */
function Shop({ awning, lit = true, name }: { awning: string; lit?: boolean; name: string }) {
  return (
    <>
      <rect x={-78} y={-112} width={156} height={112} fill="#FFF8EC" />
      <rect x={-78} y={-128} width={156} height={28} rx={5} fill={INK} /><T x={0} y={-109} fill="#fff" size={15}>{name}</T>
      {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${-84 + i * 28} -100 h28 v20 a14 12 0 0 1 -28 0 Z`} fill={i % 2 ? '#fff' : awning} />)}
      <rect x={-66} y={-58} width={76} height={42} rx={4} fill={lit ? '#FFDF8A' : '#CBD5E0'} />
      <At x={-46} y={-16} z={0.62}><Jar color="#E2574C" /></At><At x={-26} y={-16} z={0.62}><Jar color="#3C8A5E" /></At><At x={-6} y={-16} z={0.62}><Jar color="#7967FF" /></At>
      <path d="M24 0 V-62 H62 V0 Z" fill="#8A5A34" /><circle cx={54} cy={-28} r={3} fill="#F2B632" />
    </>
  );
}

const Kitchen = () => (
  <>
    <Room wall="#F4CF9A" floor="#8A5A34" y={196} />
    <g stroke="#E9BD81" strokeWidth={2}>{[30, 74, 118, 162].map(y => <path key={y} d={`M-900 ${y} H1300`} />)}</g>
    <rect x={-300} y={82} width={420} height={8} rx={4} fill="#8A5A34" />
    <At x={24} y={82}><path d="M-18 0 V-22 H18 V0 Z" fill="#C9683C" /><path d="M-22 -22 H22" stroke={INK} strokeWidth={4} /></At>
    <At x={72} y={82} z={0.9}><Jar color="#E2574C" /></At><At x={104} y={82} z={0.75}><Jar color="#3C8A5E" /></At><At x={-40} y={82}><Plant /></At>
    <rect x={-900} y={196} width={2200} height={12} fill="#6D4324" />
  </>
);

const Money = {
  bank: <><path d="M-34 -20 L0 -42 L34 -20 Z" fill="#24634A" /><path d="M-26 -16 V12 M-9 -16 V12 M9 -16 V12 M26 -16 V12" stroke="#fff" strokeWidth={9} /><rect x={-36} y={12} width={72} height={10} rx={3} fill="#24634A" /></>,
  phone: <At x={0} y={-6} z={0.36}><Phone><At x={0} y={0} z={2.2}><Coin /></At></Phone></At>,
  cash: <><rect x={-34} y={-22} width={68} height={38} rx={6} fill="#58B68A" /><circle cy={-3} r={11} fill="#D4F5E4" /><rect x={-28} y={-14} width={68} height={38} rx={6} fill="#3C8A5E" /><circle cx={6} cy={5} r={11} fill="#D4F5E4" /></>,
  jar: <><rect x={-24} y={-26} width={48} height={50} rx={11} fill="#ffffffb0" /><rect x={-19} y={-34} width={38} height={9} rx={4} fill="#C9683C" /><At x={-8} y={12}><Coin r={10} /></At><At x={9} y={10}><Coin r={10} /></At><At x={0} y={-4}><Coin r={10} /></At></>,
};

function Quote({ total }: { total: string }) {
  return (
    <>
      <rect x={-70} y={-92} width={140} height={178} rx={10} fill="#fff" />
      <T x={-54} y={-64} anchor="start" size={20}>Devis</T>
      {['Dépose', 'Carrelage', 'Plomberie'].map((t, i) => (
        <g key={t}><A k="rise" at={0.7 + i * 0.45}><T x={-54} y={-32 + i * 28} anchor="start" size={15} weight={500}>{t}</T></A>
          <g stroke="#C9BFFF" strokeWidth={7} strokeLinecap="round"><A k="draw" at={0.9 + i * 0.45}><path pathLength={1} d={`M30 ${-37 + i * 28} H52`} /></A></g></g>
      ))}
      <path d="M-54 40 H54" stroke="#E4DFFA" strokeWidth={3} />
      <A k="pop" at={2.2}><T x={0} y={68} size={total.length > 10 ? 15.5 : 20} fill="#5037BD">{total}</T></A>
    </>
  );
}

export function projectArt(name: string, region: Region): ReactNode[] {
  const africa = region === 'africa';
  switch (name) {
    case 'YAKA': return [
      <>
        <Kitchen />
        <At x={118} y={118} z={1.15}><A k="nod"><Person look="isma" shirt="#2F6B4B" happy={false} /></A></At>
        <rect x={-900} y={196} width={2200} height={300} fill="#8A5A34" /><rect x={-900} y={196} width={2200} height={12} fill="#6D4324" />
        <Steam x={152} y={160} /><path d="M66 164 H178 Q174 200 122 200 Q70 200 66 164 Z" fill={INK} /><path d="M176 170 H226" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <At x={312} y={122} r={8} z={0.82}><A k="shake"><Phone><rect x={-47} y={-93} width={94} height={186} rx={14} fill="#1F5A3E" /><At x={0} y={-16}><circle r={28} fill="#ffffff26" /><path d="M-12 -14 q-6 4 -3 12 q6 14 19 19 q8 2 11 -4 l-8 -8 l-6 3 q-7 -4 -9 -10 l4 -5 Z" fill="#fff" /></At><circle cx={-22} cy={58} r={13} fill="#D8443A" /><circle cx={22} cy={58} r={13} fill="#4CC38A" /></Phone></A></At>
        <g fill="none" stroke="#D8443A" strokeWidth={6} strokeLinecap="round"><A k="blink"><path d="M250 70 q-14 18 -8 40 M380 82 q12 20 4 44" /></A></g>
        <At x={352} y={44}><A k="pop" at={1.2}><circle r={22} fill="#D8443A" /><T x={0} y={8} fill="#fff" size={23}>3</T></A></At>
      </>,
      <>
        <Room wall="#CFE6D6" floor="#B98254" />
        <At x={20} y={208}><Plant /></At>
        <rect x={30} y={132} width={176} height={92} rx={24} fill="#C9683C" /><rect x={18} y={168} width={200} height={56} rx={20} fill="#B45A31" />
        <At x={116} y={116} z={1.1}><A k="nod"><Person look="manu" shirt="#E3A04B" /></A></At>
        <path d="M150 196 Q180 208 188 176" stroke="#E3A04B" strokeWidth={22} fill="none" strokeLinecap="round" /><rect x={176} y={138} width={24} height={42} rx={5} fill={INK} /><circle cx={190} cy={176} r={11} fill={SKIN} />
        <At x={302} y={134} z={1.18}><Phone><rect x={-47} y={-76} width={94} height={26} fill="#1F5A3E" /><T x={0} y={-58} fill="#fff" size={14}>YAKA</T></Phone></At>
        <At x={262} y={94}><A k="come" at={0.6} dx={-70} dy={60}><Bubble w={120} side="right" fill="#BFEBCF" size={15}>{africa ? '2 poulets braisés' : '2 poulets rôtis'}</Bubble></A></At>
        <At x={226} y={148}><A k="pop" at={1.5}><Bubble w={116}>C’est noté !</Bubble></A></At>
        <At x={236} y={206}><A k="pop" at={2.2}><Bubble w={136}>On livre où ?</Bubble></A></At>
      </>,
      <>
        <Room wall="#F9DDB0" floor="#EEC588" />
        <circle cx={200} cy={130} r={122} fill="#FCEBCB" />
        <At x={200} y={130} z={1.16}><Phone><T x={0} y={-52} size={14} weight={500}>À payer</T><T x={0} y={-26} size={africa ? 16 : 25}>{africa ? '6 500 FCFA' : '24 €'}</T><At x={0} y={26}><A k="pop" at={1.7}><Tick r={30} /></A></At><A k="rise" at={2}><T x={0} y={80} fill="#1E8A54">Payé</T></A></Phone></At>
        {[[-120, -40, 0.3], [-140, 40, 0.55], [130, -60, 0.8], [140, 50, 1.05]].map(([dx, dy, at], i) => <At key={i} x={200} y={130}><A k="leave" at={at} dx={-dx} dy={-dy}><At x={dx} y={dy}><Coin r={18} /></At></A></At>)}
        {[[62, 60], [340, 66], [50, 190], [350, 186]].map(([x, y], i) => <At key={i} x={x} y={y}><A k="pop" at={1.9 + i * 0.1}><path d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" fill="#2F6B4B" /></A></At>)}
      </>,
      <>
        <Kitchen />
        <At x={128} y={112} z={1.2}><A k="nod"><Person look="isma" shirt="#2F6B4B" /></A></At>
        <rect x={-900} y={196} width={2200} height={300} fill="#8A5A34" /><rect x={-900} y={196} width={2200} height={12} fill="#6D4324" />
        <Steam x={176} y={140} />
        <ellipse cx={120} cy={196} rx={70} ry={13} fill="#fff" /><path d="M72 190 Q76 150 122 152 Q164 154 168 190 Z" fill="#B7662A" /><path d="M84 184 Q92 162 118 160" stroke="#E29A55" strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M162 176 Q186 170 190 152" stroke="#B7662A" strokeWidth={14} fill="none" strokeLinecap="round" /><circle cx={192} cy={148} r={7} fill="#fff" /><path d="M66 192 q10 -14 20 -2 M158 192 q12 -12 22 0" stroke="#3C8A5E" strokeWidth={7} fill="none" strokeLinecap="round" />
        <svg x={234} y={18} width={150} height={134} viewBox="0 0 150 134"><A k="come" at={0.5} dy={134}><rect x={8} y={0} width={134} height={150} rx={6} fill="#fff" /><T x={75} y={28} size={16}>Commande</T><T x={75} y={60} size={16} weight={500}>2 × {africa ? 'Poulet' : 'Poulet rôti'}</T><T x={75} y={86} size={16} weight={500}>Livraison</T><T x={75} y={114} size={17} fill="#1E8A54">Déjà payée</T></A></svg>
        <rect x={228} y={148} width={162} height={50} rx={12} fill={INK} /><rect x={242} y={150} width={134} height={6} rx={3} fill="#000" /><A k="blink"><circle cx={250} cy={178} r={5} fill="#4CC38A" /></A>
      </>,
    ];
    case 'Hazinance': return [
      <>
        <Room wall="#BFE4D2" floor="#8FCBAF" />
        <At x={200} y={150} z={1.1}><A k="nod"><Person look="short" shirt="#F2B632" happy={false} /></A></At>
        <A k="pop" at={0.4}><T x={200} y={74} size={34} fill="#24634A">?</T></A>
        {([['bank', 74, 88, africa ? 'Banque' : 'Banque'], ['phone', 326, 82, africa ? 'Mobile Money' : 'Livret'], ['cash', 66, 194, 'Espèces'], ['jar', 334, 190, africa ? 'Tontine' : 'Placements']] as const).map(([m, x, y, label], i) =>
          <At key={m} x={x} y={y} z={1.1}><A k="pop" at={0.4 + i * 0.3}><A k="float" at={i * 0.5}>{Money[m]}<T x={0} y={46} size={15}>{label}</T></A></A></At>)}
      </>,
      <>
        <Room wall="#BFE4D2" floor="#8FCBAF" />
        <circle cx={200} cy={130} r={122} fill="#D9F2E6" />
        {([['bank', -130, -46], ['phone', 130, -50], ['cash', -134, 52], ['jar', 132, 50]] as const).map(([m, dx, dy], i) =>
          <At key={m} x={200} y={130}><A k="leave" at={0.4 + i * 0.22} dx={-dx} dy={-dy}><At x={dx} y={dy} z={1.1}>{Money[m]}</At></A></At>)}
        <At x={200} y={130} z={1.2}><Phone>
          <g fill="none" strokeWidth={15} transform="translate(0 -20) rotate(-90)">{[['#24634A', 'M0 -30 A30 30 0 1 1 -28.5 -9.3', 1.3], ['#F2B632', 'M-30 0 A30 30 0 0 1 -9 -28.6', 1.8]].map(([c, d, at]) => <g key={c} stroke={c as string}><A k="draw" at={at as number}><path pathLength={1} d={d as string} /></A></g>)}</g>
          <A k="rise" at={2}><T x={0} y={42} size={13} weight={500}>Au total</T><T x={0} y={64} size={africa ? 17 : 20}>{africa ? '1 230 000' : '12 300 €'}</T>{africa && <T x={0} y={82} size={13}>FCFA</T>}</A>
        </Phone></At>
      </>,
      <>
        <Room wall="#BFE4D2" floor="#8FCBAF" />
        <At x={290} y={104}><rect x={-62} y={-60} width={124} height={118} rx={12} fill="#fff" /><path d="M-62 -34 V-48 Q-62 -60 -50 -60 H50 Q62 -60 62 -48 V-34 Z" fill="#E2574C" /><g fill="#D9F2E6">{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-50 + (i % 4) * 26} y={-24 + Math.floor(i / 4) * 26} width={20} height={19} rx={4} />)}</g><At x={38} y={12}><A k="pop" at={0.8}><Tick r={19} /></A></At></At>
        <At x={112} y={168} z={1.25}><Hazi /></At>
        <At x={104} y={20}><A k="pop" at={1.4}><Bubble w={africa ? 236 : 206} size={africa ? 16 : 17} fill={INK} color="#fff">{africa ? '50 000 FCFA de côté ?' : '500 € de côté ?'}</Bubble></A></At>
        <ellipse cx={112} cy={246} rx={48} ry={7} fill="#24634A40" />
      </>,
      <>
        <Room wall="#CDEBFA" floor="#8FCBAF" />
        <A k="float"><path d="M30 60 q4 -20 24 -16 q12 -18 32 -4 q22 -2 20 20 Z" fill="#fff" /></A>
        <At x={262} y={208} z={1}><A k="grow" at={0.9}><rect x={-10} y={-96} width={118} height={96} fill="#FFE7BE" /><rect x={-10} y={-108} width={124} height={16} rx={4} fill="#24634A" /><rect x={34} y={-70} width={56} height={46} rx={5} fill="#FFDF8A" /><path d="M62 -70 V-24 M34 -47 H90" stroke="#fff" strokeWidth={4} /></A></At>
        <At x={176} y={208} z={1.06}><Shop awning="#3C8A5E" name="Ma boutique" /></At>
        <At x={352} y={100}><A k="pop" at={1.7}><path d="M0 0 V-48" stroke={INK} strokeWidth={5} strokeLinecap="round" /><path d="M2 -46 L38 -34 L2 -22 Z" fill="#E2574C" /></A></At>
        <At x={42} y={168} z={0.62}><Hazi /></At>
        <rect x={60} y={226} width={280} height={18} rx={9} fill="#fff" /><g stroke="#24634A" strokeWidth={18} strokeLinecap="round"><A k="draw" at={1}><path pathLength={1} d="M69 235 H242" /></A></g><At x={246} y={235}><A k="pop" at={1.6}><Tick r={17} /></A></At>
      </>,
    ];
    case 'Ozia': return [
      <>
        <Room wall="#B9AEEB" floor="#6E5BC4" y={200} />
        <At x={92} y={96} z={1.12}><Window /></At>
        <At x={200} y={62} z={1.05}><Clock h={8} m={45} /></At><T x={200} y={118} size={22}>20:45</T>
        <At x={-70} y={200}><Plant /></At>
        <rect x={-900} y={200} width={2200} height={12} fill="#4B3A9A" />
        <At x={300} y={190} z={1.12}><Laptop><A k="pop" at={1.5}><T x={0} y={-50} size={15}>Demande</T><g fill="#C9BFFF">{[-42, -14, 14].map(x => <rect key={x} x={x} y={-38} width={24} height={22} rx={3} />)}</g></A></Laptop></At>
        <At x={300} y={134}><A k="leave" at={0.6} dx={150} dy={74}><At x={-150} y={-74} r={-8}><rect x={-32} y={-21} width={64} height={42} rx={5} fill="#fff" /><path d="M-32 -18 L0 6 L32 -18" stroke="#7967FF" strokeWidth={5} fill="none" /></At></A></At>
        <At x={358} y={84}><A k="pop" at={1.5}><circle r={17} fill="#E2574C" /><T x={0} y={7} fill="#fff" size={19}>1</T></A></At>
      </>,
      <>
        <Room wall="#CFC6F8" floor="#8E7DE0" />
        <At x={284} y={208}><rect x={-62} y={-176} width={124} height={176} rx={10} fill="#5037BD" />{[-168, -112, -56].map(y => <g key={y}><rect x={-54} y={y} width={108} height={48} rx={6} fill="#6A53E6" /><rect x={-16} y={y + 26} width={32} height={7} rx={3.5} fill="#fff" /><rect x={-20} y={y + 9} width={40} height={11} rx={3} fill="#E7E2FF" /></g>)}</At>
        <At x={236} y={158}><A k="come" at={0.5} dx={46} dy={0}><path d="M-60 -52 H-26 L-18 -42 H36 V26 H-60 Z" fill="#F2B632" /><rect x={-48} y={-34} width={74} height={50} rx={3} fill="#fff" /><path d="M-60 -24 H36 V26 Q36 32 30 32 H-54 Q-60 32 -60 26 Z" fill="#FFCB55" /><T x={-12} y={10}>Dossier</T></A></At>
        <At x={92} y={160} z={1.25}><Ozia /></At>
        <At x={104} y={60}><A k="pop" at={1.5}><path d="M-62 0 L-42 -24 H62 V24 H-42 Z" fill="#fff" /><circle cx={-42} cy={0} r={5} fill="#7967FF" /><T x={14} y={6} size={17}>Vos tarifs</T></A></At>
        <At x={274} y={112}><A k="pop" at={1.1}><Tick /></A></At><At x={170} y={42}><A k="pop" at={2}><Tick /></A></At>
      </>,
      <>
        <Room wall="#B9AEEB" floor="#6E5BC4" y={214} />
        <At x={44} y={82} z={0.96}><Window /></At>
        <At x={278} y={132} z={1.24}><Quote total={africa ? '1 500 000 FCFA' : '3 000 €'} /></At>
        <At x={98} y={180} z={1.1}><Ozia /></At>
        <At x={150} y={168} z={0.92}><A k="tap"><path d="M0 24 L34 -34 L46 -27 L12 31 L-3 38 Z" fill="#F2B632" /><path d="M0 24 L12 31 L-3 38 Z" fill={INK} /></A></At>
      </>,
      <>
        <Room wall="#FBE7C6" floor="#B98254" y={204} />
        <At x={62} y={86}><Window morning /></At><At x={352} y={58} z={0.9}><Clock h={7} m={30} /></At><T x={352} y={106} size={20}>07:30</T>
        <At x={176} y={120} z={1.15}><A k="nod"><Person look="bun" shirt="#7967FF" /></A></At>
        <rect x={-900} y={204} width={2200} height={300} fill="#B98254" /><rect x={-900} y={204} width={2200} height={11} fill="#8A5A34" />
        <Steam x={62} y={160} /><path d="M52 166 H102 V194 Q102 208 88 208 H66 Q52 208 52 194 Z" fill="#fff" /><path d="M102 174 q18 0 16 14 q-2 10 -16 8" stroke="#fff" strokeWidth={7} fill="none" />
        <At x={286} y={196} z={1.05}><Laptop><T x={0} y={-52} size={17}>Devis prêt</T><A k="tap" at={0.8}><rect x={-44} y={-40} width={88} height={27} rx={13} fill="#5037BD" /><T x={0} y={-21} fill="#fff" size={15}>Envoyer</T></A></Laptop></At>
        <At x={272} y={66}><A k="come" at={1.5} dy={50}><path d="M-34 0 L38 -30 L14 30 L0 10 Z" fill="#fff" /><path d="M38 -30 L0 10 L0 28 L10 16" fill="#C9BFFF" /></A></At>
        <g stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none"><A k="draw" at={1.6}><path pathLength={1} d="M226 112 Q214 92 236 74" /></A></g>
      </>,
    ];
    default: {
      const jar = africa ? '#F2B632' : '#8A5434';
      const item = africa ? 'Huile 1 L' : 'Café 1 kg';
      return [
        <>
          <Room wall="#C3CBDD" floor="#8D93A8" />
          <A k="float"><path d="M236 62 q4 -26 32 -22 q16 -24 44 -6 q30 -2 28 28 Z" fill="#7C849C" /></A>
          <At x={296} y={78}><A k="blink"><path d="M4 -8 L-14 22 H0 L-8 48 L18 12 H4 L14 -8 Z" fill="#FFC23D" /></A></At>
          <At x={142} y={208} z={1.18}><Shop awning="#7967FF" name="Boutique" /></At>
          <path d="M330 208 V120" stroke={INK} strokeWidth={8} /><rect x={296} y={196} width={68} height={16} rx={6} fill={INK} />
          <At x={326} y={150} z={1.15}><A k="shake"><circle r={36} fill="#fff" /><At x={0} y={2} z={0.78}><WifiOff /></At></A></At>
        </>,
        <>
          <Room wall="#DCD6FB" floor="#5B49D6" y={196} />
          <rect x={-300} y={70} width={440} height={8} rx={4} fill="#8A5A34" />{[20, 58, 96].map((x, i) => <At key={x} x={x} y={70} z={0.9}><Jar color={[jar, '#E2574C', '#3C8A5E'][i]} /></At>)}
          <At x={352} y={52} z={0.8}><WifiOff /></At>
          <At x={164} y={116} z={1.2}><A k="nod"><Person look="bun" shirt="#F2B632" /></A></At>
          <rect x={-900} y={196} width={2200} height={300} fill="#5B49D6" /><rect x={-900} y={196} width={2200} height={12} fill="#4636B0" />
          {[0, 1, 2].map(i => <At key={i} x={40 + i * 36} y={197} z={0.95}><A k="come" at={0.4 + i * 0.3} dx={-120}><Jar color={jar} /></A></At>)}
          <svg x={256} y={36} width={120} height={92} viewBox="0 0 120 92"><A k="come" at={1.3} dy={92}><rect x={6} width={108} height={110} rx={5} fill="#fff" /><T x={60} y={28} size={15} weight={500}>{item} × 3</T><T x={60} y={56} size={africa ? 16 : 22}>{africa ? '10 000 FCFA' : '60 €'}</T><T x={60} y={80} size={15} fill="#1E8A54">Encaissé</T></A></svg>
          <path d="M250 124 H382 L392 200 H240 Z" fill={INK} /><rect x={264} y={136} width={104} height={24} rx={5} fill="#8CF0C0" /><g fill="#fff">{Array.from({ length: 8 }, (_, i) => <rect key={i} x={266 + (i % 4) * 27} y={168 + Math.floor(i / 4) * 14} width={20} height={9} rx={3} />)}</g>
        </>,
        <>
          <Room wall="#DCD6FB" floor="#8E7DE0" y={222} />
          <rect x={26} y={30} width={348} height={192} rx={10} fill="#8A5A34" /><rect x={38} y={42} width={324} height={78} fill="#5F3B20" /><rect x={38} y={132} width={324} height={78} fill="#5F3B20" />
          {[0, 1, 2, 3].map(i => <At key={i} x={78 + i * 80} y={120} z={1.35}><Jar color={jar} /></At>)}
          {[0, 1, 2].map(i => <At key={i} x={78 + i * 80} y={210} z={1.35}><A k="leave" at={0.6 + i * 0.45} dy={-26}><Jar color={jar} /></A></At>)}
          <At x={312} y={176}><rect x={-58} y={-32} width={116} height={64} rx={14} fill="#fff" /><T x={-22} y={7} size={16} weight={500}>Stock</T>{[7, 6, 5].map((n, i) => <g key={n} className={s.tick} style={{ '--at': `${i ? 0.15 + i * 0.45 : 0}s` } as CSSProperties}><T x={32} y={14} size={40} fill="#5B49D6">{n}</T></g>)}<A k="pop" at={1.55}><T x={32} y={14} size={40} fill="#D8443A">4</T></A></At>
        </>,
        <>
          <Room wall="#CDEBFA" floor="#8D93A8" />
          <A k="float"><path d="M40 52 q4 -18 22 -14 q12 -16 30 -4 q20 -2 18 18 Z" fill="#fff" /></A>
          <path d="M-900 234 H1300" stroke="#fff" strokeWidth={5} strokeDasharray="26 22" />
          <At x={92} y={158} z={1.25}><Ozia /></At>
          <At x={78} y={30}><A k="pop" at={0.6}><Bubble w={262} fill={INK} color="#fff">Plus que 4. On recommande ?</Bubble></A></At>
          <At x={270} y={212}><A k="come" at={1.2} dx={260}>
            <rect x={-34} y={-104} width={132} height={92} rx={8} fill="#7967FF" /><T x={32} y={-52} fill="#fff" size={17}>{item}</T><path d="M-34 -12 H-84 V-46 L-66 -76 H-34 Z" fill={INK} /><path d="M-74 -46 L-60 -66 H-44 V-46 Z" fill="#CDEBFA" />
            {[-56, 66].map(x => <g key={x}><circle cx={x} cy={-8} r={17} fill={INK} /><circle cx={x} cy={-8} r={7} fill="#fff" /></g>)}
          </A></At>
          <At x={352} y={98}><A k="pop" at={2.1}><Tick r={20} /></A></At>
        </>,
      ];
    }
  }
}

/** Final commun : le produit du visiteur se construit bloc par bloc. */
export function EndArt({ accent }: { accent: string }) {
  return (
    <>
      <Room wall="#CFC6F8" floor="#8E7DE0" y={214} />
      <At x={258} y={120} z={1.1}>
        <rect x={-104} y={-84} width={208} height={160} rx={14} fill="#fff" /><path d="M-104 -60 V-70 Q-104 -84 -90 -84 H90 Q104 -84 104 -70 V-60 Z" fill={INK} />{[-90, -76, -62].map((x, i) => <circle key={x} cx={x} cy={-72} r={4} fill={['#E2574C', '#F2B632', '#4CC38A'][i]} />)}
        <A k="come" at={0.6} dx={-140} dy={-60}><rect x={-92} y={-48} width={88} height={54} rx={8} fill={accent} /></A>
        <A k="come" at={0.9} dx={130} dy={-70}><rect x={6} y={-48} width={86} height={24} rx={8} fill="#F2B632" /></A>
        <A k="come" at={1.2} dx={140} dy={40}><rect x={6} y={-18} width={86} height={24} rx={8} fill="#E7E2FF" /></A>
        <A k="come" at={1.5} dy={110}><rect x={-92} y={16} width={184} height={48} rx={8} fill="#E7E2FF" /></A>
        <g fill="none" stroke="#7967FF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"><A k="draw" at={2}><path pathLength={1} d="M-76 50 L-34 34 L6 42 L74 26" /></A></g>
      </At>
      <At x={92} y={146} z={1.2}><A k="nod"><Person look="short" shirt="#F2B632" /></A></At>
    </>
  );
}
