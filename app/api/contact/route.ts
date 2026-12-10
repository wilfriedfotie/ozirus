import { NextRequest, NextResponse } from 'next/server';
import { OZIRUS_INBOX, sendMail } from '@/lib/mailer';

export const runtime = 'nodejs';

// Formulaire de contact du site (components/ContactModal.tsx) :
// 1. e-mail à Ozirus (réponse directe au visiteur via reply-to) ;
// 2. accusé de réception au visiteur (non bloquant).

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  // Champ piège invisible : un humain ne le remplit jamais.
  if (clean(body.website)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 160).toLowerCase();
  const company = clean(body.company, 160);
  const message = clean(body.message, 5000);
  const page = clean(body.page, 300);
  if (!name || !EMAIL.test(email) || !message) {
    return NextResponse.json({ error: 'Nom, e-mail valide et message sont obligatoires.' }, { status: 400 });
  }

  const sent = await sendMail({
    to: OZIRUS_INBOX,
    replyTo: email,
    subject: `Nouveau contact : ${name}${company ? ` (${company})` : ''}`,
    text: [
      `Nom : ${name}`,
      `E-mail : ${email}`,
      ...(company ? [`Entreprise : ${company}`] : []),
      ...(page ? [`Page : ${page}`] : []),
      '',
      message,
    ].join('\n'),
  });
  if (!sent.ok) {
    console.error('[contact]', sent.error);
    return NextResponse.json({ error: 'Envoi impossible pour le moment. Écrivez-nous à wilfried@ozirus.agency.' }, { status: sent.notConfigured ? 503 : 502 });
  }

  await sendMail({
    to: email,
    replyTo: OZIRUS_INBOX,
    subject: 'Ozirus a bien reçu votre message',
    text: `Bonjour ${name},\n\nMerci pour votre message, nous l’avons bien reçu. Nous revenons vers vous sous 24 h ouvrées.\n\nVotre message :\n${message}\n\nL’équipe Ozirus\nhttps://ozirus.agency`,
  });

  return NextResponse.json({ ok: true });
}
