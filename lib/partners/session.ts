/**
 * Session de l'espace Partenaires : cookie httpOnly signé (HMAC-SHA256, Web Crypto → utilisable dans le
 * middleware comme dans les routes). Posé par /api/partners/auth après vérification serveur de la clé admin
 * (PARTNERS_ADMIN_KEY), de la connexion Google admin (NextAuth) ou de l'e-mail + PIN d'un setter.
 * Secret : PARTNERS_SESSION_SECRET, sinon AUTH_SECRET (déjà présent pour NextAuth).
 */
export const PARTNERS_COOKIE = 'ozirus_partners';
export const SESSION_DAYS = 30;

export type PartnersSession = { role: 'admin' | 'setter'; setterId?: string; exp: number };

const enc = new TextEncoder();
const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
};

function secret() {
  const s = process.env.PARTNERS_SESSION_SECRET?.trim() || process.env.AUTH_SECRET?.trim();
  if (!s) throw new Error('PARTNERS_SESSION_SECRET (ou AUTH_SECRET) manquant.');
  return s;
}

async function hmac(data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

/** Comparaison à temps constant. */
export function safeEqual(a: string, b: string) {
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export async function signSession(s: Omit<PartnersSession, 'exp'>): Promise<string> {
  const payload: PartnersSession = { ...s, exp: Date.now() + SESSION_DAYS * 86_400_000 };
  const body = b64url(enc.encode(JSON.stringify(payload)));
  return `${body}.${b64url(await hmac(body))}`;
}

export async function verifySession(token: string | undefined | null): Promise<PartnersSession | null> {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  try {
    if (!safeEqual(b64url(await hmac(body)), sig)) return null;
    const s = JSON.parse(new TextDecoder().decode(fromB64url(body))) as PartnersSession;
    if (!s || typeof s.exp !== 'number' || s.exp < Date.now()) return null;
    if (s.role !== 'admin' && !(s.role === 'setter' && s.setterId)) return null;
    return s;
  } catch {
    return null;
  }
}
