// Image d'aperçu (1200×630) d'une ressource, affichée par LinkedIn sous le lien.
import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { HUB_HOST, getRessource, listRessources } from '@/lib/ressources';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return listRessources(true).map(r => ({ slug: r.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = getRessource(slug);
  if (!r) return new Response('Ressource introuvable', { status: 404 });
  // Coupe sur un mot entier : l'aperçu LinkedIn n'affiche que 2 ou 3 lignes.
  const description = r.description.length > 120 ? `${r.description.slice(0, 120).replace(/[\s,;:.]+\S*$/, '')}…` : r.description;
  // Clash Display (titres) : converti en .ttf, le seul format lu par le générateur d'images.
  const font = (weight: string) => fs.readFileSync(path.join(process.cwd(), 'lib', 'og-fonts', `ClashDisplay-${weight}.ttf`));
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', background: '#fff', color: '#0A0A0A', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 600, fontFamily: 'Clash Display' }}>Ozirus<span style={{ color: '#7967FF' }}>.</span></div>
          <div style={{ display: 'flex', fontSize: 24, color: '#525252' }}>Ressource gratuite</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', width: 72, height: 8, borderRadius: 8, background: '#7967FF' }} />
          <div style={{ display: 'flex', fontSize: r.title.length > 40 ? 64 : 80, fontWeight: 500, fontFamily: 'Clash Display', lineHeight: 1.04, letterSpacing: '-0.02em', maxWidth: 1000 }}>{r.title}</div>
          {description && <div style={{ display: 'flex', fontSize: 28, lineHeight: 1.4, color: '#525252', maxWidth: 980 }}>{description}</div>}
        </div>
        <div style={{ display: 'flex' }}>
          <div style={{ display: 'flex', padding: '12px 22px', borderRadius: 999, background: '#F6F4FF', color: '#5242D9', fontSize: 26, fontWeight: 700 }}>{`${HUB_HOST}/${r.slug}`}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Clash Display', data: font('Medium'), weight: 500, style: 'normal' },
        { name: 'Clash Display', data: font('Semibold'), weight: 600, style: 'normal' },
      ],
    },
  );
}
