import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { identify } from '@/lib/access'
import { listAll } from '@/lib/repo'
import { NewPost } from '@/components/studio/new-post'
import { ProposalActions } from '@/components/studio/proposal-actions'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Studio', robots: { index: false, follow: false } }

export default async function StudioIndex() {
  const me = await identify()
  if (!me.ok) notFound()
  const all = await listAll().catch(() => [])
  const proposals = all.filter((p) => p.status === 'proposed')
  const posts = all.filter((p) => p.status !== 'proposed')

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

      {proposals.length ? (
        <section className="st-ai">
          <div className="st-section-title">
            AI drafts <span className="st-badge open">{proposals.length} to review</span>
          </div>
          <div className="st-rev-meta">
            Written by agents without being asked. Accept one to turn it into a normal draft you can edit and publish;
            decline to drop it from the queue.
          </div>
          <ul className="st-list">
            {proposals.map((p) => (
              <li key={p.slug} className="st-proposal">
                <div className="st-proposal-main">
                  <Link href={`/studio/${p.slug}`}>{p.title || p.slug}</Link>
                  <span className="st-badge">AI draft</span>
                  {p.summary ? <div className="st-rev-meta st-proposal-summary">{p.summary}</div> : null}
                  <div className="st-rev-meta">
                    {p.author} · {new Date(p.created_at).toLocaleString('en-GB')}
                  </div>
                </div>
                <ProposalActions slug={p.slug} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="st-section-title" style={{ marginTop: 28 }}>
        Drafts and published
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
