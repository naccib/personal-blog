import Link from 'next/link'

export function SiteHeader({ current }: { current?: 'about' | 'blog' | 'cv' }) {
  const cur = (page: string) => (current === page ? 'page' : undefined)
  return (
    <header className="top">
      <Link className="name" href="/">
        Guilherme Almeida
      </Link>
      <nav aria-label="Primary">
        <Link href="/" aria-current={cur('about')}>
          About
        </Link>
        <Link href="/blog" aria-current={cur('blog')}>
          Blog
        </Link>
        <Link href="/cv" aria-current={cur('cv')}>
          CV
        </Link>
      </nav>
    </header>
  )
}

export function SiteFoot() {
  return (
    <footer className="foot">
      <a href="https://github.com/naccib">GitHub</a>
      <a href="mailto:contact@galmeida.uk">contact@galmeida.uk</a>
      <a href="/cv.pdf">CV (PDF)</a>
    </footer>
  )
}
