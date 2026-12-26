'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import rehypeHighlight from 'rehype-highlight'
import { mdxComponents } from '@/components/mdx-content'

type Rev = {
  id: string
  parent_id: string | null
  title: string
  summary: string
  date: string
  content: string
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

type Sel = { quote: string; prefix: string; suffix: string; x: number; y: number }

function tokenDiff(a: string, b: string) {
  const A = a.split(/\s+/).filter(Boolean)
  const B = b.split(/\s+/).filter(Boolean)
  const n = A.length
  const m = B.length
  if (n * m > 20_000_000) {
    return [{ t: 'del', s: A.join(' ') }, { t: 'ins', s: B.join(' ') }]
  }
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
    } else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) {
      ops.push({ t: 'del', s: A[i++] })
    } else {
      ops.push({ t: 'ins', s: B[j++] })
    }
  }
  while (i < n) ops.push({ t: 'del', s: A[i++] })
  while (j < m) ops.push({ t: 'ins', s: B[j++] })
  return ops
}

function textOffset(root: HTMLElement, node: Node, offset: number) {
  const r = document.createRange()
  r.selectNodeContents(root)
  r.setEnd(node, offset)
  return r.toString().length
}

function rangeForQuote(root: HTMLElement, quote: string): Range | null {
  const text = root.textContent || ''
  const i = text.indexOf(quote)
  if (i < 0) return null
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let pos = 0
  let start: { node: Node; off: number } | null = null
  let end: { node: Node; off: number } | null = null
  let node: Node | null
  while ((node = walker.nextNode())) {
    const len = node.textContent?.length || 0
    if (!start && pos + len > i) start = { node, off: i - pos }
    if (start && pos + len >= i + quote.length) {
      end = { node, off: i + quote.length - pos }
      break
    }
    pos += len
  }
  if (!start || !end) return null
  const r = document.createRange()
  r.setStart(start.node, start.off)
  r.setEnd(end.node, end.off)
  return r
}

