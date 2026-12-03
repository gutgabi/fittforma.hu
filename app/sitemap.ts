import type { MetadataRoute } from 'next';
import { getPrograms } from '@/lib/data';
import { site } from '@/lib/config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const programs = await getPrograms();
  const pages = ['', '/rolam', '/csoportos-edzesek', '/online-tornak', '/naptar', '/kapcsolat', '/tagsag', '/videotar', '/aszf', '/adatvedelem', '/impresszum'];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: 'weekly' as const })),
    ...programs.map((p) => ({ url: `${site.url}/program/${p.slug}`, changeFrequency: 'weekly' as const }))
  ];
}
