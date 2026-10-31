import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

// Em produção libera tudo exceto /api/. Em preview/staging defina ALLOW_INDEXING=0 para bloquear.
export default function robots(): MetadataRoute.Robots {
  const allow = process.env.ALLOW_INDEXING !== '0';
  return {
    rules: allow ? [{ userAgent: '*', allow: '/', disallow: ['/api/'] }] : [{ userAgent: '*', disallow: '/' }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
