import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { Card, Kinetic, Label, Scene, ngAt, useT } from '../kit';
import { ACCENT, ACCENT_INK, ACCENT_SOFT, AMBER, BG, DISPLAY, FAINT, GREEN, INK, LINE, MONO, MUTED, NIGHT, PAPER, RED, SKY, mix, pop, prog } from '../theme';

const DARK_CARD: React.CSSProperties = { background: '#15151B', border: '1px solid #26262E', borderRadius: 28, boxShadow: '0 40px 100px rgba(0,0,0,0.5)' };

// Fenêtre de visibilité d'un sous-plan (fondu entrant / sortant), pour enchaîner sans coupe sèche.
const windowed = (T: number, from: number, to: number) => prog(T, from, 0.35) * (1 - prog(T, to - 0.3, 0.3));

/* ── 8. Nouvelle génération : SaaS IA-native, agents, MCP, télémétrie ── */
function NextGen() {
  const T = useT();
  const titleOut = prog(T, 30.95, 0.2);
  return (
    <AbsoluteFill>
      {/* 8a. titre */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: 1 - titleOut, transform: `scale(${mix(titleOut, 1, 0.9)})` }}>
        <Label at={ngAt(0.2)} color="#A78BFA">01 · Nouvelle génération</Label>
        <Kinetic size={170} color="#fff" style={{ marginTop: 30 }} words={[{ text: 'Produit', at: ngAt(2.12) }, { text: 'IA-native.', at: ngAt(2.56), color: '#A78BFA' }]} />
        <div style={{ display: 'flex', gap: 22, marginTop: 50 }}>
          {[['SaaS', 3.64], ['App mobile', 4.32]].map(([l, at]) => {
            const p = pop(T, ngAt(at as number));
            return <span key={l as string} style={{ padding: '18px 36px', borderRadius: 999, border: '2px solid rgba(255,255,255,0.3)', color: '#fff', fontSize: 40, fontWeight: 600, transform: `scale(${mix(p, 0.5, 1)})`, opacity: Math.min(1, p * 1.5) }}>{l}</span>;
          })}
        </div>
      </AbsoluteFill>

      {/* 8b. agents */}
      <Shot T={T} from={31.0} to={33.35} title={[{ text: 'Des', at: 31.15 }, { text: 'agents', at: 31.28, color: '#A78BFA' }, { text: 'qui', at: 31.6 }, { text: 'agissent.', at: 31.76 }]}>
        <Card style={{ ...DARK_CARD, width: 900, padding: 34, fontFamily: MONO, fontSize: 27, color: '#EDEDF2' }}>
          <div style={{ color: 'rgba(255,255,255,0.45)', marginBottom: 20 }}>agent › « Rembourse la commande #4821 »</div>
          {[
            ['orders.find', '#4821 · 82 €', 31.5, SKY],
            ['policy.check', 'retour < 30 j · éligible', 31.95, SKY],
            ['stripe.refund', '82 € remboursés', 32.4, GREEN],
            ['email.send', 'cliente prévenue', 32.85, GREEN],
          ].map(([tool, res, at, c]) => (
            <div key={tool as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderTop: '1px solid #26262E', opacity: prog(T, at as number, 0.25), transform: `translateX(${mix(prog(T, at as number, 0.35), -30, 0)}px)` }}>
              <span style={{ color: c as string }}>✓ {tool}</span>
              <span style={{ color: 'rgba(255,255,255,0.7)' }}>{res}</span>
            </div>
          ))}
        </Card>
      </Shot>

      {/* 8c. serveur MCP */}
      <Shot T={T} from={33.35} to={37.5} title={[{ text: 'Un', at: 33.36 }, { text: 'serveur', at: 33.56 }, { text: 'MCP.', at: 34.0, color: '#A78BFA' }]}>
        <McpChat T={T} />
      </Shot>

      {/* 8d. télémétrie */}
      <Shot T={T} from={37.5} to={43.1} title={[{ text: 'Télémétrie', at: 37.88, color: '#A78BFA' }, { text: 'dès', at: 38.56 }, { text: 'le', at: 38.68 }, { text: 'jour 1.', at: 38.8 }]}>
        <Telemetry T={T} />
      </Shot>
    </AbsoluteFill>
  );
}

