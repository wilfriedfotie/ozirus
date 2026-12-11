import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { OZIRUS_INBOX, sendMail } from '@/lib/mailer';
import { adminDb } from '@/lib/partners/adminDb';

export const runtime = 'nodejs';

// Liste d'attente d'Ozia (ozia.ozirus.agency) :
// 1. inscription enregistrée par le serveur dans Firestore `ozia_waitlist` (règles à `if false`,
//    id = hash de l'e-mail : une 2e inscription met la fiche à jour au lieu de la dupliquer) ;
// 2. e-mail à Ozirus (réponse directe à l'inscrit via reply-to) ;
// 3. confirmation à l'inscrit (non bloquante).
// L'inscription compte si l'une des deux traces (Firestore ou e-mail à Ozirus) a réussi.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const SIZES: Record<string, string> = {
  '1-9': '1 à 9 personnes',
  '10-49': '10 à 49 personnes',
  '50-199': '50 à 199 personnes',
  '200+': '200 personnes et plus',
};

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  // Champ piège invisible : un humain ne le remplit jamais.
  if (clean(body.website)) return NextResponse.json({ ok: true });

  const email = clean(body.email, 160).toLowerCase();
  const firstName = clean(body.firstName, 80);
  const company = clean(body.company, 160);
  const size = SIZES[clean(body.size, 10)] ? clean(body.size, 10) : '';
  const tools = Array.isArray(body.tools) ? body.tools.map((t: unknown) => clean(t, 40)).filter(Boolean).slice(0, 12) : [];
  const task = clean(body.task, 1500);
  const source = clean(body.source, 300);
  if (!EMAIL.test(email)) {
    return NextResponse.json({ error: 'Indiquez une adresse e-mail valide.' }, { status: 400 });
  }

  let stored = false;
  try {
    const id = createHash('sha256').update(email).digest('hex').slice(0, 32);
    const ref = adminDb().collection('ozia_waitlist').doc(id);
    const snap = await ref.get();
    await ref.set(
      {
        email,
        ...(firstName && { firstName }),
        ...(company && { company }),
        ...(size && { size }),
        ...(tools.length && { tools }),
        ...(task && { task }),
        ...(source && { source }),
        updatedAt: FieldValue.serverTimestamp(),
        ...(!snap.exists && { createdAt: FieldValue.serverTimestamp(), status: 'waiting' }),
      },
      { merge: true },
    );
    stored = true;
  } catch (error) {
    console.error('[ozia-waitlist] Firestore', error);
  }

  const who = [firstName, company && `(${company})`].filter(Boolean).join(' ') || email;
  const notified = await sendMail({
    to: OZIRUS_INBOX,
    replyTo: email,
    subject: `Liste d’attente Ozia : ${who}`,
    text: [
      `E-mail : ${email}`,
      ...(firstName ? [`Prénom : ${firstName}`] : []),
      ...(company ? [`Entreprise : ${company}`] : []),
      ...(size ? [`Taille : ${SIZES[size]}`] : []),
      ...(tools.length ? [`Outils : ${tools.join(', ')}`] : []),
      ...(source ? [`Source : ${source}`] : []),
      ...(task ? ['', 'Première tâche à confier :', task] : []),
      '',
      stored ? 'Enregistré dans Firestore (ozia_waitlist).' : '⚠ Non enregistré dans Firestore : à saisir à la main.',
    ].join('\n'),
  });
  if (!notified.ok) console.error('[ozia-waitlist] e-mail Ozirus', notified.error);

  if (!stored && !notified.ok) {
    return NextResponse.json(
      { error: 'Inscription impossible pour le moment. Écrivez-nous à wilfried@ozirus.agency.' },
      { status: 503 },
    );
  }

  await sendMail({
    to: email,
    replyTo: OZIRUS_INBOX,
    subject: 'Vous êtes sur la liste d’attente d’Ozia',
    text: [
      `Bonjour${firstName ? ` ${firstName}` : ''},`,
      '',
      'Votre place sur la liste d’attente d’Ozia est réservée. Nous ouvrons l’accès par petits groupes, pour installer Ozia avec chaque entreprise et la régler sur vos outils.',
      '',
      'Une question, ou une tâche que vous aimeriez lui confier en premier ? Répondez simplement à cet e-mail : c’est moi qui le lis.',
      '',
      'Wilfried Fotie',
      'Fondateur, Ozirus Agency',
      'https://ozia.ozirus.agency',
    ].join('\n'),
  });

  return NextResponse.json({ ok: true });
}
