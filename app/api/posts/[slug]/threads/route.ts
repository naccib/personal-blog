import { identify, unauthorized, json } from '@/lib/access'
import { getPost, createThread } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return json({ error: 'not found' }, 404)
  const b = (await req.json().catch(() => ({}))) as {
    revision_id?: string
    quote?: string
    prefix?: string
    suffix?: string
    body?: string
  }
  if (!b.quote || !b.body || !b.revision_id) return json({ error: 'revision_id, quote and body required' }, 400)
  const id = await createThread(post.id, {
    revision_id: b.revision_id,
    quote: b.quote,
    prefix: b.prefix,
    suffix: b.suffix,
    body: b.body,
    author: me.email,
  })
  return json({ id }, 201)
}
