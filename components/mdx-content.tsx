import React from 'react'
import { Er7Anatomy, Hl7Flow } from './hl7-anim'
import { Vignette } from './vignette'
import { FlowScene } from './flow'
import { DocPile, Staircase, BuildGate } from './doc-anim'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import typescript from 'highlight.js/lib/languages/typescript'
import javascript from 'highlight.js/lib/languages/javascript'
import bash from 'highlight.js/lib/languages/bash'
import sql from 'highlight.js/lib/languages/sql'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'

hljs.registerLanguage('python', python)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('css', css)
hljs.registerLanguage('xml', xml)

const EXT: Record<string, string> = {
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
  svg: 'xml',
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function pickLanguage(filename?: string, language?: string) {
  const ext = filename?.includes('.') ? filename.split('.').pop()?.toLowerCase() : undefined
  if (ext && EXT[ext]) return EXT[ext]
  if (language && hljs.getLanguage(language)) return language
  return ''
}

function highlight(code: string, filename?: string, language?: string) {
  const lang = pickLanguage(filename, language)
  if (!lang) return escapeHtml(code)
  try {
    return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
  } catch {
    return escapeHtml(code)
  }
}

export function Cover({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

export function Code({ code, filename, language }: { code: string; filename?: string; language?: string }) {
  return (
    <figure className="codewrap">
      {filename ? <figcaption>{filename}</figcaption> : null}
      <pre>
        <code className="hljs" dangerouslySetInnerHTML={{ __html: highlight(code, filename, language) }} />
      </pre>
    </figure>
  )
}

export function CodeWithImage({
  image,
  code,
  filename,
  display = 'stacked',
}: {
  image: string
  code: string
  filename?: string
  display?: 'stacked' | 'side-by-side'
}) {
  const cls = display === 'side-by-side' ? 'side' : 'stack'
  return (
    <figure className={`codewithimage ${cls}`}>
      <img src={image} alt={filename || ''} loading="lazy" decoding="async" />
      <div className="codewrap">
        {filename ? <figcaption>{filename}</figcaption> : null}
        <pre>
          <code className="hljs" dangerouslySetInnerHTML={{ __html: highlight(code, filename) }} />
        </pre>
      </div>
    </figure>
  )
}

export const mdxComponents = { Cover, Code, CodeWithImage, Er7Anatomy, Hl7Flow, Vignette, FlowScene, DocPile, Staircase, BuildGate }
