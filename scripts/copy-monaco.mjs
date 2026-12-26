// Copies the parts of Monaco we need (editor + markdown grammar) into public/monaco/vs.
// Runs automatically before `next build` (prebuild) and can be run by hand for `next dev`.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const src = path.join(root, 'node_modules/monaco-editor/min/vs')
const dst = path.join(root, 'public/monaco/vs')

fs.rmSync(dst, { recursive: true, force: true })
fs.mkdirSync(dst, { recursive: true })

fs.copyFileSync(path.join(src, 'loader.js'), path.join(dst, 'loader.js'))
for (const dir of ['editor', 'base']) {
  fs.cpSync(path.join(src, dir), path.join(dst, dir), { recursive: true })
}
for (const lang of ['markdown', 'mdx', 'javascript', 'typescript', 'yaml', 'python', 'shell']) {
  fs.mkdirSync(path.join(dst, `basic-languages/${lang}`), { recursive: true })
  fs.copyFileSync(
    path.join(src, `basic-languages/${lang}/${lang}.js`),
    path.join(dst, `basic-languages/${lang}/${lang}.js`),
  )
}
console.log('monaco copied to public/monaco/vs')
