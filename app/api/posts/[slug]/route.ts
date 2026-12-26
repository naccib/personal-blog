import { identify, unauthorized, json } from '@/lib/access'
import { getPost, getRevision, listRevisions, listThreads } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return json({ error: 'not found' }, 404)
  const [revision, published, revisions, threads] = await Promise.all([
    post.current_revision_id ? getRevision(post.current_revision_id) : null,
    post.published_revision_id ? getRevision(post.published_revision_id) : null,
    listRevisions(post.id),
    listThreads(post.id),
  ])
  return json({ post, revision, published, revisions, threads })
}
