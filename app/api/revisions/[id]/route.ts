import { identify, unauthorized, json } from '@/lib/access'
import { getRevision } from '@/lib/repo'

export const dynamic = 'force-dynamic'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await identify(req)
  if (!me.ok) return unauthorized()
  const { id } = await params
  const rev = await getRevision(id)
  if (!rev) return json({ error: 'not found' }, 404)
  return json({ id: rev.id, content: rev.content })
}
