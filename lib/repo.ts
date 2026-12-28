import { getDB, now, uid } from './db'

export type PostRow = {
  id: string
  slug: string
  status: 'draft' | 'published'
  current_revision_id: string | null
  published_revision_id: string | null
  created_at: string
  updated_at: string
}

export type RevisionRow = {
  id: string
  post_id: string
  parent_id: string | null
  title: string
  summary: string
  date: string
  content: string
  rendered_html: string | null
  author: string
  message: string
  created_at: string
}

export type MessageRow = {
  id: string
  thread_id: string
  author: string
  body: string
  revision_id: string | null
  created_at: string
}

export type ThreadRow = {
  id: string
  post_id: string
  revision_id: string
  quote: string
  prefix: string
  suffix: string
  status: 'open' | 'addressed' | 'resolved' | 'stale'
  created_at: string
  resolved_in: string | null
  messages?: MessageRow[]
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export async function listPublished() {
  const db = await getDB()
  return (
    await db
      .prepare(
        `SELECT p.slug, r.title, r.summary, r.date, r.created_at
         FROM posts p JOIN revisions r ON r.id = p.published_revision_id
         WHERE p.status = 'published'
         ORDER BY COALESCE(NULLIF(r.date, ''), substr(r.created_at, 1, 10)) DESC`,
      )
      .all<{ slug: string; title: string; summary: string; date: string; created_at: string }>()
  ).results
}

export async function latestPublished() {
  const rows = await listPublished()
  return rows[0] ?? null
}

export async function getPublished(slug: string) {
  const db = await getDB()
  return await db
    .prepare(
      `SELECT p.slug, p.published_revision_id, r.id, r.title, r.summary, r.date, r.rendered_html, r.content, r.created_at
       FROM posts p JOIN revisions r ON r.id = p.published_revision_id
       WHERE p.slug = ? AND p.status = 'published'`,
    )
    .bind(slug)
    .first<{
      slug: string
      id: string
      title: string
      summary: string
      date: string
      rendered_html: string | null
      content: string
      created_at: string
    }>()
}

export async function listAll() {
  const db = await getDB()
  return (
    await db
      .prepare(
        `SELECT p.slug, p.status, p.updated_at, p.created_at, r.title, r.summary, r.author,
                (SELECT COUNT(*) FROM threads t WHERE t.post_id = p.id AND t.status IN ('open','addressed')) AS open_threads
         FROM posts p LEFT JOIN revisions r ON r.id = p.current_revision_id
         WHERE p.status IN ('proposed', 'draft', 'published')
         ORDER BY p.updated_at DESC`,
      )
      .all<{
        slug: string
        status: string
        updated_at: string
        created_at: string
        title: string | null
        summary: string
        author: string
        open_threads: number
      }>()
  ).results
}

export async function getPost(slug: string) {
  const db = await getDB()
  return await db.prepare(`SELECT * FROM posts WHERE slug = ?`).bind(slug).first<PostRow>()
}

export async function getRevision(id: string) {
  const db = await getDB()
  return await db.prepare(`SELECT * FROM revisions WHERE id = ?`).bind(id).first<RevisionRow>()
}

export async function listRevisions(postId: string) {
  const db = await getDB()
  return (
    await db
      .prepare(
        `SELECT id, parent_id, title, summary, date, author, message, created_at
         FROM revisions WHERE post_id = ? ORDER BY created_at DESC, rowid DESC`,
      )
      .bind(postId)
      .all<Omit<RevisionRow, 'rendered_html' | 'post_id' | 'content'>>()
  ).results
}

export async function listThreads(postId: string) {
  const db = await getDB()
  const threads = (
    await db.prepare(`SELECT * FROM threads WHERE post_id = ? ORDER BY created_at ASC`).bind(postId).all<ThreadRow>()
  ).results
  if (threads.length === 0) return []
  const messages = (
    await db
      .prepare(
        `SELECT m.* FROM messages m JOIN threads t ON t.id = m.thread_id
         WHERE t.post_id = ? ORDER BY m.created_at ASC, m.rowid ASC`,
      )
      .bind(postId)
      .all<MessageRow>()
  ).results
  for (const t of threads) t.messages = messages.filter((m) => m.thread_id === t.id)
  return threads
}

export async function createPost(input: {
  slug?: string
  title?: string
  summary?: string
  content?: string
  author: string
  date?: string
  message?: string
  status?: 'draft' | 'proposed'
}) {
  const db = await getDB()
  const ts = now()
  const title = (input.title || 'Untitled').trim()
  const status = input.status || 'draft'
  let slug = slugify(input.slug || title) || `post-${uid().slice(0, 6)}`
  if (await getPost(slug)) slug = `${slug}-${uid().slice(0, 4)}`
  const postId = uid()
  const revId = uid()
  await db
    .prepare(`INSERT INTO posts (id, slug, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
    .bind(postId, slug, status, ts, ts)
    .run()
  await db
    .prepare(
      `INSERT INTO revisions (id, post_id, title, summary, date, content, author, message, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      revId,
      postId,
      title,
      input.summary || '',
      input.date || ts.slice(0, 10),
      input.content || '',
      input.author,
      input.message || (status === 'proposed' ? 'AI draft proposal' : 'initial'),
      ts,
    )
    .run()
  await db.prepare(`UPDATE posts SET current_revision_id = ? WHERE id = ?`).bind(revId, postId).run()
  return { post: (await getPost(slug))!, revision_id: revId }
}

export async function setPostStatus(slug: string, status: 'draft' | 'proposed' | 'declined') {
  const db = await getDB()
  await db.prepare(`UPDATE posts SET status = ?, updated_at = ? WHERE slug = ?`).bind(status, now(), slug).run()
}

export async function createRevision(
  postId: string,
  input: { parent_id?: string | null; title: string; summary: string; date: string; content: string; author: string; message?: string },
) {
  const db = await getDB()
  const ts = now()
  const revId = uid()
  await db
    .prepare(
      `INSERT INTO revisions (id, post_id, parent_id, title, summary, date, content, author, message, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(revId, postId, input.parent_id ?? null, input.title, input.summary, input.date, input.content, input.author, input.message || '', ts)
    .run()
  await db.prepare(`UPDATE posts SET current_revision_id = ?, updated_at = ? WHERE id = ?`).bind(revId, ts, postId).run()
  return revId
}

export async function publishRevision(postId: string, revisionId: string, renderedHtml: string, title: string, summary: string, date: string) {
  const db = await getDB()
  const ts = now()
  await db.prepare(`UPDATE revisions SET rendered_html = ?, title = ?, summary = ?, date = ? WHERE id = ?`).bind(renderedHtml, title, summary, date, revisionId).run()
  await db.prepare(`UPDATE posts SET status = 'published', published_revision_id = ?, updated_at = ? WHERE id = ?`).bind(revisionId, ts, postId).run()
}

export async function createThread(postId: string, input: { revision_id: string; quote: string; prefix?: string; suffix?: string; body: string; author: string }) {
  const db = await getDB()
  const ts = now()
  const threadId = uid()
  await db
    .prepare(`INSERT INTO threads (id, post_id, revision_id, quote, prefix, suffix, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'open', ?)`)
    .bind(threadId, postId, input.revision_id, input.quote, input.prefix || '', input.suffix || '', ts)
    .run()
  await db
    .prepare(`INSERT INTO messages (id, thread_id, author, body, revision_id, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(uid(), threadId, input.author, input.body, input.revision_id, ts)
    .run()
  return threadId
}

export async function addMessage(threadId: string, author: string, body: string, revisionId?: string | null) {
  const db = await getDB()
  await db
    .prepare(`INSERT INTO messages (id, thread_id, author, body, revision_id, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(uid(), threadId, author, body, revisionId ?? null, now())
    .run()
}

export async function setThreadStatus(threadId: string, status: string, revisionId?: string | null) {
  const db = await getDB()
  await db.prepare(`UPDATE threads SET status = ?, resolved_in = ? WHERE id = ?`).bind(status, revisionId ?? null, threadId).run()
}

export async function getThread(threadId: string) {
  const db = await getDB()
  return await db.prepare(`SELECT * FROM threads WHERE id = ?`).bind(threadId).first<ThreadRow>()
}

export async function touchAddressedThreads(postId: string, ids: string[], revisionId: string) {
  const db = await getDB()
  for (const id of ids) {
    const t = await getThread(id)
    if (t && t.post_id === postId && t.status !== 'resolved') {
      await db.prepare(`UPDATE threads SET status = 'addressed', resolved_in = ? WHERE id = ?`).bind(revisionId, id).run()
    }
  }
}
