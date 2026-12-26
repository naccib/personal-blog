import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { identify } from '@/lib/access'
import { getPost, getRevision, listRevisions, listThreads } from '@/lib/repo'
import { Studio } from '@/components/studio/studio'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Studio', robots: { index: false, follow: false } }

export default async function StudioPost({ params }: { params: Promise<{ slug: string }> }) {
  const me = await identify()
  if (!me.ok) notFound()
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()
  const revision = post.current_revision_id ? await getRevision(post.current_revision_id) : null
  const published = post.published_revision_id ? await getRevision(post.published_revision_id) : null
  const revisions = await listRevisions(post.id)
  const threads = await listThreads(post.id)
  return (
    <Studio
      slug={slug}
      initial={{
        post: {
          slug: post.slug,
          status: post.status,
          current_revision_id: post.current_revision_id,
          published_revision_id: post.published_revision_id,
        },
        revision,
        published,
        revisions,
        threads,
      }}
    />
  )
}
