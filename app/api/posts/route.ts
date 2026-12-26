import { identify, unauthorized, json } from '@/lib/access'
import { listAll, createPost } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  return json({ posts: await listAll() })
}

export async function POST(req: Request) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const body = (await req.json().catch(() => ({}))) as { title?: string; content?: string; slug?: string; date?: string }
  const created = await createPost({ ...body, author: me.email })
  return json(created, 201)
}
