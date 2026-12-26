'use client'

import { useEffect } from 'react'

// The post body is static HTML (rendered by the studio at publish time), so
// React components in the MDX are not hydrated. This finds any marked
// placeholder in the published DOM (.vignette-root) and mounts the live
// component on top of it.

export function PostInteractive() {
  useEffect(() => {
    const roots = Array.from(document.querySelectorAll<HTMLElement>('.vignette-root'))
    if (!roots.length) return
    let cancelled = false
    void (async () => {
      const [{ Vignette }, { createRoot }] = await Promise.all([
        import('./vignette'),
        import('react-dom/client'),
      ])
      if (cancelled) return
      for (const el of roots) {
        el.innerHTML = ''
        createRoot(el).render(<Vignette />)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])
  return null
}
