import { identify, unauthorized, json } from '@/lib/access'
import { getPost, createRevision, touchAddressedThreads } from '@/lib/repo'

export const dynamic = 'force-dynamic'

type Body = {
  parent_id?: string | null
  title?: string
  summary?: string
  date?: string
  content?: string
  message?: string
  resolves?: string[]
}

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return json({ error: 'not found' }, 404)
  const body = (await req.json().catch(() => ({}))) as Body
  if (typeof body.content !== 'string') return json({ error: 'content required' }, 400)
  const id = await createRevision(post.id, {
    parent_id: body.parent_id ?? post.current_revision_id,
    title: body.title ?? '',
    summary: body.summary ?? '',
    date: body.date ?? '',
    content: body.content,
    author: me.email,
    message: body.message ?? '',
  })
  if (Array.isArray(body.resolves) && body.resolves.length) {
    await touchAddressedThreads(post.id, body.resolves, id)
  }
  return json({ id }, 201)
}