function Shot({ T, from, to, title, children }: { T: number; from: number; to: number; title: { text: string; at: number; color?: string }[]; children: React.ReactNode }) {
  const v = windowed(T, from, to);
  if (v <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: v, alignItems: 'center', justifyContent: 'center', gap: 60, transform: `translateY(${mix(prog(T, from, 0.5), 50, 0)}px)` }}>
      <Kinetic size={96} color="#fff" words={title} />
      {children}
    </AbsoluteFill>
  );
}

function McpChat({ T }: { T: number }) {
  const swap = prog(T, 36.6, 0.35);
  return (
    <div style={{ ...DARK_CARD, width: 1000, padding: 34, fontSize: 28, color: '#EDEDF2' }}>
      <div style={{ display: 'flex', gap: 14, marginBottom: 26 }}>
        {['Claude', 'ChatGPT', 'Cursor'].map((a, i) => {
          const active = i === 0 ? swap < 0.5 : i === 1 ? swap >= 0.5 : false;
          return <span key={a} style={{ padding: '10px 22px', borderRadius: 999, fontSize: 24, fontWeight: 600, background: active ? '#fff' : '#22222A', color: active ? INK : 'rgba(255,255,255,0.55)' }}>{a}</span>;
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', opacity: prog(T, 34.6, 0.3) }}>
        <span style={{ padding: '16px 24px', borderRadius: 22, background: '#2A2A33' }}>Combien de réservations cette semaine ?</span>
      </div>
      <div style={{ marginTop: 20, display: 'inline-flex', gap: 12, alignItems: 'center', padding: '10px 18px', borderRadius: 14, background: 'rgba(121,103,255,0.16)', color: '#C4B9FF', fontFamily: MONO, fontSize: 23, opacity: prog(T, 35.3, 0.3) }}>
        ⚡ votre-produit · mcp › bookings.stats
      </div>
      <div style={{ marginTop: 20, fontSize: 32, opacity: prog(T, 36.0, 0.35) }}>
        <b style={{ fontFamily: DISPLAY, fontSize: 44 }}>248 réservations</b> <span style={{ color: GREEN }}>+18 %</span> vs la semaine dernière.
      </div>
    </div>
  );
}

function Telemetry({ T }: { T: number }) {
  const count = (at: number, to: number) => Math.round(interpolate(T, [at, at + 1], [0, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const metrics = [
    { k: 'Usage', at: 39.84, v: `${count(39.84, 12480).toLocaleString('fr-FR').replace(/ /g, ' ')}`, unit: 'événements', c: SKY },
    { k: 'Bugs', at: 40.92, v: T > 41.6 ? '0' : '2', unit: T > 41.6 ? 'corrigés en 12 min' : 'détectés', c: T > 41.6 ? GREEN : RED },
    { k: 'Coût IA', at: 41.48, v: `0,${String(count(41.48, 31)).padStart(2, '0')} €`, unit: 'par utilisateur', c: '#A78BFA' },
  ];
  const stamp = pop(T, 42.32, 220, 14);
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', gap: 26 }}>
        {metrics.map(m => (
          <div key={m.k} style={{ ...DARK_CARD, width: 400, padding: 32, opacity: prog(T, m.at - 0.2, 0.3), transform: `translateY(${mix(prog(T, m.at - 0.2, 0.4), 40, 0)}px)` }}>
            <div style={{ fontSize: 24, color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>{m.k}</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 76, fontWeight: 600, color: '#fff', marginTop: 8, letterSpacing: '-0.03em' }}>{m.v}</div>
            <div style={{ fontSize: 24, color: m.c, marginTop: 4 }}>{m.unit}</div>
            <svg width="100%" height="60" viewBox="0 0 100 30" preserveAspectRatio="none" style={{ marginTop: 18 }}>
              <polyline fill="none" stroke={m.c} strokeWidth="2" points={[0, 22, 14, 18, 28, 20, 42, 12, 56, 15, 70, 8, 84, 10, 100, 4].map((n, i) => (i % 2 ? n : n * prog(T, m.at, 0.8))).join(',')} />
            </svg>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', right: -30, top: -70, transform: `rotate(-8deg) scale(${mix(stamp, 2.2, 1)})`, opacity: stamp, padding: '14px 34px', border: `5px solid ${GREEN}`, color: GREEN, borderRadius: 18, fontFamily: DISPLAY, fontWeight: 600, fontSize: 60, background: 'rgba(11,11,15,0.85)' }}>
        Mesuré.
      </div>
    </div>
  );
}

/* ── 9. Classique : mobile, web ou desktop ── */
function Classic() {
  const T = useT();
  const devices = [
    { k: 'mobile', at: 44.96 }, { k: 'web', at: 45.6 }, { k: 'desktop', at: 46.36 },
  ];
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <div style={{ marginTop: 110, textAlign: 'center' }}>
        <Label at={43.15}>02 · Classique</Label>
        <Kinetic size={104} style={{ marginTop: 22 }} words={[
          { text: 'Mobile,', at: 44.96 }, { text: 'web', at: 45.6 }, { text: 'ou', at: 45.96 }, { text: 'desktop.', at: 46.36 },
        ]} />
      </div>
      <div style={{ position: 'absolute', top: 420, display: 'flex', alignItems: 'flex-end', gap: 50 }}>
        {devices.map(d => {
          const p = pop(T, d.at - 0.1);
          const s: React.CSSProperties = { transform: `translateY(${(1 - p) * 400}px)`, opacity: Math.min(1, p * 1.5) };
          if (d.k === 'mobile') return (
            <div key={d.k} style={{ ...s, width: 250, height: 500, borderRadius: 46, border: `10px solid ${INK}`, background: '#fff', overflow: 'hidden', boxShadow: '0 40px 80px rgba(16,16,20,0.2)' }}>
              <div style={{ height: 170, background: '#FFE3CF' }} />
              <div style={{ padding: 18 }}>{[90, 70, 80].map((w, i) => <div key={i} style={{ height: 20, width: `${w}%`, borderRadius: 7, background: '#F1F1F4', marginTop: 14 }} />)}<div style={{ height: 50, borderRadius: 14, background: INK, marginTop: 24 }} /></div>
            </div>
          );
          if (d.k === 'web') return (
            <div key={d.k} style={{ ...s, width: 720, height: 450, borderRadius: 20, background: '#fff', border: `1px solid ${LINE}`, overflow: 'hidden', boxShadow: '0 40px 80px rgba(16,16,20,0.18)' }}>
              <div style={{ height: 44, background: '#F4F4F6', display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px' }}>{['#FF5F57', '#FEBC2E', '#28C840'].map(c => <span key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />)}<span style={{ marginLeft: 16, flex: 1, height: 24, borderRadius: 8, background: '#fff' }} /></div>
              <div style={{ display: 'flex', height: '100%' }}>
                <div style={{ width: 160, background: '#FAFAFB', borderRight: `1px solid ${LINE}` }} />
                <div style={{ flex: 1, padding: 26, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, alignContent: 'start' }}>
                  {[ACCENT_SOFT, '#D5F5EE', '#FFE3CF'].map(c => <div key={c} style={{ height: 100, borderRadius: 16, background: c }} />)}
                  <div style={{ gridColumn: '1 / -1', height: 180, borderRadius: 16, background: '#F6F6F8' }} />
                </div>
              </div>
            </div>
          );
          return (
            <div key={d.k} style={{ ...s, width: 460, height: 330, borderRadius: 16, background: '#fff', border: `1px solid ${LINE}`, overflow: 'hidden', boxShadow: '0 40px 80px rgba(16,16,20,0.18)' }}>
              <div style={{ height: 34, background: '#EDEDF0', display: 'flex', alignItems: 'center', gap: 16, padding: '0 14px', fontSize: 16, color: MUTED }}>{['Fichier', 'Édition', 'Fenêtre'].map(m => <span key={m}>{m}</span>)}</div>
              <div style={{ display: 'flex', height: '100%' }}>
                <div style={{ width: 150, padding: 14 }}>{[0, 1, 2, 3].map(i => <div key={i} style={{ height: 16, borderRadius: 6, background: i === 1 ? ACCENT_SOFT : '#F1F1F4', marginBottom: 12 }} />)}</div>
                <div style={{ flex: 1, borderLeft: `1px solid ${LINE}`, padding: 14 }}>{[0, 1, 2, 3, 4].map(i => <div key={i} style={{ height: 28, borderRadius: 8, background: '#F6F6F8', marginBottom: 10 }} />)}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', bottom: 70, display: 'flex', gap: 22 }}>
        {[['Solide', 46.88], ['Rapide', 47.44], ['Prête pour les stores', 48.08]].map(([t, at]) => {
          const p = pop(T, at as number);
          return <span key={t as string} style={{ padding: '18px 34px', borderRadius: 999, background: INK, color: '#fff', fontSize: 32, fontWeight: 600, transform: `scale(${mix(p, 0.5, 1)})`, opacity: Math.min(1, p * 1.5) }}>✓ {t}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
}

/* ── 10. Dans les deux cas : versions, tests, règles écrites, propriété ── */
function Method() {
  const T = useT();
  const outro = prog(T, 56.95, 0.4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', opacity: 1 - outro, transform: `translateY(${-outro * 80}px)` }}>
        <div style={{ marginTop: 100 }}>
          <Kinetic size={96} words={[{ text: 'Dans', at: 49.25 }, { text: 'les', at: 49.36 }, { text: 'deux', at: 49.48 }, { text: 'cas.', at: 49.8, color: FAINT }]} />
        </div>
        <div style={{ position: 'absolute', top: 320, display: 'flex', gap: 30 }}>
          <MethodCard T={T} at={50.12} title="Une version tous les 2 jours">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
              {Array.from({ length: 15 }, (_, i) => {
                const on = T > 50.3 + i * 0.1;
                return <span key={i} style={{ height: 54, borderRadius: 12, display: 'grid', placeItems: 'center', fontSize: 19, fontWeight: 700, background: on ? ACCENT : '#F1F1F4', color: on ? '#fff' : FAINT }}>v{i + 1}</span>;
              })}
            </div>
          </MethodCard>
          <MethodCard T={T} at={51.84} title="Des tests et des évals">
            <div style={{ fontFamily: MONO, fontSize: 24, lineHeight: 1.9 }}>
              {['auth', 'paiement', 'réservations', 'agent · évals', 'mcp · outils'].map((s, i) => (
                <div key={s} style={{ display: 'flex', justifyContent: 'space-between', opacity: prog(T, 52.0 + i * 0.15, 0.2) }}><span>{s}</span><span style={{ color: GREEN }}>✓ pass</span></div>
              ))}
            </div>
          </MethodCard>
          <MethodCard T={T} at={52.64} title="Des règles écrites">
            <div style={{ fontFamily: MONO, fontSize: 24, color: MUTED, lineHeight: 1.9 }}>
              <div style={{ color: INK }}>AGENTS.md</div><div>ARCHITECTURE.md</div><div>CONVENTIONS.md</div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              {[['Équipe humaine', 54.4, '#FFE3CF'], ['Agent IA', 55.44, ACCENT_SOFT]].map(([l, at, bg]) => (
                <span key={l as string} style={{ padding: '10px 18px', borderRadius: 999, background: bg as string, fontSize: 22, fontWeight: 600, transform: `scale(${mix(pop(T, at as number), 0.4, 1)})`, opacity: prog(T, at as number, 0.2) }}>{l} ✓</span>
              ))}
            </div>
          </MethodCard>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: outro }}>
        <Kinetic size={128} words={[
          { text: 'Le', at: 57.07 }, { text: 'code', at: 57.2 }, { text: 'est', at: 57.52 }, { text: 'à', at: 57.76 }, { text: 'votre', at: 57.84 }, { text: 'nom.', at: 58.16, br: true },
          { text: '0 %', at: 58.64, pill: true }, { text: 'de', at: 59.24, color: FAINT }, { text: 'participation.', at: 59.36, color: FAINT },
        ]} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

function MethodCard({ T, at, title, children }: { T: number; at: number; title: string; children: React.ReactNode }) {
  const p = pop(T, at);
  return (
    <Card style={{ width: 520, padding: 36, transform: `translateY(${(1 - p) * 160}px)`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ fontFamily: DISPLAY, fontSize: 38, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 26 }}>{title}</div>
      {children}
    </Card>
  );
}

/* ── 11. « Votre produit est un investissement. Il doit évoluer… pas régresser. » ── */
function Investment() {
  const T = useT();
  const draw = prog(T, 61.6, 2.0);
  const down = prog(T, 63.7, 0.7);
  const pts = [[0, 300], [140, 270], [280, 240], [420, 250], [560, 170], [700, 140], [840, 80], [980, 30]];
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  return (
    <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 140px', gap: 60 }}>
      <div style={{ flex: 1 }}>
        <Kinetic align="left" size={104} words={[
          { text: 'Votre', at: 60.54 }, { text: 'produit', at: 60.64 }, { text: 'est', at: 61.12 }, { text: 'un', at: 61.28, br: true },
          { text: 'investissement.', at: 61.56, pill: true, br: true },
          { text: 'Il', at: 62.43, color: FAINT }, { text: 'doit', at: 62.52, color: FAINT }, { text: 'évoluer,', at: 62.8, br: true },
          { text: 'pas', at: 63.63, color: FAINT }, { text: 'régresser.', at: 63.76, color: FAINT, strike: 64.0 },
        ]} />
      </div>
      <svg width="720" height="250" viewBox="-10 -10 1000 340" style={{ overflow: 'visible' }}>
        <path d="M0,300 L980,300" stroke={LINE} strokeWidth="3" />
        <path d={`M420,250 L560,290 L700,310 L840,325`} fill="none" stroke={RED} strokeWidth="5" strokeDasharray="14 12" opacity={0.6 * down} />
        <path d={path} fill="none" stroke={ACCENT} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        {draw > 0.98 && <circle cx="980" cy="30" r={14 * pop(T, 63.6)} fill={ACCENT} />}
      </svg>
    </AbsoluteFill>
  );
}

/* ── 12. Fin : Ozirus, réservez votre appel ── */
function EndCard() {
  const T = useT();
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Img src={staticFile('logo.png')} style={{ height: 120, filter: 'brightness(0) invert(1)', transform: `scale(${mix(pop(T, 64.7, 200, 14), 0.4, 1)})`, opacity: prog(T, 64.7, 0.25) }} />
      <div style={{ marginTop: 60 }}>
        <Kinetic size={84} color="#fff" words={[{ text: 'Réservez', at: 65.52 }, { text: 'votre', at: 65.92 }, { text: 'appel.', at: 66.16, color: '#A78BFA' }]} />
      </div>
      <div style={{ marginTop: 40, padding: '18px 34px', borderRadius: 999, border: '2px solid rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.85)', fontSize: 34, fontWeight: 500, opacity: prog(T, 66.4, 0.4), transform: `translateY(${mix(prog(T, 66.4, 0.5), 20, 0)}px)` }}>
        mvp.ozirus.agency
      </div>
    </AbsoluteFill>
  );
}

export function OfferScenes() {
  return (
    <>
      <Scene from={27.8} to={43.1} bg={NIGHT} enter="cut"><NextGen /></Scene>
      <Scene from={43.1} to={49.25} bg={BG} enter="wipe"><Classic /></Scene>
      <Scene from={49.25} to={60.35} bg={PAPER}><Method /></Scene>
      <Scene from={60.35} to={64.6} bg={BG}><Investment /></Scene>
      <Scene from={64.6} to={68.5} bg={INK} enter="cut"><EndCard /></Scene>
    </>
  );
}


