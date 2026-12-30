'use client';

// Inscription gratuite à la liste d'attente IA LEVERAGE → POST /api/formation/waitlist.
// Le succès n'est affiché QUE si le serveur confirme l'enregistrement (réponse 200 { ok: true }).
// Aucun compteur, aucun nombre d'inscrits : la réponse du serveur ne contient que ok / erreur.
// Champs au style du backoffice (lib/adminUi.ts) + Select maison, comme tous les formulaires du site.
import React, { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { Select } from '@/components/forms/Select';
import { inputStyle, labelStyle } from '@/lib/adminUi';
import { analyticsAllowed } from '@/lib/consent';
import { COUNTRIES, DEVICES, GOALS, LIMITS, OFFER, type FieldErrors } from '@/lib/formation/waitlist';

const ACCENT = '#E5132B'; // rouge du design d'origine de formation.ozirus.agency
const field: React.CSSProperties = { ...inputStyle, padding: '14px 16px', fontSize: 16, borderRadius: 12, fontFamily: 'inherit' };
const selectStyle: React.CSSProperties = { padding: '14px 16px', fontSize: 15, borderRadius: 12 };

const COUNTRY_OPTIONS = COUNTRIES.map(c => ({ value: c.code, label: c.label }));
const DIAL_OPTIONS = COUNTRIES.filter((c, i, all) => c.dial && all.findIndex(o => o.dial === c.dial) === i).map(c => ({
  value: c.dial,
  label: c.dial,
  description: c.label,
}));
const GOAL_OPTIONS = [{ value: '', label: 'Je préfère ne pas préciser' }, ...GOALS];

function source() {
  if (typeof window === 'undefined') return '';
  const p = new URLSearchParams(window.location.search);
  let ref = '';
  try {
    ref = document.referrer ? new URL(document.referrer).hostname : '';
  } catch {
    /* referrer illisible */
  }
  return [p.get('utm_source'), p.get('utm_medium'), p.get('utm_campaign'), ref].filter(Boolean).join(' · ').slice(0, LIMITS.source);
}

type Status = 'idle' | 'sending' | 'done';

export default function WaitlistForm() {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [dial, setDial] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('');
  const [device, setDevice] = useState('');
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const doneRef = useRef<HTMLDivElement>(null);

  // La carte de confirmation est plus courte que le formulaire : on la ramène à l'écran (sinon, sur mobile,
  // le visiteur se retrouve plus bas dans la page sans voir que son inscription est enregistrée).
  useEffect(() => {
    if (status === 'done') doneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [status]);

  const pickCountry = (code: string) => {
    setCountry(code);
    const c = COUNTRIES.find(x => x.code === code);
    // Toujours remplacer : « Autre pays » (indicatif vide) ne doit pas garder l'indicatif du pays précédent.
    setDial(c?.dial ?? '');
    setErrors(e => ({ ...e, country: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    // Contrôles rapides côté navigateur (le serveur revalide tout).
    const local: FieldErrors = {};
    if (!firstName.trim()) local.firstName = 'Indique ton prénom.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) local.email = 'Adresse e-mail invalide.';
    if (!country) local.country = 'Choisis ton pays.';
    if (!phone.trim()) local.phone = 'Indique ton numéro WhatsApp.';
    else if (!dial && !phone.trim().startsWith('+')) local.phone = 'Choisis l’indicatif de ton pays.';
    if (!consent) local.consent = 'Ton accord est nécessaire pour qu’on puisse te recontacter.';
    setErrors(local);
    setFormError('');
    if (Object.keys(local).length) return;

    setStatus('sending');
    let res: Response;
    try {
      res = await fetch('/api/formation/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, email, country, dial, phone, goal, device, consent, website: trap, source: source() }),
      });
    } catch {
      setStatus('idle');
      setFormError('Connexion impossible : ton inscription n’a pas été envoyée. Vérifie ta connexion internet et réessaie.');
      return;
    }
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; fields?: FieldErrors } | null;
    if (res.ok && data?.ok === true) {
      setStatus('done');
      if (analyticsAllowed()) track('formation_waitlist');
      return;
    }
    setStatus('idle');
    if (data?.fields) setErrors(data.fields);
    setFormError(data?.error || 'Ton inscription n’a pas pu être enregistrée. Réessaie dans un instant.');
  }

  if (status === 'done') {
    return (
      <div className="ial-done" role="status" aria-live="polite" ref={doneRef}>
        <div className="ial-done-ic"><Check size={22} aria-hidden /></div>
        <h3>C’est noté{firstName.trim() ? `, ${firstName.trim()}` : ''}.</h3>
        <p>Ta demande d’inscription à IA LEVERAGE est bien enregistrée.</p>
        <p>
          Tu recevras les vidéos après paiement. Nous te contactons par e-mail ou sur WhatsApp pour le
          paiement et l’activation immédiate de ton accès. Rien n’est à payer pour le moment.
        </p>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) => (errors[k] ? <p className="ial-err" id={`err-${k}`}>{errors[k]}</p> : null);
  const sending = status === 'sending';

  return (
    <form className="ial-form" onSubmit={submit} noValidate aria-describedby={formError ? 'form-error' : undefined}>
      <h3>Inscription gratuite</h3>
      <p>Sans engagement, aucun paiement aujourd’hui.</p>

      <div className="ial-row2">
        <div className="ial-field">
          <label htmlFor="fl-first" style={labelStyle}>Prénom</label>
          <input id="fl-first" style={field} value={firstName} onChange={e => setFirstName(e.target.value)} autoComplete="given-name" maxLength={LIMITS.firstName} aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? 'err-firstName' : undefined} />
          {err('firstName')}
        </div>
        <div className="ial-field">
          <label htmlFor="fl-email" style={labelStyle}>E-mail</label>
          <input id="fl-email" type="email" inputMode="email" style={field} value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" maxLength={LIMITS.email} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'err-email' : undefined} />
          {err('email')}
        </div>
      </div>

      <div className="ial-field">
        <label htmlFor="fl-country" style={labelStyle}>Pays</label>
        <Select id="fl-country" options={COUNTRY_OPTIONS} value={country} onChange={pickCountry} placeholder="Choisis ton pays" invalid={!!errors.country} accent={ACCENT} style={selectStyle} />
        {err('country')}
      </div>

      <div className="ial-field">
        <label htmlFor="fl-phone" style={labelStyle}>Numéro WhatsApp</label>
        <div className="ial-phone">
          <Select options={DIAL_OPTIONS} value={dial} onChange={v => setDial(v)} placeholder="+…" accent={ACCENT} style={selectStyle} aria-label="Indicatif" />
          <input id="fl-phone" type="tel" inputMode="tel" style={field} value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel-national" maxLength={24} placeholder="6 12 34 56 78" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'err-phone' : undefined} />
        </div>
        {err('phone')}
      </div>

      <div className="ial-field">
        <label htmlFor="fl-goal" style={labelStyle}>Ton objectif principal <span className="ial-opt">(facultatif)</span></label>
        <Select id="fl-goal" options={GOAL_OPTIONS} value={goal} onChange={setGoal} placeholder="Choisis un objectif" accent={ACCENT} style={selectStyle} />
      </div>

      <div className="ial-field">
        <span style={labelStyle} id="fl-device">Tu suivras surtout depuis… <span className="ial-opt">(facultatif)</span></span>
        <div className="ial-pills" role="group" aria-labelledby="fl-device">
          {DEVICES.map(d => (
            <button key={d.value} type="button" className="ial-pill" aria-pressed={device === d.value} onClick={() => setDevice(v => (v === d.value ? '' : d.value))}>
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <input className="ial-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={e => setTrap(e.target.value)} />

      <div className="ial-field">
        <label className="ial-consent">
          <input type="checkbox" checked={consent} onChange={e => { setConsent(e.target.checked); setErrors(x => ({ ...x, consent: undefined })); }} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? 'err-consent' : undefined} />
          <span>
            J’accepte qu’Ozirus me contacte par e-mail ou WhatsApp au sujet d’IA LEVERAGE (modalités, activation de ton accès). Mes
            coordonnées restent privées et je peux demander leur suppression à tout moment.{' '}
            <a href="https://ozirus.agency/privacy" target="_blank" rel="noopener noreferrer">Confidentialité</a>
          </span>
        </label>
        {err('consent')}
      </div>

      {formError && <p className="ial-form-err" id="form-error" role="alert">{formError}</p>}

      <button type="submit" className="ial-btn" disabled={sending}>
        {sending ? <><Loader2 size={18} className="ial-spin" aria-hidden /> Enregistrement…</> : <>M’inscrire gratuitement <ArrowRight size={18} aria-hidden /></>}
      </button>
      <p className="ial-free">Gratuit aujourd’hui · {OFFER.priceLabel} seulement à l’activation de ton accès</p>
    </form>
  );
}
