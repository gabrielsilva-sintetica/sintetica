import type { MetadataRoute } from 'next';
import { routes, siteUrl } from '@/lib/site';

// Só URLs canônicas, indexáveis e com 200 (guia 20). Rotas vêm de lib/site.ts.
// lastmod: troque pela data real de edição de cada página (CMS/arquivo); `priority`/`changeFrequency` são ignorados pelo Google.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(process.env.NEXT_PUBLIC_BUILD_DATE ?? Date.now());
  return routes.map((r) => ({
    url: `${siteUrl}${r.path === '/' ? '' : r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
