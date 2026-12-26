// Server-side MDX → HTML used by seed/re-render scripts.
// Keep in sync with components/mdx-content.tsx (same components, same plugins as the studio publish).
import React from 'react'
import { evaluate } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'
import { renderToStaticMarkup } from 'react-dom/server'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import typescript from 'highlight.js/lib/languages/typescript'
import javascript from 'highlight.js/lib/languages/javascript'
import bash from 'highlight.js/lib/languages/bash'
import sql from 'highlight.js/lib/languages/sql'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import { rehypeImages } from '../lib/rehype-images.mjs'

for (const [name, lang] of [
  ['python', python],
  ['typescript', typescript],
  ['javascript', javascript],
  ['bash', bash],
  ['sql', sql],
  ['css', css],
  ['xml', xml],
]) hljs.registerLanguage(name, lang)

const EXT = {
  py: 'python',
  python: 'python',
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  sql: 'sql',
  css: 'css',
  html: 'xml',
  xml: 'xml',
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function highlight(code, filename) {
  const ext = filename && filename.includes('.') ? filename.split('.').pop().toLowerCase() : ''
  const lang = EXT[ext]
  if (!lang || !hljs.getLanguage(lang)) return esc(code)
  try {
    return hljs.highlight(String(code), { language: lang, ignoreIllegals: true }).value
  } catch {
    return esc(code)
  }
}

const e = React.createElement
const components = {
  Cover: ({ src, alt, caption }) =>
    e(
      'figure',
      null,
      e('img', { src, alt, loading: 'lazy', decoding: 'async' }),
      caption ? e('figcaption', null, caption) : null,
    ),
  Code: ({ code, filename }) =>
    e(
      'figure',
      { className: 'codewrap' },
      filename ? e('figcaption', null, filename) : null,
      e('pre', null, e('code', { className: 'hljs', dangerouslySetInnerHTML: { __html: highlight(code, filename) } })),
    ),
  CodeWithImage: ({ image, code, filename, display = 'stacked' }) =>
    e(
      'figure',
      { className: `codewithimage ${display === 'side-by-side' ? 'side' : 'stack'}` },
      e('img', { src: image, alt: filename || '', loading: 'lazy', decoding: 'async' }),
      e(
        'div',
        { className: 'codewrap' },
        filename ? e('figcaption', null, filename) : null,
        e('pre', null, e('code', { className: 'hljs', dangerouslySetInnerHTML: { __html: highlight(code, filename) } })),
      ),
    ),
}

export async function renderMdxToHtml(body) {
  const mod = await evaluate(body, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeHighlight, rehypeImages],
  })
  return renderToStaticMarkup(e(mod.default, { components }))
}
