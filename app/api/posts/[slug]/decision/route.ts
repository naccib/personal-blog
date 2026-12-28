import { identify, unauthorized, json } from '@/lib/access'
import { getPost, setPostStatus } from '@/lib/repo'

export const dynamic = 'force-dynamic'

// POST /api/posts/:slug/decision  { decision: "accept" | "decline" }
// accept: an AI draft becomes a normal blog draft; decline: it leaves the review queue.
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return json({ error: 'not found' }, 404)
  const b = (await req.json().catch(() => ({}))) as { decision?: string }
  if (b.decision !== 'accept' && b.decision !== 'decline') {
    return json({ error: 'decision must be accept or decline' }, 400)
  }
  if (b.decision === 'decline') {
    await setPostStatus(slug, 'declined')
    return json({ status: 'declined' })
  }
  if (post.status === 'published') return json({ error: 'already published' }, 400)
  await setPostStatus(slug, 'draft')
  return json({ status: 'draft' })
}
