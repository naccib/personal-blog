import { latestPublished } from '@/lib/repo'
import { landingHtml } from '@/lib/landing'

export const dynamic = 'force-dynamic'

export async function GET() {
  const latest = await latestPublished().catch(() => null)
  const data = latest ? { slug: latest.slug, title: latest.title } : null
  return new Response(landingHtml(data), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  })
}
