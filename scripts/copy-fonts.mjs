// Copies the self-hosted woff2 files into public/fonts so pages (and the raw-HTML
// landing route) can reference them at stable URLs and preload them.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const src = path.join(root, 'app/fonts')
const dst = path.join(root, 'public/fonts')

fs.mkdirSync(dst, { recursive: true })
for (const f of fs.readdirSync(src)) {
  if (f.endsWith('.woff2')) fs.copyFileSync(path.join(src, f), path.join(dst, f))
}
console.log('fonts copied to public/fonts')
