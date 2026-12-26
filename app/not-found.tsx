import Link from 'next/link'
import { SiteHeader, SiteFoot } from '@/components/site-header'

export default function NotFound() {
  return (
    <div className="wrap">
      <SiteHeader />
      <main>
        <h1>
          Nothing here<span className="stop">.</span>
        </h1>
        <p>
          That page has moved, or never existed. The writing is on <Link href="/blog">the blog</Link>, and the short
          version of my work is on <Link href="/cv">the CV</Link>.
        </p>
        <div className="lower">
          <div className="links">
            <Link href="/">About</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/cv">CV</Link>
          </div>
        </div>
      </main>
      <SiteFoot />
    </div>
  )
}
