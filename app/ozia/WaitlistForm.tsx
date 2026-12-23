'use client';

import { useState } from 'react';
import { track } from '@vercel/analytics';
import { ArrowRight, Check } from 'lucide-react';
import { Select } from '@/components/forms/Select';
import { analyticsAllowed } from '@/lib/consent';

// Formulaire de liste d'attente (court dans le hero, complet en bas de page). Poste sur /api/ozia/waitlist.
// La version courte ne demande que l'e-mail ; une 2e inscription avec plus d'infos complète la fiche.

const SIZES = [
  { value: '1-9', label: '1 à 9 personnes' },
  { value: '10-49', label: '10 à 49 personnes' },
  { value: '50-199', label: '50 à 199 personnes' },
  { value: '200+', label: '200 personnes et plus' },
];
const TOOLS = ['Gmail', 'Outlook', 'Teams', 'Slack', 'Google Agenda', 'HubSpot', 'Pipedrive', 'Excel / Sheets', 'Logiciel de facturation', 'Autre CRM'];

type Status = 'idle' | 'sending' | 'done' | 'error';

function source() {
  if (typeof window === 'undefined') return '';
  const p = new URLSearchParams(window.location.search);
  return [p.get('utm_source'), p.get('utm_campaign'), document.referrer && new URL(document.referrer).hostname].filter(Boolean).join(' · ');
}

export default function WaitlistForm({ variant }: { variant: 'short' | 'full' }) {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [company, setCompany] = useState('');
  const [size, setSize] = useState('');
  const [tools, setTools] = useState<string[]>([]);
  const [task, setTask] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const toggleTool = (t: string) => setTools(v => (v.includes(t) ? v.filter(x => x !== t) : [...v, t]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/ozia/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, firstName, company, size, tools, task, website: trap, source: source() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Inscription impossible pour le moment.');
      setStatus('done');
      if (analyticsAllowed()) track('ozia_waitlist', { form: variant });
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Inscription impossible pour le moment.');
    }
  }

  if (status === 'done') {
    return (
      <div className={`ozw-done ozw-${variant}`} role="status">
        <span className="ozw-done-icon"><Check size={18} aria-hidden /></span>
        <div>
          <p className="ozw-done-t">Votre place est réservée{firstName ? `, ${firstName}` : ''}.</p>
          <p className="ozw-done-s">Un e-mail de confirmation vient de partir vers {email}. Nous ouvrons l’accès par petits groupes, dans l’ordre des inscriptions.</p>
        </div>
      </div>
    );
  }

  const trapField = (
    <input className="ozw-trap" tabIndex={-1} autoComplete="off" aria-hidden value={trap} onChange={e => setTrap(e.target.value)} name="website" />
  );

  if (variant === 'short') {
    return (
      <form className="ozw-short" onSubmit={submit}>
        <label className="ozw-sr" htmlFor="ozw-email-short">Votre e-mail professionnel</label>
        <input
          id="ozw-email-short" type="email" required placeholder="vous@entreprise.fr" autoComplete="email"
          value={email} onChange={e => setEmail(e.target.value)}
        />
        <button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Inscription…' : 'Rejoindre la liste d’attente'}
          <ArrowRight size={16} aria-hidden />
        </button>
        {trapField}
        {status === 'error' && <p className="ozw-error" role="alert">{error}</p>}
      </form>
    );
  }

  return (
    <form className="ozw-full" onSubmit={submit}>
      <div className="ozw-row">
        <label>
          <span>Prénom</span>
          <input value={firstName} onChange={e => setFirstName(e.target.value)} autoComplete="given-name" placeholder="Claire" />
        </label>
        <label>
          <span>E-mail professionnel *</span>
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="vous@entreprise.fr" />
        </label>
      </div>
      <div className="ozw-row">
        <label>
          <span>Entreprise</span>
          <input value={company} onChange={e => setCompany(e.target.value)} autoComplete="organization" placeholder="Nom de l’entreprise" />
        </label>
        <div className="ozw-field">
          <span>Taille de l’équipe</span>
          <Select options={SIZES} value={size} onChange={setSize} placeholder="Choisir" accent="#7967FF" aria-label="Taille de l’équipe" />
        </div>
      </div>
      <fieldset className="ozw-tools">
        <legend>Vos outils au quotidien</legend>
        <div>
          {TOOLS.map(t => (
            <button key={t} type="button" aria-pressed={tools.includes(t)} onClick={() => toggleTool(t)}>{t}</button>
          ))}
        </div>
      </fieldset>
      <label>
        <span>La première tâche que vous lui confieriez</span>
        <textarea rows={3} value={task} onChange={e => setTask(e.target.value)} placeholder="Ex. : relancer les devis sans réponse, répondre aux demandes du site, préparer le point du lundi…" />
      </label>
      {trapField}
      <button className="ozw-submit" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Inscription…' : 'Réserver ma place'}
        <ArrowRight size={17} aria-hidden />
      </button>
      {status === 'error' && <p className="ozw-error" role="alert">{error}</p>}
      <p className="ozw-legal">
        Vos informations servent uniquement à vous ouvrir l’accès à Ozia et à préparer son installation. Pas de newsletter, pas de revente.
        Pour les modifier ou les supprimer : wilfried@ozirus.agency.
      </p>
    </form>
  );
}
