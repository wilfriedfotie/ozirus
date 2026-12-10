// Pays du visiteur (en-tête posé par Vercel), pour choisir la devise de la home (lib/currency.tsx).
// En local, l'en-tête est absent : `country` vaut null et la home reste en euro.
export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  const country = req.headers.get('x-vercel-ip-country');
  return Response.json({ country: country ? country.toUpperCase() : null }, { headers: { 'Cache-Control': 'no-store' } });
}
