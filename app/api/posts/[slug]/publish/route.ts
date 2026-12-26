import { identify, unauthorized, json } from '@/lib/access'
import { getPost, publishRevision } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return json({ error: 'not found' }, 404)
  const b = (await req.json().catch(() => ({}))) as {
    revision_id?: string
    rendered_html?: string
    title?: string
    summary?: string
    date?: string
  }
  if (!b.revision_id || typeof b.rendered_html !== 'string') {
    return json({ error: 'revision_id and rendered_html required' }, 400)
  }
  await publishRevision(post.id, b.revision_id, b.rendered_html, b.title ?? '', b.summary ?? '', b.date ?? '')
  return json({ ok: true })
}
