'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import Editor, { loader as monacoLoader, type OnMount } from '@monaco-editor/react'
import { useRouter } from 'next/navigation'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { rehypeImages } from '@/lib/rehype-images.mjs'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { mdxComponents } from '@/components/mdx-content'

monacoLoader.config({ paths: { vs: '/monaco/vs' } })

type MonacoEditor = Parameters<OnMount>[0]
type Monaco = Parameters<OnMount>[1]

type Rev = {
  id: string
  parent_id: string | null
  title: string
  summary: string
  date: string
  content?: string
  author: string
  message: string
  created_at: string
}
type Msg = { id: string; thread_id: string; author: string; body: string; revision_id: string | null; created_at: string }
type Thread = {
  id: string
  revision_id: string
  quote: string
  prefix: string
  suffix: string
  status: 'open' | 'addressed' | 'resolved' | 'stale'
  created_at: string
  resolved_in: string | null
  messages?: Msg[]
}
type Data = {
  post: { slug: string; status: string; current_revision_id: string | null; published_revision_id: string | null }
  revision: Rev | null
  published: Rev | null
  revisions: Rev[]
  threads: Thread[]
}
type Pending = { quote: string; prefix: string; suffix: string }

function tokenDiff(a: string, b: string) {
  const A = a.split(/\s+/).filter(Boolean)
  const B = b.split(/\s+/).filter(Boolean)
  const n = A.length
  const m = B.length
  if (n * m > 20_000_000) return [{ t: 'del', s: A.join(' ') }, { t: 'ins', s: B.join(' ') }]
  const w = m + 1
  const dp = new Uint16Array((n + 1) * w)
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i * w + j] = A[i] === B[j] ? dp[(i + 1) * w + j + 1] + 1 : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1])
    }
  }
  const ops: { t: 'same' | 'ins' | 'del'; s: string }[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (A[i] === B[j]) {
      ops.push({ t: 'same', s: A[i] })
      i++
      j++
    } else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) ops.push({ t: 'del', s: A[i++] })
    else ops.push({ t: 'ins', s: B[j++] })
  }
  while (i < n) ops.push({ t: 'del', s: A[i++] })
  while (j < m) ops.push({ t: 'ins', s: B[j++] })
  return ops
}

async function compileToHtml(src: string) {
  const [{ evaluate }, runtime] = await Promise.all([import('@mdx-js/mdx'), import('react/jsx-runtime')])
  const mod = await evaluate(src, { ...runtime, remarkPlugins: [remarkGfm], rehypePlugins: [rehypeHighlight, rehypeImages] })
  const host = document.createElement('div')
  const root = createRoot(host)
  flushSync(() => root.render(React.createElement(mod.default, { components: mdxComponents })))
  const html = host.innerHTML
  root.unmount()
  return html
}

// Adds data-line="<source line>" to every rendered element so the preview can be
// synced with the editor cursor and clicks can jump back to source.
function rehypeSourceLines() {
  return (tree: { children?: unknown[] } & Record<string, unknown>) => {
    const walk = (node: Record<string, unknown>) => {
      const pos = node.position as { start?: { line?: number } } | undefined
      if (node.type === 'element' && pos?.start?.line) {
        const props = (node.properties as Record<string, unknown>) || {}
        props['data-line'] = String(pos.start.line)
        node.properties = props
      }
      const children = node.children as Record<string, unknown>[] | undefined
      if (children) for (const c of children) walk(c)
    }
    walk(tree)
  }
}

