import { NextRequest, NextResponse, after } from 'next/server';
import { metric } from '@vercel/functions';
import { AdminDbNotConfigured } from '@/lib/partners/adminDb';
import { OZIRUS_INBOX, sendMail } from '@/lib/mailer';
import { saveWaitlistEntry } from '@/lib/formation/store';
import { LIMITS, countryLabel, deviceLabel, goalLabel, validateWaitlist } from '@/lib/formation/waitlist';

export const runtime = 'nodejs';

// Liste d'attente IA LEVERAGE (formation.ozirus.agency) — POST uniquement : aucune lecture, aucun comptage.
// 1. validation serveur (taille du corps, champs, consentement, champ piège) ;
// 2. écriture privée dans Firestore `formation_waitlist` (firebase-admin, règles navigateur à `if false`),
//    id = hash de l'e-mail : une 2e inscription met la fiche à jour au lieu de la dupliquer ;
// 3. succès annoncé SEULEMENT si l'écriture a réussi. La réponse est identique pour une 1re inscription et
//    pour une mise à jour : impossible de savoir si une adresse est déjà inscrite, ni combien de personnes le sont ;
// 4. avis à la boîte Ozirus (après la réponse, non bloquant). Aucun e-mail n'est envoyé à l'inscrit.
// Mesures (@vercel/functions `metric`, sans donnée personnelle) : issue et latence d'écriture.

const OK = () => NextResponse.json({ ok: true });
const fail = (status: number, error: string, extra?: Record<string, unknown>) => NextResponse.json({ ok: false, error, ...extra }, { status });
const count = (outcome: string) => metric('formation_waitlist.submission', 1, { outcome });

// Limite de débit best-effort par instance (Fluid Compute réutilise les instances) : 30 essais / 10 min / IP.
// Volontairement large : en Afrique, beaucoup d'abonnés mobiles partagent la même IP (NAT opérateur, cybercafés).
const WINDOW_MS = 10 * 60_000;
const MAX_HITS = 30;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) for (const [k, v] of hits) if (!v.some(t => now - t < WINDOW_MS)) hits.delete(k);
  return recent.length > MAX_HITS;
}

export async function POST(req: NextRequest) {
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    count('bad_request');
    return fail(415, 'Format de requête invalide.');
  }
  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > LIMITS.body) {
    count('too_large');
    return fail(413, 'Requête trop volumineuse.');
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local';
  if (limited(ip)) {
    count('rate_limited');
    return fail(429, 'Trop de tentatives. Réessaie dans quelques minutes.');
  }

  const text = await req.text().catch(() => '');
  if (Buffer.byteLength(text, 'utf8') > LIMITS.body) {
    count('too_large');
    return fail(413, 'Requête trop volumineuse.');
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    count('bad_request');
    return fail(400, 'Requête invalide.');
  }

  // Champ piège invisible : un humain ne le remplit jamais. Réponse neutre, rien n'est enregistré.
  const b = body as Record<string, unknown> | null;
  if (b && typeof b.website === 'string' && b.website.trim()) {
    count('honeypot');
    return OK();
  }

  const parsed = validateWaitlist(body);
  if (!parsed.ok) {
    count('invalid');
    return fail(400, 'Vérifie les champs indiqués.', { fields: parsed.errors });
  }
  const entry = parsed.entry;

  const started = Date.now();
  let created: boolean;
  try {
    ({ created } = await saveWaitlistEntry(entry));
    metric('formation_waitlist.store_ms', Date.now() - started, { outcome: 'ok' });
  } catch (error) {
    metric('formation_waitlist.store_ms', Date.now() - started, { outcome: 'error' });
    const notConfigured = error instanceof AdminDbNotConfigured;
    count(notConfigured ? 'not_configured' : 'store_error');
    console.error('[formation-waitlist] écriture impossible', notConfigured ? 'FIREBASE_SERVICE_ACCOUNT manquant' : (error as Error)?.message);
    return fail(503, 'Ton inscription n’a pas pu être enregistrée. Réessaie dans un instant.');
  }
  count(created ? 'created' : 'updated');

  // Avis à Ozirus après la réponse : un échec d'envoi n'annule jamais l'inscription (déjà enregistrée).
  after(async () => {
    const res = await sendMail({
      to: OZIRUS_INBOX,
      replyTo: entry.email,
      subject: `IA LEVERAGE — ${created ? 'nouvelle inscription' : 'inscription mise à jour'} : ${entry.firstName}`,
      text: [
        `Prénom : ${entry.firstName}`,
        `E-mail : ${entry.email}`,
        `WhatsApp : ${entry.whatsapp}`,
        `Pays : ${countryLabel(entry.country)}`,
        `Objectif : ${goalLabel(entry.goal)}`,
        `Équipement : ${deviceLabel(entry.device)}`,
        ...(entry.source ? [`Source : ${entry.source}`] : []),
        '',
        created
          ? 'Enregistré dans Firestore (formation_waitlist). Consentement au contact donné.'
          : 'Cette adresse était déjà inscrite : coordonnées mises à jour dans Firestore (formation_waitlist).',
        'Liste complète (privée) : https://ozirus.agency/admin/formation',
      ].join('\n'),
    });
    metric('formation_waitlist.notify', 1, { outcome: res.ok ? 'sent' : res.notConfigured ? 'not_configured' : 'error' });
    if (!res.ok) console.error('[formation-waitlist] avis Ozirus non envoyé :', res.error);
  });

  return OK();
}
