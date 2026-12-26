import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader, SiteFoot } from '@/components/site-header'
import { listPublished } from '@/lib/repo'
import { formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Writing on evidence and measurement in medical AI, and the engineering behind it.',
}

export default async function BlogIndex() {
  const posts = await listPublished().catch(() => [])
  return (
    <div className="wrap">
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
