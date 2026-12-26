import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { identify } from '@/lib/access'
import { listAll } from '@/lib/repo'
import { NewPost } from '@/components/studio/new-post'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Studio', robots: { index: false, follow: false } }

export default async function StudioIndex() {
  const me = await identify()
  if (!me.ok) notFound()
  const posts = await listAll().catch(() => [])
  return (
    <div className="st-shell st">
      <div className="st-bar">
        <div>
          <div className="st-title">Studio</div>
          <div className="st-rev-meta">signed in as {me.email}</div>
        </div>
        <div className="st-actions">
          <a href="/">View site</a>
        </div>
      </div>
      <NewPost />
      {posts.length === 0 ? (
        <p className="st-rev-meta" style={{ marginTop: 18 }}>
          No posts yet.
        </p>
      ) : (
        <ul className="st-list">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/studio/${p.slug}`}>{p.title || p.slug}</Link>
              <span className="st-badge">{p.status}</span>
              <span className="st-rev-meta">/{p.slug}</span>
              {p.open_threads ? <span className="st-badge open">{p.open_threads} open</span> : null}
              <span style={{ flex: 1 }} />
              <span className="st-rev-meta">{new Date(p.updated_at).toLocaleString('en-GB')}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
