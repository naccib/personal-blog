// Seed D1 from the legacy MDX in content-src/. Prints SQL to stdout:
//   node scripts/seed.mjs | wrangler d1 execute DB --local --file=/dev/stdin
import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { evaluate } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'
import { renderToStaticMarkup } from 'react-dom/server'
import rehypeHighlight from 'rehype-highlight'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const src = fs.readFileSync(path.join(root, 'content-src/overengineering-rent.mdx'), 'utf8')

const h1 = src.match(/^#\s+(.+)$/m)
const title = 'Overengineering my way to renting in London'
const summary = 'How I used the Google Maps API to find the best area to rent in London.'
const body = src.replace(/^#\s+.+$\n?/m, '')

const e = React.createElement
const components = {
  Cover: ({ src, alt, caption }) =>
    e('figure', null, e('img', { src, alt }), caption ? e('figcaption', null, caption) : null),
  Code: ({ code, filename, language = 'typescript' }) =>
    e(
      'figure',
      { className: 'codewrap' },
      filename ? e('figcaption', null, filename) : null,
      e('pre', null, e('code', { className: `language-${language}` }, code)),
    ),
  CodeWithImage: ({ image, code, filename, display = 'stacked' }) =>
    e(
      'figure',
      { className: `codewithimage ${display === 'side-by-side' ? 'side' : 'stack'}` },
      e('img', { src: image, alt: filename || '' }),
      e(
        'div',
        { className: 'codewrap' },
        filename ? e('figcaption', null, filename) : null,
        e('pre', null, e('code', null, code)),
      ),
    ),
}

const mod = await evaluate(body, { ...runtime, rehypePlugins: [rehypeHighlight] })
const html = renderToStaticMarkup(e(mod.default, { components }))

const q = (s) => `'${String(s).replace(/'/g, "''")}'`
const ts = '2025-04-27T12:00:00.000Z'
const postId = 'post-rent'
const revId = 'rev-rent-1'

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
console.error(`seeded "${title}" (h1 was: ${h1 ? h1[1] : 'none'}), html ${html.length} bytes`)
