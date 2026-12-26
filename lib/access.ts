import { createRemoteJWKSet, jwtVerify } from 'jose'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { headers } from 'next/headers'

export type Identity = { ok: boolean; email: string }

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null

export async function identify(req?: Request): Promise<Identity> {
  const { env } = await getCloudflareContext({ async: true })
  const e = env as unknown as { TEAM_DOMAIN?: string; POLICY_AUD?: string }

  const token = req ? req.headers.get('cf-access-jwt-assertion') : (await headers()).get('cf-access-jwt-assertion')

  if (!e.TEAM_DOMAIN || !e.POLICY_AUD) {
    // Access not configured (local dev): open only outside production.
    const dev = process.env.NODE_ENV !== 'production'
    return { ok: dev, email: dev ? 'dev' : '' }
  }
  if (!token) return { ok: false, email: '' }
  try {
    jwks ??= createRemoteJWKSet(new URL(`https://${e.TEAM_DOMAIN}/cdn-cgi/access/certs`))
    const audiences = e.POLICY_AUD.split(',').map((a) => a.trim()).filter(Boolean)
    const { payload } = await jwtVerify(token, jwks, { audience: audiences })
    const email = (payload.email as string) || (payload.common_name as string) || 'agent'
    return { ok: true, email }
  } catch {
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
