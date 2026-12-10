import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Card, Kinetic, Label, Scene, useT } from '../kit';
import { ACCENT, ACCENT_INK, ACCENT_SOFT, BG, DISPLAY, FAINT, GREEN, INK, LINE, MONO, MUTED, PAPER, RED, mix, pop, prog } from '../theme';

/* ── 1. L'accroche : « avec l'IA, n'importe qui crée une application en un week-end » ── */
const PROMPT = 'Crée-moi une app de réservation de billets';
function Hook() {
  const T = useT();
  const typed = Math.round(prog(T, 0.15, 1.3, (x: number) => x) * PROMPT.length);
  const screens = [
    { x: -560, y: 40, r: -8, at: 2.3, title: 'Réserver', tint: '#FFE3CF' },
    { x: 0, y: 90, r: 0, at: 2.5, title: 'Mes billets', tint: ACCENT_SOFT },
    { x: 560, y: 40, r: 8, at: 2.7, title: 'Paiement', tint: '#D5F5EE' },
  ];
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <div style={{ marginTop: 120 }}>
        <Kinetic size={104} words={[
          { text: 'Avec', at: 0.72 }, { text: 'l\'IA,', at: 0.96 }, { text: 'une', at: 2.36, color: FAINT }, { text: 'app', at: 2.48, color: FAINT },
          { text: 'en un week-end.', at: 3.16, pill: true },
        ]} />
      </div>
      <Card style={{ position: 'absolute', top: 340, width: 1040, padding: '30px 36px', display: 'flex', alignItems: 'center', gap: 22, transform: `translateY(${mix(prog(T, 0, 0.6), 40, 0)}px) scale(${mix(prog(T, 2.1, 0.5), 1, 0.92)})`, opacity: 1 - prog(T, 2.2, 0.4) * 0.6 }}>
        <span style={{ width: 54, height: 54, borderRadius: 16, background: ACCENT, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 30, fontWeight: 700 }}>✦</span>
        <span style={{ fontSize: 38, color: INK, fontWeight: 500 }}>
          {PROMPT.slice(0, typed)}
          <span style={{ display: 'inline-block', width: 3, height: 40, marginLeft: 4, verticalAlign: -6, background: INK, opacity: Math.floor(T * 3) % 2 ? 0 : 1 }} />
        </span>
      </Card>
      {screens.map(s => {
        const p = pop(T, s.at);
        return (
          <div key={s.title} style={{ position: 'absolute', top: 520, left: '50%', width: 320, height: 520, marginLeft: -160, borderRadius: 44, background: '#fff', border: `10px solid ${INK}`, boxShadow: '0 40px 90px rgba(16,16,20,0.22)', transform: `translate(${s.x * p}px, ${s.y + (1 - p) * 300}px) rotate(${s.r * p}deg) scale(${mix(p, 0.6, 1)})`, opacity: Math.min(1, p * 1.5), overflow: 'hidden' }}>
            <div style={{ height: 190, background: s.tint }} />
            <div style={{ padding: 22 }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 34, fontWeight: 600 }}>{s.title}</div>
              {[0, 1, 2].map(i => <div key={i} style={{ height: 22, borderRadius: 8, background: '#F1F1F4', marginTop: 16, width: `${90 - i * 18}%` }} />)}
              <div style={{ height: 52, borderRadius: 16, background: INK, marginTop: 26 }} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

/* ── 2. « Mais une application… ce n'est pas un produit. » ── */
function NotAProduct() {
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Kinetic size={150} color="#fff" words={[
        { text: 'Une', at: 4.12 }, { text: 'application', at: 4.24, br: true },
        { text: '≠', at: 5.2, color: '#A78BFA' }, { text: 'un', at: 5.56 }, { text: 'produit.', at: 5.68, color: '#A78BFA' },
      ]} />
    </AbsoluteFill>
  );
}

/* ── 3. Le bug : corriger sans tout casser ── */
const MODULES = ['Comptes', 'Paiement', 'Réservations', 'Billets', 'Notifications', 'Back-office'];
function Bug() {
  const T = useT();
  return (
    <AbsoluteFill style={{ padding: '0 140px', flexDirection: 'row', alignItems: 'center', gap: 90 }}>
      <div style={{ flex: 1 }}>
        <Label at={6.6}>01 · Le bug</Label>
        <Kinetic align="left" size={96} style={{ marginTop: 26 }} words={[
          { text: 'Un', at: 6.6 }, { text: 'bug', at: 6.76 }, { text: 'remonte.', at: 7.36, br: true },
          { text: 'Vous', at: 8.4, color: FAINT }, { text: 'corrigez…', at: 8.56, color: FAINT, br: true },
          { text: 'sans', at: 9.36, color: RED }, { text: 'tout', at: 9.52, color: RED }, { text: 'casser ?', at: 9.64, color: RED },
        ]} />
      </div>
      <div style={{ width: 760, position: 'relative' }}>
        <Card style={{ position: 'absolute', top: -170, left: 60, right: 60, padding: '22px 26px', display: 'flex', gap: 18, alignItems: 'center', transform: `translateY(${mix(pop(T, 7.0), -80, 0)}px)`, opacity: prog(T, 7.0, 0.3), zIndex: 2 }}>
          <span style={{ width: 52, height: 52, borderRadius: 14, background: '#FEE2E2', display: 'grid', placeItems: 'center', fontSize: 28 }}>!</span>
          <div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>Nouveau signalement</div>
            <div style={{ fontSize: 22, color: MUTED }}>« Impossible de payer mon billet »</div>
          </div>
        </Card>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {MODULES.map((m, i) => {
            const fixed = i === 1 && T > 8.8;
            const broken = (i === 2 || i === 4) && T > 9.5;
            const shake = broken ? Math.sin(T * 60) * 6 * (1 - prog(T, 9.9, 0.4)) : 0;
            const tone = fixed ? GREEN : broken ? RED : i === 1 && T > 7.2 ? RED : LINE;
            return (
              <div key={m} style={{ height: 130, borderRadius: 22, background: '#fff', border: `3px solid ${tone}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', fontSize: 30, fontWeight: 600, transform: `translateX(${shake}px) scale(${mix(pop(T, 6.6 + i * 0.07), 0.8, 1)})`, boxShadow: '0 10px 30px rgba(16,16,20,0.06)' }}>
                {m}
                <span style={{ fontSize: 34, color: tone }}>{fixed ? '✓' : broken || (i === 1 && T > 7.2) ? '✕' : ''}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ── 4. La nouvelle fonctionnalité : l'existant tient-il ? ── */
const STACK = ['Back-office', 'Notifications', 'Réservations', 'Paiement', 'Comptes'];
function Feature() {
  const T = useT();
  const wobble = Math.sin((T - 12.1) * 9) * 4 * prog(T, 12.1, 0.2) * (1 - prog(T, 12.9, 0.4));
  const drop = pop(T, 10.9, 160, 13);
  return (
    <AbsoluteFill style={{ padding: '0 140px', flexDirection: 'row', alignItems: 'center', gap: 90 }}>
      <div style={{ flex: 1 }}>
        <Label at={10.45}>02 · La nouvelle fonctionnalité</Label>
        <Kinetic align="left" size={96} style={{ marginTop: 26 }} words={[
          { text: 'Vous', at: 10.43 }, { text: 'ajoutez', at: 10.56 }, { text: 'une', at: 10.88, br: true }, { text: 'fonctionnalité.', at: 11.04, br: true },
          { text: 'L\'existant', at: 12.12, color: AMBERISH }, { text: 'tient', at: 12.56, color: AMBERISH }, { text: 'le coup ?', at: 12.68, color: AMBERISH },
        ]} />
      </div>
      <div style={{ width: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `rotate(${wobble}deg)`, transformOrigin: '50% 100%' }}>
        <div style={{ width: 560, height: 110, borderRadius: 22, background: ACCENT, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 700, marginBottom: 14, transform: `translateY(${(1 - drop) * -700}px)`, boxShadow: '0 20px 50px rgba(91,71,245,0.35)' }}>
          + Nouvelle fonctionnalité
        </div>
        {STACK.map((s, i) => (
          <div key={s} style={{ width: 560 - (i % 2) * 30, height: 100, borderRadius: 22, background: '#fff', border: `2px solid ${LINE}`, display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 600, marginBottom: 12, transform: `translateX(${Math.sin(i * 1.7 + T * 11) * 8 * prog(T, 12.1, 0.2) * (1 - prog(T, 12.9, 0.4))}px)` }}>{s}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
}
const AMBERISH = '#D97706';

/* ── 5. Le pivot : commission → abonnement ── */
function Pivot() {
  const T = useT();
  const on = prog(T, 14.3, 0.5);
  return (
    <AbsoluteFill style={{ padding: '0 140px', flexDirection: 'row', alignItems: 'center', gap: 90 }}>
      <div style={{ flex: 1 }}>
        <Label at={13.36}>03 · Le pivot</Label>
        <Kinetic align="left" size={88} style={{ marginTop: 26 }} words={[
          { text: 'Vos', at: 13.36 }, { text: 'clients', at: 13.6 }, { text: 'veulent', at: 13.84, br: true }, { text: 'un', at: 14.12 }, { text: 'abonnement.', at: 14.24, br: true },
          { text: 'Votre', at: 15.76, color: FAINT }, { text: 'produit', at: 15.96, color: FAINT }, { text: 'sait', at: 16.32, color: FAINT }, { text: 'pivoter ?', at: 16.48, pill: true },
        ]} />
      </div>
      <Card style={{ width: 700, padding: 44, transform: `scale(${mix(pop(T, 13.4), 0.85, 1)})` }}>
        <div style={{ display: 'flex', background: '#F1F1F4', borderRadius: 999, padding: 8, position: 'relative', fontSize: 28, fontWeight: 600 }}>
          <div style={{ position: 'absolute', top: 8, bottom: 8, left: 8, width: 'calc(50% - 8px)', borderRadius: 999, background: '#fff', boxShadow: '0 4px 14px rgba(16,16,20,0.1)', transform: `translateX(${on * 100}%)` }} />
          <div style={{ flex: 1, textAlign: 'center', padding: 18, position: 'relative', color: on < 0.5 ? INK : FAINT }}>Commission</div>
          <div style={{ flex: 1, textAlign: 'center', padding: 18, position: 'relative', color: on >= 0.5 ? INK : FAINT }}>Abonnement</div>
        </div>
        <div style={{ height: 170, position: 'relative', marginTop: 34 }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - on, transform: `translateY(${-on * 30}px)` }}>
            <div style={{ fontFamily: DISPLAY, fontSize: 120, fontWeight: 600, letterSpacing: '-0.04em' }}>8 %</div>
            <div style={{ fontSize: 28, color: MUTED }}>sur chaque billet vendu</div>
          </div>
          <div style={{ position: 'absolute', inset: 0, opacity: on, transform: `translateY(${(1 - on) * 30}px)` }}>
            <div style={{ fontFamily: DISPLAY, fontSize: 120, fontWeight: 600, letterSpacing: '-0.04em', color: ACCENT_INK }}>19 €<span style={{ fontSize: 50, color: MUTED }}> /mois</span></div>
            <div style={{ fontSize: 28, color: MUTED }}>billets illimités</div>
          </div>
        </div>
        <div style={{ marginTop: 26, height: 64, borderRadius: 18, background: INK, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 26, fontWeight: 600 }}>
          {T > 16.5 ? 'Facturation, accès, historique : à revoir ?' : 'Continuer'}
        </div>
      </Card>
    </AbsoluteFill>
  );
}

/* ── 6. La reprise : une autre équipe ou un agent IA reprend le code ── */
const FILES = ['app/', 'api/', 'payments.ts', 'bookings.ts', 'auth.ts', 'README.md'];
function Handover() {
  const T = useT();
  const gone = prog(T, 20.6, 0.5);
  return (
    <AbsoluteFill style={{ padding: '0 140px', flexDirection: 'row', alignItems: 'center', gap: 90 }}>
      <div style={{ flex: 1 }}>
        <Label at={17.3}>04 · La reprise</Label>
        <Kinetic align="left" size={96} style={{ marginTop: 26 }} words={[
          { text: 'Une', at: 17.87 }, { text: 'autre', at: 18.0 }, { text: 'équipe,', at: 18.16, br: true },
          { text: 'un', at: 18.8 }, { text: 'agent', at: 18.96 }, { text: 'IA…', at: 19.36, color: ACCENT_INK, br: true },
          { text: 'on', at: 20.56, color: RED }, { text: 'refait', at: 20.72, color: RED }, { text: 'tout ?', at: 20.96, color: RED },
        ]} />
      </div>
      <div style={{ width: 700, position: 'relative' }}>
        <Card style={{ padding: 36, fontFamily: MONO, fontSize: 28, transform: `scale(${mix(pop(T, 17.4), 0.85, 1)})` }}>
          <div style={{ color: FAINT, marginBottom: 18 }}>votre-produit/</div>
          {FILES.map((f, i) => {
            const out = prog(T, 20.6 + i * 0.06, 0.35);
            return (
              <div key={f} style={{ padding: '10px 0', borderTop: i ? `1px solid ${LINE}` : 'none', color: out > 0.5 ? RED : INK, textDecoration: out > 0.5 ? 'line-through' : 'none', opacity: 1 - out * 0.5 }}>{f}</div>
            );
          })}
        </Card>
        {[{ who: 'Nouvelle équipe', at: 18.1, y: -40, bg: '#FFE3CF', ch: 'Dev' }, { who: 'Agent IA', at: 19.0, y: 120, bg: ACCENT_SOFT, ch: '✦' }].map(a => {
          const p = pop(T, a.at);
          return (
            <div key={a.who} style={{ position: 'absolute', right: -90, top: 140 + a.y, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px 14px 14px', borderRadius: 999, background: '#fff', boxShadow: '0 20px 50px rgba(16,16,20,0.15)', transform: `translateX(${(1 - p) * 200}px) scale(${mix(p, 0.6, 1)})`, opacity: Math.min(1, p * 1.5) }}>
              <span style={{ width: 56, height: 56, borderRadius: '50%', background: a.bg, display: 'grid', placeItems: 'center', fontSize: 28, color: ACCENT_INK }}>{a.ch}</span>
              <span style={{ fontSize: 26, fontWeight: 600 }}>{a.who}</span>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: '50%', bottom: -70, transform: `translateX(-50%) scale(${mix(pop(T, 20.9), 0.4, 1)})`, opacity: gone, padding: '14px 26px', borderRadius: 999, background: RED, color: '#fff', fontSize: 28, fontWeight: 700, whiteSpace: 'nowrap' }}>
          Tout réécrire : 3 mois perdus
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ── 7. Ozirus : un CTO partenaire, 15 ou 30 jours, deux façons de lancer ── */
function Ozirus() {
  const T = useT();
  const up = prog(T, 26.05, 0.6);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ transform: `translateY(${-up * 150}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Img src={staticFile('logo.png')} style={{ height: 70, filter: 'brightness(0)', marginBottom: 50, transform: `scale(${mix(pop(T, 21.5), 0.5, 1)})`, opacity: prog(T, 21.5, 0.3) }} />
        <Kinetic size={112} words={[
          { text: 'Un', at: 22.43 }, { text: 'CTO', at: 22.56 }, { text: 'partenaire.', at: 23.0, br: true },
          { text: 'Votre', at: 23.72, color: FAINT }, { text: 'produit', at: 24.0, color: FAINT }, { text: 'en', at: 24.48, color: FAINT },
          { text: '15 ou 30 jours.', at: 24.72, pill: true },
        ]} />
      </div>
      <div style={{ position: 'absolute', bottom: 150, display: 'flex', gap: 30 }}>
        {[['01', 'Nouvelle génération', 26.64, '#fff', INK], ['02', 'Classique', 26.9, INK, '#fff']].map(([n, l, at, fg, bg]) => {
          const p = pop(T, at as number);
          return (
            <div key={l as string} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '22px 34px', borderRadius: 999, background: bg as string, color: fg as string, border: `2px solid ${INK}`, fontSize: 34, fontWeight: 600, transform: `translateY(${(1 - p) * 120}px)`, opacity: Math.min(1, p * 1.4) }}>
              <span style={{ opacity: 0.5, fontSize: 26 }}>{n}</span>{l}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

export function IntroScenes() {
  return (
    <>
      <Scene from={0} to={4.0} bg={BG} enter="cut"><Hook /></Scene>
      <Scene from={4.0} to={6.55} bg={INK} enter="cut"><NotAProduct /></Scene>
      <Scene from={6.55} to={10.4} bg={BG}><Bug /></Scene>
      <Scene from={10.4} to={13.3} bg={BG} enter="wipe"><Feature /></Scene>
      <Scene from={13.3} to={17.25} bg={PAPER} enter="wipe"><Pivot /></Scene>
      <Scene from={17.25} to={21.45} bg={BG} enter="wipe"><Handover /></Scene>
      <Scene from={21.45} to={27.8} bg={PAPER}><Ozirus /></Scene>
    </>
  );
}