export function Studio({ slug, initial }: { slug: string; initial: Data }) {
  const [data, setData] = useState(initial)
  const [revId, setRevId] = useState(initial.revision?.id || '')
  const [title, setTitle] = useState(initial.revision?.title || '')
  const [summary, setSummary] = useState(initial.revision?.summary || '')
  const [date, setDate] = useState(initial.revision?.date || '')
  const [content, setContent] = useState(initial.revision?.content || '')
  const [message, setMessage] = useState('')
  const [Comp, setComp] = useState<ComponentType<{ components?: typeof mdxComponents }> | null>(null)
  const [compileError, setCompileError] = useState('')
  const [compiledFor, setCompiledFor] = useState('')
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const [sel, setSel] = useState<Sel | null>(null)
  const [commentBody, setCommentBody] = useState('')
  const [diffRev, setDiffRev] = useState<string | null>(null)
  const [reply, setReply] = useState<Record<string, string>>({})
  const previewRef = useRef<HTMLDivElement>(null)
  const popRef = useRef<HTMLDivElement>(null)

  const refresh = useCallback(async () => {
    const r = await fetch(`/api/posts/${slug}`, { cache: 'no-store' })
    if (!r.ok) return
    const d: Data = await r.json()
    setData(d)
    return d
  }, [slug])

  // compile preview (debounced)
  useEffect(() => {
    let cancelled = false
    const t = setTimeout(async () => {
      try {
        const [{ evaluate }, runtime] = await Promise.all([import('@mdx-js/mdx'), import('react/jsx-runtime')])
        const mod = await evaluate(content, { ...runtime, rehypePlugins: [rehypeHighlight] })
        if (cancelled) return
        setComp(() => mod.default)
        setCompiledFor(content)
        setCompileError('')
      } catch (e) {
        if (cancelled) return
        setCompileError(e instanceof Error ? e.message : String(e))
      }
    }, 500)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [content])

  // highlight open threads via CSS Custom Highlight API (no DOM mutation)
  useEffect(() => {
    if (!Comp || !previewRef.current) return
    const root = previewRef.current
    // wait a tick for the compiled tree to commit
    const id = requestAnimationFrame(() => {
      const css = (window as unknown as { CSS?: { highlights?: Map<string, unknown> } }).CSS
      if (!css || !css.highlights) return
      const HC = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight
      if (!HC) return
      const ranges: Range[] = []
      for (const t of data.threads) {
        if (t.status === 'resolved') continue
        const r = rangeForQuote(root, t.quote)
        if (r) ranges.push(r)
      }
      css.highlights.set('threads', ranges.length ? new HC(...ranges) : new HC())
    })
    return () => cancelAnimationFrame(id)
  }, [Comp, data.threads])

  // re-anchor status check: quote no longer present -> stale (display only, not persisted)
  const quoteMissing = useMemo(() => {
    const text = previewRef.current?.textContent || ''
    const missing = new Set<string>()
    if (!text) return missing
    for (const t of data.threads) if (!text.includes(t.quote)) missing.add(t.id)
    return missing
  }, [Comp, data.threads])

  function onMouseUp() {
    const s = window.getSelection()
    const root = previewRef.current
    if (!s || s.isCollapsed || !root) {
      return
    }
    const range = s.getRangeAt(0)
    if (!root.contains(range.commonAncestorContainer)) return
    const quote = s.toString().trim()
    if (!quote || quote.length > 400) return
    const all = root.textContent || ''
    const start = textOffset(root, range.startContainer, range.startOffset)
    const end = start + s.toString().length
    const box = root.getBoundingClientRect()
    const r = range.getBoundingClientRect()
    setSel({
      quote,
      prefix: all.slice(Math.max(0, start - 48), start),
      suffix: all.slice(end, end + 48),
      x: Math.min(r.left - box.left + root.scrollLeft, Math.max(0, root.clientWidth - 280)),
      y: r.bottom - box.top + root.scrollTop + 8,
    })
    setCommentBody('')
  }

  async function postThread() {
    if (!sel || !commentBody.trim() || !revId) return
    setBusy('thread')
    await fetch(`/api/posts/${slug}/threads`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ revision_id: revId, quote: sel.quote, prefix: sel.prefix, suffix: sel.suffix, body: commentBody.trim() }),
    })
    setBusy('')
    setSel(null)
    setCommentBody('')
    window.getSelection()?.removeAllRanges()
    await refresh()
  }

  async function saveRevision() {
    setBusy('save')
    const r = await fetch(`/api/posts/${slug}/revisions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ parent_id: revId, title, summary, date, content, message }),
    })
    setBusy('')
    if (!r.ok) {
      setNotice('Could not save revision')
      return
    }
    const out = await r.json()
    setRevId(out.id)
    setMessage('')
    setDirty(false)
    setNotice('Revision saved')
    await refresh()
  }

  async function publish() {
    if (!previewRef.current || compiledFor !== content || !revId) {
      setNotice('Wait for the preview to finish, then publish')
      return
    }
    setBusy('publish')
    const r = await fetch(`/api/posts/${slug}/publish`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ revision_id: revId, rendered_html: previewRef.current.innerHTML, title, summary, date }),
    })
    setBusy('')
    if (!r.ok) {
      setNotice('Publish failed')
      return
    }
    setNotice('Published — live at /blog/' + slug)
    await refresh()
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

  function restore(r: Rev) {
    setTitle(r.title)
    setSummary(r.summary)
    setDate(r.date)
    setContent(r.content)
    setDirty(true)
    setNotice('Loaded an older revision into the editor — save a new revision to keep it')
  }

  const diffOps = useMemo(() => {
    if (!diffRev) return null
    const old = data.revisions.find((r) => r.id === diffRev)
    if (!old) return null
    return tokenDiff(old.content, content)
  }, [diffRev, data.revisions, content])

  const publishedId = data.post.published_revision_id

  return (
    <div className="st-shell st">
      <div className="st-bar">
        <div>
          <a href="/studio" className="st-crumb">
            ← Studio
          </a>
          <div className="st-title">{title || 'Untitled'}</div>
          <div className="st-rev-meta">
            /blog/{slug} · {publishedId ? 'published' : 'draft'}
          </div>
        </div>
        <div className="st-actions">
          {notice ? <span className="st-rev-meta">{notice}</span> : null}
          <button onClick={saveRevision} disabled={busy !== ''}>
            {busy === 'save' ? 'Saving…' : 'Save revision'}
          </button>
          <button className="primary" onClick={publish} disabled={busy !== ''}>
            {busy === 'publish' ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </div>

      <div className="st-meta">
        <div>
          <label htmlFor="st-title">Title</label>
          <input id="st-title" value={title} onChange={(e) => { setTitle(e.target.value); setDirty(true) }} />
        </div>
        <div>
          <label htmlFor="st-date">Date</label>
          <input id="st-date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setDirty(true) }} />
        </div>
        <div className="full">
          <label htmlFor="st-summary">Summary</label>
          <input id="st-summary" value={summary} onChange={(e) => { setSummary(e.target.value); setDirty(true) }} />
        </div>
        <div className="full">
          <label htmlFor="st-message">Revision note (optional)</label>
          <input id="st-message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="what changed and why" />
        </div>
      </div>

      <div className="st-cols">
        <div className="st-pane">
          <h2>MDX source {dirty ? '· unsaved changes' : ''}</h2>
          <textarea
            className="st-src"
            value={content}
            spellCheck={false}
            onChange={(e) => { setContent(e.target.value); setDirty(true) }}
            aria-label="MDX source"
          />
        </div>

        <div className="st-pane">
          <h2>Preview · select text to comment</h2>
          <div className="st-preview-wrap">
            <div ref={previewRef} className="st-preview" onMouseUp={onMouseUp}>
              {compileError ? (
                <div className="st-error">{compileError}</div>
              ) : Comp ? (
                <Comp components={mdxComponents} />
              ) : (
                <p className="st-rev-meta">Compiling…</p>
              )}
            </div>
            {sel ? (
              <div className="st-comment-pop" ref={popRef} style={{ left: sel.x, top: sel.y }}>
                <div className="st-quote">“{sel.quote}”</div>
                <textarea
                  autoFocus
                  rows={2}
                  value={commentBody}
                  placeholder="Comment for the agent…"
                  onChange={(e) => setCommentBody(e.target.value)}
                />
                <div className="st-pop-row">
                  <button onClick={() => setSel(null)}>Cancel</button>
                  <button className="primary" onClick={postThread} disabled={!commentBody.trim() || busy !== ''}>
                    Comment
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="st-side">
        <h2 className="st-h">Comments</h2>
        {data.threads.length === 0 ? (
          <p className="st-rev-meta">No comments yet. Select text in the preview.</p>
        ) : (
          data.threads.map((t) => {
            const missing = quoteMissing.has(t.id)
            const st = missing && t.status === 'open' ? 'stale' : t.status
            return (
              <div key={t.id} className="st-thread">
                <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
                  <span className={`st-badge ${st}`}>{st}</span>
                  <span className="st-quote">“{t.quote}”</span>
                </div>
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
          })
        )}
      </div>

      <div className="st-side">
        <h2 className="st-h">Revisions</h2>
        {data.revisions.map((r) => (
          <div key={r.id} className="st-rev">
            <span>{r.id === revId ? '●' : '○'}</span>
            <span>{new Date(r.created_at).toLocaleString('en-GB')}</span>
            <span className="st-rev-meta">{r.author}</span>
            <span className="st-rev-meta">{r.message}</span>
            {r.id === publishedId ? <span className="st-badge">published</span> : null}
            <span style={{ flex: 1 }} />
            <button onClick={() => setDiffRev(diffRev === r.id ? null : r.id)}>Diff</button>
            <button onClick={() => restore(r)}>Load</button>
          </div>
        ))}
        {diffRev && diffOps ? (
          <div className="st-diff">
            <div className="st-rev-meta" style={{ marginBottom: 8 }}>
              published/older revision → editor
            </div>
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
    </div>
  )
}
