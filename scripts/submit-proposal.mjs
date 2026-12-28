#!/usr/bin/env node
// Submit an AI-draft proposal to the blog for review.
// Usage:
//   node scripts/submit-proposal.mjs --title "…" --summary "…" --file draft.mdx [--date YYYY-MM-DD] [--slug slug] [--message "…"]
// Credentials: env BLOG_AGENT_ACCESS_CLIENT_ID / BLOG_AGENT_ACCESS_CLIENT_SECRET
// (in Infisical: `infisical secrets get BLOG_AGENT_ACCESS_CLIENT_ID ...`).
// Optional: --url https://galmeida.uk (default), --local http://localhost:4010 (no Access headers needed).
import fs from 'node:fs'

const args = process.argv.slice(2)
const opt = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const title = opt('title')
const summary = opt('summary') || ''
const file = opt('file')
const date = opt('date')
const slug = opt('slug')
const message = opt('message')
const local = args.includes('--local')
const base = local ? opt('url') || 'http://localhost:4010' : opt('url') || 'https://galmeida.uk'

if (!title || !file) {
  console.error('usage: node scripts/submit-proposal.mjs --title "…" --summary "…" --file draft.mdx [--date YYYY-MM-DD] [--slug slug]')
  process.exit(1)
}
const content = fs.readFileSync(file, 'utf8')
const headers = { 'content-type': 'application/json' }
if (!local) {
  const id = process.env.BLOG_AGENT_ACCESS_CLIENT_ID
  const secret = process.env.BLOG_AGENT_ACCESS_CLIENT_SECRET
  if (!id || !secret) {
    console.error('BLOG_AGENT_ACCESS_CLIENT_ID / BLOG_AGENT_ACCESS_CLIENT_SECRET not set')
    process.exit(1)
  }
  headers['CF-Access-Client-Id'] = id
  headers['CF-Access-Client-Secret'] = secret
}

const res = await fetch(`${base}/api/proposals`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ title, summary, date, slug, message, content }),
})
const text = await res.text()
if (!res.ok) {
  console.error(`HTTP ${res.status}: ${text}`)
  process.exit(1)
}
const out = JSON.parse(text)
console.log(JSON.stringify(out))
console.log(`AI draft submitted: ${base}/studio/${out.slug} (awaiting review in the studio)`)
