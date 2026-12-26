import { identify, unauthorized, json } from '@/lib/access'
import { getPost, getRevision, listRevisions, listThreads } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return json({ error: 'not found' }, 404)
  const revision = post.current_revision_id ? await getRevision(post.current_revision_id) : null
  return json({
    post,
    revision,
    published: post.published_revision_id ? await getRevision(post.published_revision_id) : null,
    revisions: await listRevisions(post.id),
    threads: await listThreads(post.id),
  })
}
