'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function NewPost() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)

  async function create() {
    if (!title.trim()) return
    setBusy(true)
    const r = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: title.trim() }),
    })
    setBusy(false)
    if (!r.ok) return
    const d = await r.json()
    router.push(`/studio/${d.post.slug}`)
  }

  return (
    <div className="st-new">
      <input
        value={title}
        placeholder="New post title…"
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') create()
        }}
        aria-label="New post title"
      />
      <button className="primary" onClick={create} disabled={busy || !title.trim()}>
        {busy ? 'Creating…' : 'New post'}
      </button>
    </div>
  )
}
