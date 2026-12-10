// Sert une ressource du hub telle quelle (HTML autonome de content/ressources/<slug>.html),
// enrichie de l'aperçu de lien. Prérendu au build ; un slug inconnu répond 404.
import { getRessource, listRessources, renderRessource } from '@/lib/ressources';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return listRessources(true).map(r => ({ slug: r.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ressource = getRessource(slug);
  if (!ressource) return new Response('Ressource introuvable', { status: 404 });
  return new Response(renderRessource(ressource), { headers: { 'content-type': 'text/html; charset=utf-8' } });
}
