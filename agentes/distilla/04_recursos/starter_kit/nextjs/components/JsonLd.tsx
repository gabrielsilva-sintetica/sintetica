/**
 * JSON-LD (guia 20): Organization + WebSite num único @graph. Server Component (0 JS no cliente).
 * Tudo vem de lib/site.ts e da env NEXT_PUBLIC_SITE_URL. O `<` é escapado para não fechar a tag <script>.
 */
import { site, siteUrl } from '@/lib/site';

export function JsonLd() {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: site.name,
        legalName: site.legalName,
        url: siteUrl,
        email: site.contactEmail,
        ...(site.social.length ? { sameAs: site.social } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: site.name,
        description: site.description,
        inLanguage: site.lang,
        publisher: { '@id': `${siteUrl}/#organization` },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }}
    />
  );
}
