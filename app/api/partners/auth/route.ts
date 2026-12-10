import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { AdminDbNotConfigured } from '@/lib/partners/adminDb';
import { serverPartners } from '@/lib/partners/serverService';
import { PARTNERS_COOKIE, SESSION_DAYS, safeEqual, signSession, verifySession } from '@/lib/partners/session';

export const runtime = 'nodejs';

// Connexion à l'espace Partenaires, vérifiée côté serveur.
// GET    → session en cours (cookie, ou connexion Google admin via NextAuth)
// POST   → { mode: 'admin', key } | { mode: 'setter', email, pin } : pose le cookie signé
// DELETE → déconnexion

const ADMIN_EMAILS = ['info.ozirus@gmail.com', 'contact.fotie@gmail.com'];
const clean = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function withCookie(res: NextResponse, token: string | null) {
  res.cookies.set(PARTNERS_COOKIE, token ?? '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: token ? SESSION_DAYS * 86_400 : 0,
  });
  return res;
}

async function googleAdmin() {
  try {
    const session = await auth();
    const email = session?.user?.email?.toLowerCase();
    return !!email && ADMIN_EMAILS.includes(email);
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const session = await verifySession(req.cookies.get(PARTNERS_COOKIE)?.value);
  if (session) return NextResponse.json({ role: session.role, setterId: session.setterId ?? null });
  // Déjà connecté en admin sur /login (Google) : on ouvre la session Partenaires directement.
  if (await googleAdmin()) {
    return withCookie(NextResponse.json({ role: 'admin', setterId: null }), await signSession({ role: 'admin' }));
  }
  return NextResponse.json({ role: null, setterId: null });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const mode = clean(body.mode, 10);

  if (mode === 'admin') {
    const expected = process.env.PARTNERS_ADMIN_KEY?.trim();
    const key = clean(body.key, 200);
    if (expected && key && safeEqual(key, expected)) {
      return withCookie(NextResponse.json({ role: 'admin', setterId: null }), await signSession({ role: 'admin' }));
    }
    await new Promise(r => setTimeout(r, 600)); // ralentit les essais en série
    return NextResponse.json({ error: 'Clé admin invalide.' }, { status: 401 });
  }

  if (mode === 'setter') {
    const email = clean(body.email, 160).toLowerCase();
    const pin = clean(body.pin, 20);
    if (!email || !pin) return NextResponse.json({ error: 'E-mail et code PIN obligatoires.' }, { status: 400 });
    let setters;
    try {
      setters = await serverPartners.listSetters();
    } catch (e) {
      if (e instanceof AdminDbNotConfigured) return NextResponse.json({ error: e.message }, { status: 503 });
      throw e;
    }
    const match = setters.find(s => s.email.toLowerCase() === email && safeEqual(String(s.pin), pin));
    if (!match) {
      await new Promise(r => setTimeout(r, 600));
      return NextResponse.json({ error: 'E-mail ou code PIN setter incorrect.' }, { status: 401 });
    }
    if (!match.active) return NextResponse.json({ error: 'Ce compte setter est désactivé. Contactez l’admin.' }, { status: 403 });
    return withCookie(NextResponse.json({ role: 'setter', setterId: match.id }), await signSession({ role: 'setter', setterId: match.id }));
  }

  return NextResponse.json({ error: 'Mode de connexion inconnu.' }, { status: 400 });
}

export async function DELETE() {
  return withCookie(NextResponse.json({ ok: true }), null);
}
