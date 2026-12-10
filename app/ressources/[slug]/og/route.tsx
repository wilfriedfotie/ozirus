// Image d'aperçu (1200×630) d'une ressource, affichée par LinkedIn sous le lien.
// Composition du haut de la home : logo violet, titre centré (ligne noire + ligne violette),
// bouton pilule violet, adresse discrète en pied. Refonte = incrémenter OG_DESIGN (lib/ressources.ts),
// sinon LinkedIn garde l'ancienne image en cache.
import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { HUB_HOST, getRessource, listRessources } from '@/lib/ressources';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return listRessources(true).map(r => ({ slug: r.slug }));
}

// Clash Display en .ttf (seul format lu par le générateur) et logo officiel teinté #7967FF.
const asset = (name: string) => fs.readFileSync(path.join(process.cwd(), 'lib', 'og-assets', name));

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = getRessource(slug);
  if (!r) return new Response('Ressource introuvable', { status: 404 });
  const logo = `data:image/png;base64,${asset('logo-violet.png').toString('base64')}`;
  const long = r.title.length + r.tagline.length > 56;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '56px 72px 48px', background: '#fff', color: '#0A0A0A' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={154} height={44} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', fontFamily: 'Clash Display', fontWeight: 500, fontSize: long ? 70 : 84, lineHeight: 1.04, letterSpacing: '-0.03em', maxWidth: 1060 }}>
          <div style={{ display: 'flex' }}>{r.title}</div>
          {r.tagline && <div style={{ display: 'flex', color: '#7967FF' }}>{r.tagline}</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '20px 36px', borderRadius: 999, background: '#7967FF', color: '#fff', fontFamily: 'Clash Display', fontWeight: 600, fontSize: 30, boxShadow: '0 18px 36px -14px rgba(121,103,255,.75)' }}>
            {r.cta} <span style={{ display: 'flex', fontSize: 30 }}>→</span>
          </div>
          <div style={{ display: 'flex', fontSize: 22, color: '#71717A' }}>{`${HUB_HOST}/${r.slug}`}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Clash Display', data: asset('ClashDisplay-Medium.ttf'), weight: 500, style: 'normal' },
        { name: 'Clash Display', data: asset('ClashDisplay-Semibold.ttf'), weight: 600, style: 'normal' },
      ],
    },
  );
}
