import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader, SiteFoot } from '@/components/site-header'
import { JsonLd } from '@/components/json-ld'
import { listPublished } from '@/lib/repo'
import { formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

const DESCRIPTION = 'Writing on evidence and measurement in medical AI, and the engineering behind it.'

export const metadata: Metadata = {
  title: 'Blog',
  description: DESCRIPTION,
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    siteName: 'Guilherme Almeida',
    locale: 'en_GB',
    url: '/blog',
    title: 'Blog — Guilherme Almeida',
    description: DESCRIPTION,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Guilherme Almeida — blog' }],
  },
  twitter: { card: 'summary_large_image', title: 'Blog — Guilherme Almeida', description: DESCRIPTION, images: ['/og.png'] },
}

export default async function BlogIndex() {
  const posts = await listPublished().catch(() => [])
  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Blog — Guilherme Almeida',
          url: 'https://galmeida.uk/blog',
          description: DESCRIPTION,
          isPartOf: { '@id': 'https://galmeida.uk/#website' },
          hasPart: posts.map((p) => ({
            '@type': 'BlogPosting',
            headline: p.title,
            url: `https://galmeida.uk/blog/${p.slug}`,
            datePublished: p.date || p.created_at,
          })),
        }}
      />
      <SiteHeader current="blog" />
      <div className="page-head">
        <h1>
          Writing<span className="stop">.</span>
        </h1>
        <p className="standfirst">Evidence and measurement in medical AI, and the engineering behind it.</p>
      </div>

      {posts.length === 0 ? (
        <p className="empty">Nothing published yet.</p>
      ) : (
        <ul className="posts">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`}>
                <span className="date">{formatDate(p.date || p.created_at)}</span>
                <span className="ptitle">{p.title}</span>
                {p.summary ? <span className="summary">{p.summary}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <SiteFoot />
    </div>
  )
}
