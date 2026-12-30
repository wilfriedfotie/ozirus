/**
 * Accès admin à la liste d'attente IA LEVERAGE, vérifié côté serveur avec les connexions qui existent déjà :
 *  - connexion Google admin (NextAuth, `/login`) avec un e-mail autorisé ;
 *  - ou session admin de l'espace Partenaires (cookie httpOnly signé `ozirus_partners`, rôle `admin`,
 *    obtenu avec PARTNERS_ADMIN_KEY sur partners.ozirus.agency).
 * Aucune clé dans l'URL ni dans localStorage : les données ne quittent le serveur qu'après cette vérification.
 */
import 'server-only';
import { cookies } from 'next/headers';
import { auth } from '@/auth';
import { PARTNERS_COOKIE, verifySession } from '@/lib/partners/session';

// Même liste que auth.config.ts et app/api/partners/auth.
const ADMIN_EMAILS = ['info.ozirus@gmail.com', 'contact.fotie@gmail.com'];

export async function formationAdmin(): Promise<{ ok: boolean; via?: 'google' | 'partners' }> {
  try {
    const session = await auth();
    const email = session?.user?.email?.toLowerCase();
    if (email && ADMIN_EMAILS.includes(email)) return { ok: true, via: 'google' };
  } catch {
    /* NextAuth non configuré : on tente la session Partenaires. */
  }
  try {
    const store = await cookies();
    const s = await verifySession(store.get(PARTNERS_COOKIE)?.value);
    if (s?.role === 'admin') return { ok: true, via: 'partners' };
  } catch {
    /* secret de session absent */
  }
  return { ok: false };
}
