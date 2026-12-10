// Même image d'aperçu que ../route.tsx, servie à une adresse versionnée dans le chemin
// (`/ressources/<slug>/og/<version>.png`) : c'est celle que référence og:image. Une version dans le
// chemin plutôt qu'en `?v=` : LinkedIn ne génère qu'une vignette de 160 px pour une image à query string.
import { listRessources, ogVersion } from '@/lib/ressources';
import { GET as renderOg } from '../route';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return listRessources(true).map(r => ({ slug: r.slug, file: `${ogVersion(r)}.png` }));
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug } = await params;
  return renderOg(request, { params: Promise.resolve({ slug }) });
}
