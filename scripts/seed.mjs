// Seed D1 from the legacy MDX in content-src/. Prints SQL to stdout:
//   node scripts/seed.mjs | wrangler d1 execute DB --local --file=/dev/stdin
//   node scripts/seed.mjs --update   -> only refreshes rendered_html of the published post
import fs from 'node:fs'
import path from 'node:path'
import { renderMdxToHtml } from './render-mdx.mjs'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const src = fs.readFileSync(path.join(root, 'content-src/overengineering-rent.mdx'), 'utf8')

const title = 'Overengineering my way to renting in London'
const summary = 'How I used the Google Maps API to find the best area to rent in London.'
const body = src.replace(/^#\s+.+$\n?/m, '')
const html = await renderMdxToHtml(body)

const q = (s) => `'${String(s).replace(/'/g, "''")}'`
const ts = '2025-04-27T12:00:00.000Z'
const postId = 'post-rent'
const revId = 'rev-rent-1'

if (process.argv.includes('--update')) {
  console.log(
    `UPDATE revisions SET content = ${q(body)}, rendered_html = ${q(html)} WHERE id = (SELECT published_revision_id FROM posts WHERE slug = 'overengineering-rent');`,
  )
  process.exit(0)
}

console.log('DELETE FROM messages;')
console.log('DELETE FROM threads;')
console.log('DELETE FROM revisions;')
console.log('DELETE FROM posts;')
console.log(
  `INSERT INTO posts (id, slug, status, current_revision_id, published_revision_id, created_at, updated_at) VALUES (${q(postId)}, 'overengineering-rent', 'published', ${q(revId)}, ${q(revId)}, ${q(ts)}, ${q(ts)});`,
)
console.log(
  `INSERT INTO revisions (id, post_id, parent_id, title, summary, date, content, rendered_html, author, message, created_at) VALUES (${q(revId)}, ${q(postId)}, NULL, ${q(title)}, ${q(summary)}, '2025-04-27', ${q(body)}, ${q(html)}, 'guilherme', 'seed from legacy MDX', ${q(ts)});`,
)
console.error(`seeded "${title}", html ${html.length} bytes`)
