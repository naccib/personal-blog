// Image standard for content images under public/blog:
//   - long edge at least 900 px (no blurry uploads)
//   - file size at most 400 KB  (no 700 KB monsters)
//   - jpg / jpeg / png / webp only
// Runs on prebuild; exits 1 on a violation.
import fs from 'node:fs'
import path from 'node:path'
import { imageSize } from 'image-size'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const dir = path.join(root, 'public/blog')

const MAX_BYTES = 400 * 1024
const MIN_LONG_EDGE = 900
const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp'])

function walk(d) {
  if (!fs.existsSync(d)) return []
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name)
    return e.isDirectory() ? walk(p) : [p]
  })
}

const problems = []
const files = walk(dir).filter((f) => EXT.has(path.extname(f).toLowerCase()))
for (const f of files) {
  const rel = path.relative(root, f)
  const bytes = fs.statSync(f).size
  const dims = imageSize(fs.readFileSync(f))
  const longEdge = Math.max(dims.width || 0, dims.height || 0)
  if (longEdge < MIN_LONG_EDGE) problems.push(`${rel}: ${dims.width}×${dims.height} — long edge below ${MIN_LONG_EDGE}px`)
  if (bytes > MAX_BYTES) problems.push(`${rel}: ${Math.round(bytes / 1024)} KB — above ${MAX_BYTES / 1024} KB`)
}
if (problems.length) {
  console.error('Image standard violations:\n  ' + problems.join('\n  '))
  process.exit(1)
}
console.log(`image check ok (${files.length} content images)`)