const PAPER_THEME = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: '', foreground: '221f1b' },
    { token: 'keyword', foreground: 'a8502a', fontStyle: 'bold' },
    { token: 'strong', foreground: '221f1b', fontStyle: 'bold' },
    { token: 'emphasis', foreground: '221f1b', fontStyle: 'italic' },
    { token: 'string', foreground: '3f5f45' },
    { token: 'type', foreground: '3f5f45' },
    { token: 'variable', foreground: 'a8502a' },
    { token: 'comment', foreground: '8a7f70', fontStyle: 'italic' },
    { token: 'delimiter', foreground: '8a7f70' },
    { token: 'tag', foreground: 'a8502a' },
    { token: 'attribute.name', foreground: '6d6459' },
    { token: 'attribute.value', foreground: '3f5f45' },
    { token: 'type.identifier', foreground: 'a8502a' },
    { token: 'string.link', foreground: '3f5f45', fontStyle: 'underline' },
    { token: 'variable.source', foreground: '3f5f45' },
    { token: 'meta.content', foreground: '8a7f70' },
    { token: 'delimiter.bracket', foreground: '8a7f70' },
    { token: 'operator', foreground: '8a7f70' },
  ],
  colors: {
    'editor.background': '#fbf9f3',
    'editor.foreground': '#221f1b',
    'editor.lineHighlightBackground': '#f6f1e6',
    'editor.lineHighlightBorder': '#00000000',
    'editor.selectionBackground': '#eed4c3',
    'editor.inactiveSelectionBackground': '#f3e4d8',
    'editor.selectionHighlightBackground': '#00000000',
    'editorLineNumber.foreground': '#c0b5a2',
    'editorLineNumber.activeForeground': '#6d6459',
    'editorCursor.foreground': '#a8502a',
    'editorGutter.background': '#fbf9f3',
    'editorWidget.background': '#fffdf8',
    'editorWidget.border': '#ddd5c6',
    'editorSuggestWidget.background': '#fffdf8',
    'editorSuggestWidget.selectedBackground': '#f4efe3',
    'editorHoverWidget.background': '#fffdf8',
    'editorHoverWidget.border': '#ddd5c6',
    'scrollbarSlider.background': '#ddd5c699',
    'scrollbarSlider.hoverBackground': '#cfc3ad',
    'scrollbarSlider.activeBackground': '#bfb29a',
    'editorOverviewRuler.border': '#00000000',
    'editorIndentGuide.background1': '#00000000',
    'editorWhitespace.foreground': '#00000000',
  },
}

// MDX components defined in components/mdx-content.tsx, offered as completions in Markdown.
const MDX_COMPONENTS = [
  {
    name: 'Cover',
    detail: 'figure + image + optional caption',
    snippet: 'src="$1" alt="$2" caption="$3" />',
    props: ['src', 'alt', 'caption'],
  },
  {
    name: 'Code',
    detail: 'code block with filename',
    snippet: 'code={$1} filename="$2" language="$3" />',
    props: ['code', 'filename', 'language'],
  },
  {
    name: 'CodeWithImage',
    detail: 'image beside a code block',
    snippet: 'image="$1" code={$2} filename="$3" display="$4" />',
    props: ['image', 'code', 'filename', 'display'],
  },
  {
    name: 'Er7Anatomy',
    detail: 'annotated ER7 segment (scroll-reveal)',
    snippet: ' />',
    props: [],
  },
  {
    name: 'Hl7Flow',
    detail: 'scroll-driven HL7 v2 flow (six beats)',
    snippet: ' />',
    props: [],
  },
  {
    name: 'Vignette',
    detail: 'live mock Epic: Results Review screen + OBX editor',
    snippet: ' />',
    props: [],
  },
  {
    name: 'FlowScene',
    detail: 'full-screen flow scene (kind, step, title; prose as children)',
    snippet: 'kind="$1" step="$2" title="$3">\n\n$0\n\n</FlowScene>',
    props: ['kind', 'step', 'title'],
  },
  {
    name: 'DocPile',
    detail: 'thirteen documents falling onto one line of code',
    snippet: ' />',
    props: [],
  },
  {
    name: 'Staircase',
    detail: 'Royce staircase with the loop back (SVG)',
    snippet: ' />',
    props: [],
  },
  {
    name: 'BuildGate',
    detail: 'terminal: the commit the traceability check blocks',
    snippet: ' />',
    props: [],
  },
]

let completionsRegistered = false

