import NextAuth from 'next-auth';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { authConfig } from './auth.config';
import { PARTNERS_COOKIE, verifySession } from './lib/partners/session';

const { auth } = NextAuth(authConfig);

// Routes Partenaires ouvertes sans session : la connexion elle-même, et le webhook Resend (signé).
const PARTNERS_PUBLIC = ['/api/partners/auth', '/api/partners/resend-webhook'];

export default async function middleware(req: NextRequest, ev: NextFetchEvent) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/api/partners')) {
    if (PARTNERS_PUBLIC.some(p => pathname === p || pathname.startsWith(`${p}/`))) return NextResponse.next();
    const session = await verifySession(req.cookies.get(PARTNERS_COOKIE)?.value);
    if (!session) return NextResponse.json({ error: 'Connexion requise.' }, { status: 401 });
    return NextResponse.next();
  }
  // /admin : protection NextAuth (connexion Google, e-mails autorisés dans auth.config.ts)
  return (auth as unknown as (r: NextRequest, e: NextFetchEvent) => Promise<Response>)(req, ev);
}

export const config = {
  matcher: ['/admin/:path*', '/api/partners/:path*'],
};
