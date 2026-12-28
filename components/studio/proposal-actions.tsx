'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function ProposalActions({ slug, redirectOnDecline }: { slug: string; redirectOnDecline?: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState('')

  async function decide(decision: 'accept' | 'decline') {
    setBusy(decision)
    try {
      const r = await fetch(`/api/posts/${slug}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decision }),
      })
      if (!r.ok) return
      if (decision === 'decline' && redirectOnDecline) router.push('/studio')
      router.refresh()
    } finally {
      setBusy('')
    }
  }

  return (
    <span className="st-proposal-actions">
      <button onClick={() => decide('accept')} disabled={!!busy}>
        {busy === 'accept' ? 'Accepting…' : 'Accept'}
      </button>
      <button onClick={() => decide('decline')} disabled={!!busy}>
        {busy === 'decline' ? 'Declining…' : 'Decline'}
      </button>
    </span>
  )
}
