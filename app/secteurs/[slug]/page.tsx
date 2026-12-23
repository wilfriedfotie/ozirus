import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_SECTORS, getRelatedSectors, getSectorBySlug } from '@/lib/sectors';
import { localizeSector } from '@/lib/sectors/localize';
import SectorExperienceClient from '@/components/sectors/SectorExperienceClient';

const SITE_URL = 'https://ozirus.agency';

export function generateStaticParams() {
  return ALL_SECTORS.map(sector => ({ slug: sector.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sector = getSectorBySlug(slug);
  if (!sector) {
    return { title: 'Secteur introuvable | Ozirus Agency' };
  }

  const canonical = `${SITE_URL}/secteurs/${sector.slug}`;

  return {
    title: sector.seo.title,
    description: sector.seo.description,
    keywords: sector.seo.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title: sector.seo.title,
      description: sector.seo.description,
      url: canonical,
      siteName: 'Ozirus Agency',
      type: 'article',
      locale: 'fr_FR',
      images: [
        {
          url: sector.heroImage,
          width: 1200,
          height: 630,
          alt: sector.seo.ogAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: sector.seo.title,
      description: sector.seo.description,
      images: [sector.heroImage],
    },
  };
}

export default async function SectorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sector = getSectorBySlug(slug);
  if (!sector) notFound();

  const relatedSectors = getRelatedSectors(sector);
  const canonical = `${SITE_URL}/secteurs/${sector.slug}`;

  // JSON-LD multi-entités pour SEO & GEO (Service + FAQPage + BreadcrumbList + HowTo)
  // Même version que le HTML servi (hors Afrique) : les données structurées doivent correspondre au texte affiché.
  const eu = localizeSector(sector);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Secteurs', item: `${SITE_URL}/secteurs` },
          { '@type': 'ListItem', position: 3, name: eu.name, item: canonical },
        ],
      },
      {
        '@type': 'Service',
        name: `Solutions IA pour ${eu.name}`,
        serviceType: `Intégration IA et automatisation — ${eu.name}`,
        description: sector.seo.geoSummary,
        url: canonical,
        provider: {
          '@type': 'Organization',
          name: 'Ozirus Agency',
          url: SITE_URL,
        },
        audience: {
          '@type': 'Audience',
          audienceType: eu.decisionMaker,
        },
        areaServed: ['Afrique', 'Europe', 'Amérique du Nord', 'France', 'Suisse', 'Belgique', 'Canada', 'Cameroun', 'Côte d’Ivoire', 'Sénégal'],
      },
      {
        '@type': 'HowTo',
        name: `Déployer l’IA dans le secteur ${eu.name}`,
        description: sector.seo.description,
        step: eu.roadmap.map((r, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          name: r.title,
          text: r.detail,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: eu.faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SectorExperienceClient sector={sector} relatedSectors={relatedSectors} />
    </>
  );
}
