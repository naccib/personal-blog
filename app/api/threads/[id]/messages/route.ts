import { identify, unauthorized, json } from '@/lib/access'
import { addMessage, getThread } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { id } = await params
  const thread = await getThread(id)
  if (!thread) return json({ error: 'not found' }, 404)
  const b = (await req.json().catch(() => ({}))) as { body?: string; revision_id?: string }
  if (!b.body) return json({ error: 'body required' }, 400)
  await addMessage(id, me.email, b.body, b.revision_id)
  return json({ ok: true }, 201)
}
