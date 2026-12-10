'use client';

import { useEffect, useState } from 'react';

// Sur ressources.ozirus.agency la ressource est à `/<slug>` ; sur le domaine principal (et en
// local) à `/ressources/<slug>`. Le premier rendu garde le chemin long, valable partout.
export default function HubLink({ slug, className, children }: { slug: string; className?: string; children: React.ReactNode }) {
  const [href, setHref] = useState(`/ressources/${slug}`);
  useEffect(() => {
    if (window.location.hostname.startsWith('ressources.')) setHref(`/${slug}`);
  }, [slug]);
  return <a href={href} className={className}>{children}</a>;
}
