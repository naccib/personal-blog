import { getCloudflareContext } from '@opennextjs/cloudflare'
import type { D1 } from './types'

export async function getDB(): Promise<D1> {
  const { env } = await getCloudflareContext({ async: true })
  const db = (env as unknown as { DB?: D1 }).DB
  if (!db) throw new Error('D1 binding DB is not configured')
  return db
}

export const now = () => new Date().toISOString()
export const uid = () => crypto.randomUUID()
