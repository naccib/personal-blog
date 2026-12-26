import { createLocalJWKSet, jwtVerify, type JWK } from 'jose'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { headers } from 'next/headers'

export type Identity = { ok: boolean; email: string }

type KeySet = ReturnType<typeof createLocalJWKSet>
let keySets: Record<string, KeySet> = {}

// Fetch the Access JWKS with the global fetch and build a local key set.
// jose's remote loader uses Node's https, which the Workers runtime does not provide.
async function getKeySet(teamDomain: string): Promise<KeySet> {
  const cached = keySets[teamDomain]
  if (cached) return cached
  const res = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`)
  const { keys } = (await res.json()) as { keys: JWK[] }
  const set = createLocalJWKSet({ keys })
  keySets[teamDomain] = set
  return set
}

export async function identify(req?: Request): Promise<Identity> {
  const { env } = await getCloudflareContext({ async: true })
  const e = env as unknown as { TEAM_DOMAIN?: string; POLICY_AUD?: string }

  const token = req ? req.headers.get('cf-access-jwt-assertion') : (await headers()).get('cf-access-jwt-assertion')

  if (!e.TEAM_DOMAIN || !e.POLICY_AUD) {
    // Access not configured (local dev): open only outside production.
    const dev = process.env.NODE_ENV !== 'production'
    return { ok: dev, email: dev ? 'dev' : '' }
  }
  if (!token) {
    // No Access JWT: allow in `next dev`, deny in production (Access always adds the header when configured).
    const dev = process.env.NODE_ENV !== 'production'
    return { ok: dev, email: dev ? 'dev' : '' }
  }
  try {
    const audiences = e.POLICY_AUD.split(',')
      .map((a) => a.trim())
      .filter(Boolean)
    const { payload } = await jwtVerify(token, await getKeySet(e.TEAM_DOMAIN), { audience: audiences })
    const email = (payload.email as string) || (payload.common_name as string) || 'agent'
    return { ok: true, email }
  } catch (err) {
    console.error('access: verify failed', err instanceof Error ? err.message : String(err))
    return { ok: false, email: '' }
  }
}

export function unauthorized() {
  return new Response(JSON.stringify({ error: 'unauthorised' }), {
    status: 401,
    headers: { 'content-type': 'application/json' },
  })
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })
}
