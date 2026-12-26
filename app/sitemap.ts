import type { MetadataRoute } from 'next'
import { listPublished } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listPublished().catch(() => [])
  return [
    { url: 'https://galmeida.uk/', changeFrequency: 'monthly' },
    { url: 'https://galmeida.uk/blog', changeFrequency: 'weekly' },
    { url: 'https://galmeida.uk/cv', changeFrequency: 'monthly' },
    ...posts.map((p) => ({
      url: `https://galmeida.uk/blog/${p.slug}`,
      lastModified: p.created_at,
    })),
  ]
}
