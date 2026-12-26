import { identify, unauthorized, json } from '@/lib/access'
import { getThread, setThreadStatus } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { id } = await params
  const thread = await getThread(id)
  if (!thread) return json({ error: 'not found' }, 404)
  const b = (await req.json().catch(() => ({}))) as { status?: string; revision_id?: string }
  if (!b.status || !['open', 'addressed', 'resolved', 'stale'].includes(b.status)) {
    return json({ error: 'invalid status' }, 400)
  }
  await setThreadStatus(id, b.status, b.revision_id)
  return json({ ok: true })
}
