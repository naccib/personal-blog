// Re-renders the stored rendered_html of a published post from its current content,
// using the same MDX pipeline as the studio. Needs CLOUDFLARE_API_TOKEN + INFISICAL_TOKEN
// (or a local CLOUDFLARE_API_TOKEN) and wrangler available.
//   node scripts/rerender-post.mjs <slug> [--local]
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { renderMdxToHtml } from './render-mdx.mjs'

const args = process.argv.slice(2)
const slug = args.find((a) => !a.startsWith('--'))
const local = args.includes('--local')
if (!slug) {
  console.error('usage: node scripts/rerender-post.mjs <slug> [--local]')
  process.exit(1)
}

const mode = local ? ['--local'] : ['--remote']
const out = execFileSync(
  'npx',
  [
    'wrangler',
    'd1',
    'execute',
    'DB',
    ...mode,
    '--json',
    '--command',
    `SELECT r.id AS id, r.content AS content, r.title AS title, r.summary AS summary, r.date AS date FROM posts p JOIN revisions r ON r.id = p.published_revision_id WHERE p.slug = '${slug.replace(/'/g, "''")}'`,
  ],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
)
const rows = JSON.parse(out)[0].results
const row = rows[0]
if (!row) {
  console.error('no published revision for', slug)
  process.exit(1)
}
const html = await renderMdxToHtml(row.content)
const q = (s) => `'${String(s).replace(/'/g, "''")}'`
const sql = `UPDATE revisions SET rendered_html = ${q(html)} WHERE id = ${q(row.id)};`
fs.writeFileSync('/tmp/rerender.sql', sql)
execFileSync('npx', ['wrangler', 'd1', 'execute', 'DB', ...mode, '--file=/tmp/rerender.sql'], { stdio: 'inherit' })
console.log(`re-rendered ${slug} (${html.length} bytes)`)
