import { identify, unauthorized, json } from '@/lib/access'
import { createPost, listAll } from '@/lib/repo'

export const dynamic = 'force-dynamic'

// GET /api/proposals?status=proposed|draft|published|declined|all
// Lists AI-draft proposals (default: still in the queue) so agents can see what happened to them.
export async function GET(req: Request) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const status = new URL(req.url).searchParams.get('status') || 'proposed'
  const all = await listAll()
  if (status === 'all') return json({ proposals: all })
  return json({ proposals: all.filter((p) => p.status === status) })
}

// POST /api/proposals
// An agent submits a finished piece as an AI draft for the owner to review.
// Body: { title, summary?, date?, content, slug?, message? }
export async function POST(req: Request) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const b = (await req.json().catch(() => ({}))) as {
    title?: string
    summary?: string
    date?: string
    content?: string
    slug?: string
    message?: string
  }
  if (!b.title || !b.content) return json({ error: 'title and content required' }, 400)
  const created = await createPost({
    title: b.title,
    summary: b.summary,
    date: b.date,
    content: b.content,
    slug: b.slug,
    message: b.message,
    author: me.email,
    status: 'proposed',
  })
  return json({ slug: created.post.slug, id: created.revision_id, status: created.post.status }, 201)
}