function registerMdxCompletions(monaco: Monaco) {
  if (completionsRegistered) return
  completionsRegistered = true
  monaco.languages.registerCompletionItemProvider(['markdown', 'mdx'], {
    triggerCharacters: ['<', ' '],
    provideCompletionItems(model, position) {
      const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1)
      const word = model.getWordUntilPosition(position)
      const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, position.column)

      // inside a component tag's attributes: suggest the remaining props
      const open = /<([A-Z][\w]*)(\s[^<>]*)?$/.exec(before)
      if (open) {
        const comp = MDX_COMPONENTS.find((c) => c.name === open[1])
        if (!comp) return { suggestions: [] }
        const used = open[2] || ''
        return {
          suggestions: comp.props
            .filter((prop) => !new RegExp(`\\b${prop}\\s*=`).test(used))
            .map((prop) => ({
              label: prop,
              kind: monaco.languages.CompletionItemKind.Property,
              detail: comp.name,
              insertText: `${prop}="$0"`,
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              range,
            })),
        }
      }

      // after `<`: the component names
      if (/<[A-Za-z]*$/.test(before)) {
        return {
          suggestions: MDX_COMPONENTS.map((c) => ({
            label: c.name,
            kind: monaco.languages.CompletionItemKind.Class,
            detail: c.detail,
            insertText: `${c.name} ${c.snippet}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          })),
        }
      }
      return { suggestions: [] }
    },
  })
}

const EDITOR_OPTIONS: NonNullable<React.ComponentProps<typeof Editor>['options']> = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  fontSize: 14.5,
  lineHeight: 24,
  wordWrap: 'on',
  wrappingIndent: 'same',
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  smoothScrolling: false,
  renderLineHighlight: 'all',
  cursorBlinking: 'blink',
  cursorSmoothCaretAnimation: 'off',
  quickSuggestions: { other: true, comments: false, strings: false },
  wordBasedSuggestions: 'off',
  suggestOnTriggerCharacters: true,
  padding: { top: 16, bottom: 32 },
  glyphMargin: true,
  lineNumbersMinChars: 3,
  lineDecorationsWidth: 12,
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  occurrencesHighlight: 'off',
  selectionHighlight: false,
  stickyScroll: { enabled: false },
  automaticLayout: true,
  placeholder: 'Write the post in MDX…',
  links: false,
  tabSize: 2,
  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8, useShadows: false },
}

export function Studio({ slug, initial }: { slug: string; initial: Data }) {
  const router = useRouter()
  const [data, setData] = useState(initial)
  const [revId, setRevId] = useState(initial.revision?.id || '')
  const [title, setTitle] = useState(initial.revision?.title || '')
  const [summary, setSummary] = useState(initial.revision?.summary || '')
  const [date, setDate] = useState(initial.revision?.date || '')
  const [content, setContent] = useState(initial.revision?.content || '')
  const [message, setMessage] = useState('')
  const [dirty, setDirty] = useState(false)
  const [previewOn, setPreviewOn] = useState(false)
  const [Comp, setComp] = useState<ComponentType<{ components?: typeof mdxComponents }> | null>(null)
  const [compileError, setCompileError] = useState('')
  const [tab, setTab] = useState<'comments' | 'history'>('comments')
  const [pending, setPending] = useState<Pending | null>(null)
  const [commentBody, setCommentBody] = useState('')
  const [bubble, setBubble] = useState<{ top: number; left: number } | null>(null)
  const [cursor, setCursor] = useState({ line: 1, col: 1 })
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const [diffRev, setDiffRev] = useState<string | null>(null)
  const [reply, setReply] = useState<Record<string, string>>({})
  const [revContent, setRevContent] = useState<Record<string, string>>({})
  const [diffLoading, setDiffLoading] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<MonacoEditor | null>(null)
  const monacoRef = useRef<Monaco | null>(null)
  const decoRef = useRef<{ clear(): void; set(d: unknown[]): void } | null>(null)
  const saveRef = useRef<() => void>(() => {})
  const commentRef = useRef<() => void>(() => {})
  const threadsRef = useRef<Thread[]>(initial.threads)
  threadsRef.current = data.threads
  const previewOnRef = useRef(previewOn)
  previewOnRef.current = previewOn
  const previewSyncRef = useRef<(line: number) => void>(() => {})

  const words = useMemo(() => (content.trim() ? content.trim().split(/\s+/).length : 0), [content])

  // fetch wrapper: never hangs (20s timeout), never returns an Access login page as success
  async function api<T = unknown>(path: string, init?: RequestInit): Promise<T> {
    let r: Response
    try {
      r = await fetch(path, { ...init, signal: AbortSignal.timeout(20000) })
    } catch {
      throw new Error('Connection problem — try again')
    }
    const ct = r.headers.get('content-type') || ''
    if (!r.ok || !ct.includes('json')) throw new Error('Request failed — reload the page and sign in again')
    return (await r.json()) as T
  }

  const refresh = useCallback(async () => {
    try {
      const r = await fetch(`/api/posts/${slug}`, { cache: 'no-store', signal: AbortSignal.timeout(20000) })
      const ct = r.headers.get('content-type') || ''
      if (!r.ok || !ct.includes('json')) throw new Error('auth')
      const d: Data = await r.json()
      setData(d)
      return d
    } catch {
      setNotice('Could not reload the post — check the connection')
      return null
    }
  }, [slug])

  // ---------- preview compile (only when preview is on) ----------
  useEffect(() => {
    if (!previewOn) return
    let cancelled = false
    const t = setTimeout(async () => {
      try {
        const [{ evaluate }, runtime] = await Promise.all([import('@mdx-js/mdx'), import('react/jsx-runtime')])
        const mod = await evaluate(content, {
          ...runtime,
          remarkPlugins: [remarkGfm],
          rehypePlugins: [rehypeHighlight, rehypeImages, rehypeSourceLines],
        })
        if (cancelled) return
        setComp(() => mod.default)
        setCompileError('')
      } catch (e) {
        if (!cancelled) setCompileError(e instanceof Error ? e.message : String(e))
      }
    }, 450)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [content, previewOn])

  // ---------- comment decorations ----------
  const applyDecorations = useCallback(() => {
    const editor = editorRef.current
    const monaco = monacoRef.current
    if (!editor || !monaco) return
    const model = editor.getModel()
    if (!model) return
    if (!decoRef.current) decoRef.current = editor.createDecorationsCollection([]) as never
    const text = model.getValue()
    const decos: unknown[] = []
    for (const t of threadsRef.current) {
      if (t.status === 'resolved') continue
      const idx = text.indexOf(t.quote)
      if (idx < 0) continue
      const start = model.getPositionAt(idx)
      const end = model.getPositionAt(idx + t.quote.length)
      const hover = (t.messages || []).map((m) => `**${m.author}** — ${m.body}`).join('\n\n')
      decos.push({
        range: new monaco.Range(start.lineNumber, start.column, end.lineNumber, end.column),
        options: {
          inlineClassName: 'cm-range',
          glyphMarginClassName: 'cm-glyph',
          hoverMessage: { value: hover || t.quote },
          stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
          zIndex: 0,
        },
      })
    }
    decoRef.current.set(decos)
  }, [])

  useEffect(() => {
    applyDecorations()
  }, [data.threads, applyDecorations])

  useEffect(() => {
    const t = setTimeout(applyDecorations, 500)
    return () => clearTimeout(t)
  }, [content, applyDecorations])

  // source line -> preview scroll (only when the target block is out of view)
  const scrollPreviewToLine = useCallback((line: number) => {
    if (!previewOnRef.current) return
    const pane = previewRef.current
    if (!pane) return
    const els = Array.from(pane.querySelectorAll<HTMLElement>('[data-line]'))
    if (!els.length) return
    let target: HTMLElement | null = els[0]
    let best = -1
    for (const el of els) {
      const l = Number(el.dataset.line)
      if (Number.isFinite(l) && l <= line && l >= best) {
        best = l
        target = el
      }
    }
    const pr = pane.getBoundingClientRect()
    const tr = target.getBoundingClientRect()
    const top = tr.top - pr.top
    if (top < 8 || top + Math.min(tr.height, pane.clientHeight) > pane.clientHeight - 8) {
      pane.scrollTo({ top: Math.max(0, pane.scrollTop + top - 24) })
    }
  }, [])
  previewSyncRef.current = scrollPreviewToLine

  useEffect(() => {
    scrollPreviewToLine(cursor.line)
  }, [cursor.line, previewOn, Comp, scrollPreviewToLine])

  // ---------- editor mount ----------
  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor
    monacoRef.current = monaco

    registerMdxCompletions(monaco)
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => saveRef.current())
    editor.addAction({
      id: 'studio-add-comment',
      label: 'Add comment on selection',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyM],
      contextMenuGroupId: '1_modification',
      run: () => commentRef.current(),
    })

    editor.onDidChangeCursorSelection((e) => {
      if (e.selection.isEmpty()) {
        setBubble(null)
        return
      }
      const pos = editor.getScrolledVisiblePosition(e.selection.getEndPosition())
      if (!pos) return
      const width = editor.getLayoutInfo().width
      setBubble({ top: pos.top + 26, left: Math.max(0, Math.min(pos.left, width - 120)) })
    })
    editor.onDidChangeCursorPosition((e) => setCursor({ line: e.position.lineNumber, col: e.position.column }))
    editor.onMouseDown((e) => {
      if (e.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) {
        setTab('comments')
        return
      }
      const line = e.target.position?.lineNumber
      if (line) previewSyncRef.current(line)
    })
    applyDecorations()
  }

  function selectionAnchor(): Pending | null {
    const editor = editorRef.current
    const model = editor?.getModel()
    const sel = editor?.getSelection()
    if (!editor || !model || !sel || sel.isEmpty()) return null
    const value = model.getValue()
    const quote = model.getValueInRange(sel).trim()
    if (!quote || quote.length > 400) return null
    const start = model.getOffsetAt(sel.getStartPosition())
    const end = model.getOffsetAt(sel.getEndPosition())
    return { quote, prefix: value.slice(Math.max(0, start - 48), start), suffix: value.slice(end, end + 48) }
  }

  commentRef.current = () => {
    const a = selectionAnchor()
    if (!a) return
    setPending(a)
    setCommentBody('')
    setTab('comments')
    setBubble(null)
  }

  // ---------- actions ----------
  async function postThread() {
    if (!pending || !commentBody.trim() || !revId) return
    setBusy('thread')
    try {
      await api(`/api/posts/${slug}/threads`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ revision_id: revId, ...pending, body: commentBody.trim() }),
      })
      setPending(null)
      setCommentBody('')
      await refresh()
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not add comment')
    } finally {
      setBusy('')
    }
  }

  async function saveRevision(): Promise<string | null> {
    setBusy('save')
    try {
      const out = await api<{ id: string }>(`/api/posts/${slug}/revisions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ parent_id: revId, title, summary, date, content, message }),
      })
      setRevId(out.id)
      setMessage('')
      setDirty(false)
      setNotice('Saved')
      setBusy('')
      void refresh()
      return out.id
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not save revision')
      return null
    } finally {
      setBusy('')
    }
  }
  saveRef.current = () => {
    if (busy === '') void saveRevision()
  }

  async function validateImages(src: string): Promise<string[]> {
    const urls = new Set<string>()
    for (const m of src.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) urls.add(m[1])
    for (const m of src.matchAll(/(?:src|image)\s*=\s*["']([^"']+)["']/g)) urls.add(m[1])
    const problems: string[] = []
    for (const raw of urls) {
      if (raw.startsWith('data:')) continue
      let abs: string
      try {
        abs = new URL(raw, location.origin).toString()
      } catch {
        continue
      }
      const sameSite = abs.startsWith(location.origin) || abs.startsWith('https://galmeida.uk')
      const dims = await new Promise<{ w: number; h: number } | null>((res) => {
        const img = new Image()
        img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight })
        img.onerror = () => res(null)
        img.src = abs
      })
      if (!dims) {
        if (sameSite) problems.push(`${raw} — could not load`)
        continue
      }
      if (!sameSite) continue
      const longEdge = Math.max(dims.w, dims.h)
      if (longEdge < 900) problems.push(`${raw} — ${dims.w}×${dims.h}, long edge below the 900 px minimum`)
      try {
        const head = await fetch(abs, { method: 'HEAD', signal: AbortSignal.timeout(8000) })
        const len = Number(head.headers.get('content-length') || 0)
        if (len > 400 * 1024) problems.push(`${raw} — ${Math.round(len / 1024)} KB, above the 400 KB limit`)
      } catch {
        /* size unknown: dimensions were checked, good enough */
      }
    }
    return problems
  }

  async function publish() {
    setBusy('publish')
    try {
      const imgProblems = await validateImages(content)
      if (imgProblems.length) {
        setNotice('Image standard: ' + imgProblems.join(' · '))
        return
      }
      let id: string | null = revId
      if (dirty) id = await saveRevision()
      if (!id) return
      let html = ''
      try {
        html = await compileToHtml(content)
      } catch (e) {
        setNotice('MDX does not compile: ' + (e instanceof Error ? e.message : String(e)))
        return
      }
      await api(`/api/posts/${slug}/publish`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ revision_id: id, rendered_html: html, title, summary, date }),
      })
      setNotice('Published — live at /blog/' + slug)
      void refresh()
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Publish failed')
    } finally {
      setBusy('')
    }
  }

  async function setStatus(id: string, status: string) {
    await fetch(`/api/threads/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status, revision_id: revId }),
    })
    await refresh()
  }

  async function sendReply(id: string) {
    const body = (reply[id] || '').trim()
    if (!body) return
    await fetch(`/api/threads/${id}/messages`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ body, revision_id: revId }),
    })
    setReply((r) => ({ ...r, [id]: '' }))
    await refresh()
  }

  function reveal(quote: string) {
    const editor = editorRef.current
    const model = editor?.getModel()
    if (!editor || !model) return
    const idx = model.getValue().indexOf(quote)
    if (idx < 0) return
    const a = model.getPositionAt(idx)
    const b = model.getPositionAt(idx + quote.length)
    const monaco = monacoRef.current
    if (monaco) editor.setSelection(new monaco.Selection(a.lineNumber, a.column, b.lineNumber, b.column))
    editor.revealLineInCenter(a.lineNumber)
    editor.focus()
  }

  async function decide(decision: 'accept' | 'decline') {
    setBusy(decision)
    try {
      await api(`/api/posts/${slug}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decision }),
      })
      if (decision === 'decline') {
        router.push('/studio')
        return
      }
      setData((d) => ({ ...d, post: { ...d.post, status: 'draft' } }))
      setNotice('Accepted — now a draft')
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Decision failed')
    } finally {
      setBusy('')
    }
  }

  async function loadRevContent(id: string): Promise<string> {
    if (revContent[id] !== undefined) return revContent[id]
    const d = await api<{ content: string }>(`/api/revisions/${id}`)
    setRevContent((c) => ({ ...c, [id]: d.content }))
    return d.content
  }

  async function restore(r: Rev) {
    try {
      const text = await loadRevContent(r.id)
      setTitle(r.title)
      setSummary(r.summary)
      setDate(r.date)
      setContent(text)
      setDirty(true)
      setNotice('Loaded an older revision — save a new revision to keep it')
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not load revision')
    }
  }

  async function toggleDiff(id: string) {
    if (diffRev === id) {
      setDiffRev(null)
      return
    }
    setDiffRev(id)
    if (revContent[id] === undefined) {
      setDiffLoading(true)
      try {
        await loadRevContent(id)
      } catch (e) {
        setNotice(e instanceof Error ? e.message : 'Could not load revision')
        setDiffRev(null)
      } finally {
        setDiffLoading(false)
      }
    }
  }

  function lineFromPreviewTarget(el: HTMLElement | null, pane: HTMLElement): number | null {
    let cur: HTMLElement | null = el
    while (cur && cur !== pane) {
      const l = cur.dataset?.line
      if (l) return Number(l)
      cur = cur.parentElement
    }
    const all = Array.from(pane.querySelectorAll<HTMLElement>('[data-line]'))
    if (!all.length) return null
    let best: number | null = null
    for (const n of all) {
      if (el && n.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) best = Number(n.dataset.line)
    }
    return best ?? Number(all[0].dataset.line)
  }

  function onPreviewClick(e: React.MouseEvent) {
    const root = previewRef.current
    const editor = editorRef.current
    if (!root || !editor) return
    if (!window.getSelection()?.isCollapsed) return
    const line = lineFromPreviewTarget(e.target as HTMLElement, root)
    if (line == null || !Number.isFinite(line)) return
    editor.revealLineInCenter(line)
    editor.setPosition({ lineNumber: line, column: 1 })
  }

  function onPreviewMouseUp() {
    const s = window.getSelection()
    const root = previewRef.current
    if (!s || s.isCollapsed || !root) return
    const range = s.getRangeAt(0)
    if (!root.contains(range.commonAncestorContainer)) return
    const quote = s.toString().trim()
    if (!quote || quote.length > 400) return
    const all = root.textContent || ''
    const pre = document.createRange()
    pre.selectNodeContents(root)
    pre.setEnd(range.startContainer, range.startOffset)
    const start = pre.toString().length
    const end = start + s.toString().length
    setPending({
      quote,
      prefix: all.slice(Math.max(0, start - 48), start),
      suffix: all.slice(end, end + 48),
    })
    setCommentBody('')
    setTab('comments')
    window.getSelection()?.removeAllRanges()
  }

  const diffOps = useMemo(() => {
    if (!diffRev) return null
    const oldText = revContent[diffRev]
    if (oldText === undefined) return null
    return tokenDiff(oldText, content)
  }, [diffRev, revContent, content])

  const publishedId = data.post.published_revision_id
  const openThreads = data.threads.filter((t) => t.status !== 'resolved').length

  return (
    <div className="st-app st">
      {data.post.status === 'proposed' ? (
        <div className="st-banner">
          <span>
            <b>AI draft.</b> Written by an agent, not yet in your drafts. Accept to turn it into a normal draft you can
            edit and publish; decline to remove it from the queue.
          </span>
          <span className="st-proposal-actions">
            <button className="primary" onClick={() => decide('accept')} disabled={busy !== ''}>
              {busy === 'accept' ? 'Accepting…' : 'Accept'}
            </button>
            <button onClick={() => decide('decline')} disabled={busy !== ''}>
              {busy === 'decline' ? 'Declining…' : 'Decline'}
            </button>
          </span>
        </div>
      ) : null}
      <div className="st-top">
        <div className="st-where">
          <a href="/studio" className="st-crumb">
            ← Studio
          </a>
          <span className="st-slug">
            /blog/{slug} · {publishedId ? 'published' : data.post.status === 'proposed' ? 'AI draft' : 'draft'}
          </span>
        </div>
        <div className="st-actions">
          {notice ? <span className="st-state">{notice}</span> : null}
          <span className={`st-state ${dirty ? 'dirty' : ''}`}>{dirty ? '● Unsaved changes' : 'Saved'}</span>
          <button className={previewOn ? 'active' : ''} onClick={() => setPreviewOn((v) => !v)} aria-pressed={previewOn}>
            Preview
          </button>
          <button onClick={() => saveRevision()} disabled={busy !== ''}>
            {busy === 'save' ? 'Saving…' : 'Save'}
            <span className="st-kbd">⌘S</span>
          </button>
          <button className="primary" onClick={publish} disabled={busy !== ''}>
            {busy === 'publish' ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </div>

      <div className="st-doc">
        <input
          className="st-title-input"
          value={title}
          placeholder="Title"
          onChange={(e) => {
            setTitle(e.target.value)
            setDirty(true)
          }}
        />
        <div className="st-doc-row">
          <input
            className="st-summary-input"
            value={summary}
            placeholder="One-line summary…"
            onChange={(e) => {
              setSummary(e.target.value)
              setDirty(true)
            }}
          />
          <input
            className="st-date-input"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setDirty(true)
            }}
          />
        </div>
      </div>

      <div className="st-main">
        <div className="st-editor-pane">
          <div className="st-editor-wrap">
            <Editor
              value={content}
              language="mdx"
              theme="paper"
              beforeMount={(monaco) => monaco.editor.defineTheme('paper', PAPER_THEME as never)}
              onMount={handleMount}
              onChange={(v) => {
                setContent(v ?? '')
                setDirty(true)
              }}
              options={EDITOR_OPTIONS}
              loading={<div className="st-editor-loading">Loading editor…</div>}
            />
            {bubble && !pending ? (
              <div className="st-comment-bubble" style={{ top: bubble.top, left: bubble.left }}>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => commentRef.current()}>
                  Comment
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {previewOn ? (
          <div className="st-preview-pane prose" ref={previewRef} onMouseUp={onPreviewMouseUp} onClick={onPreviewClick}>
            {compileError ? (
              <div className="st-error">{compileError}</div>
            ) : Comp ? (
              <Comp components={mdxComponents} />
            ) : (
              <p className="st-rev-meta">Compiling…</p>
            )}
          </div>
        ) : null}

        <aside className="st-side">
          <div className="st-tabs">
            <button className={tab === 'comments' ? 'on' : ''} onClick={() => setTab('comments')}>
              Comments{openThreads ? ` (${openThreads})` : ''}
            </button>
            <button className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>
              History ({data.revisions.length})
            </button>
          </div>

          <div className="st-side-body">
            {tab === 'comments' ? (
              <>
                {pending ? (
                  <div className="st-composer">
                    <div className="st-quote">“{pending.quote}”</div>
                    <textarea
                      autoFocus
                      rows={3}
                      value={commentBody}
                      placeholder="Comment for the agent… (Enter to send, Shift+Enter for a new line)"
                      onChange={(e) => setCommentBody(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          postThread()
                        }
                        if (e.key === 'Escape') setPending(null)
                      }}
                    />
                    <div className="st-row">
                      <button onClick={() => setPending(null)}>Cancel</button>
                      <button className="primary" onClick={postThread} disabled={!commentBody.trim() || busy !== ''}>
                        Comment
                      </button>
                    </div>
                  </div>
                ) : null}
                {data.threads.length === 0 && !pending ? (
                  <p className="st-rev-meta">
                    No comments yet. Select text in the editor (or preview) and press Comment — or ⌘⇧M.
                  </p>
                ) : null}
                {data.threads.map((t) => {
                  const missing = !content.includes(t.quote)
                  const st = missing && t.status === 'open' ? 'stale' : t.status
                  return (
                    <div key={t.id} className={`st-thread ${t.status === 'resolved' ? 'resolved' : ''}`}>
                      <div className="st-thead">
                        <span className={`st-badge ${st}`}>{st}</span>
                        <span style={{ flex: 1 }} />
                        <button onClick={() => reveal(t.quote)} title="Show in editor">
                          Show
                        </button>
                      </div>
                      <div className="st-quote">“{t.quote}”</div>
                      {(t.messages || []).map((m) => (
                        <p key={m.id} className="st-msg">
                          <span className="who">{m.author}</span>
                          {m.body}
                        </p>
                      ))}
                      <div className="st-row">
                        <input
                          value={reply[t.id] || ''}
                          placeholder="Reply…"
                          onChange={(e) => setReply((r) => ({ ...r, [t.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') sendReply(t.id)
                          }}
                        />
                        <button onClick={() => sendReply(t.id)}>Reply</button>
                        {t.status !== 'resolved' ? (
                          <button onClick={() => setStatus(t.id, 'resolved')}>Resolve</button>
                        ) : (
                          <button onClick={() => setStatus(t.id, 'open')}>Reopen</button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </>
            ) : (
              <>
                <div className="st-note-input">
                  <label htmlFor="st-message">Revision note</label>
                  <input
                    id="st-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="what changed and why (optional)"
                  />
                </div>
                {data.revisions.map((r) => (
                  <div key={r.id} className="st-rev">
                    <div className="st-rev-head">
                      <span>{r.id === revId ? '●' : '○'}</span>
                      <span>{new Date(r.created_at).toLocaleString('en-GB')}</span>
                      <span className="st-rev-meta">{r.author}</span>
                      {r.id === publishedId ? <span className="st-badge">published</span> : null}
                    </div>
                    {r.message ? <div className="st-rev-meta">{r.message}</div> : null}
                    <div className="st-rev-actions">
                      <button onClick={() => toggleDiff(r.id)}>
                        {diffRev === r.id ? 'Hide diff' : 'Diff to editor'}
                      </button>
                      <button onClick={() => restore(r)}>Load</button>
                    </div>
                    {diffRev === r.id && diffLoading ? <div className="st-rev-meta">Loading diff…</div> : null}
                    {diffRev === r.id && diffOps ? (
                      <div className="st-diff">
                        {diffOps.map((o, i) =>
                          o.t === 'same' ? (
                            <span key={i}>{o.s} </span>
                          ) : o.t === 'del' ? (
                            <del key={i}>{o.s} </del>
                          ) : (
                            <ins key={i}>{o.s} </ins>
                          ),
                        )}
                      </div>
                    ) : null}
                  </div>
                ))}
              </>
            )}
          </div>
        </aside>
      </div>

      <div className="st-status">
        <span>{words} words</span>
        <span>
          Ln {cursor.line}, Col {cursor.col}
        </span>
        <span className="sp" />
        <span className={dirty ? 'dirty' : ''}>{dirty ? 'unsaved' : 'saved'}</span>
        <span>rev {revId.slice(0, 7)}</span>
        <span>{publishedId === revId ? 'published' : publishedId ? 'newer than published' : 'never published'}</span>
      </div>
    </div>
  )
}
