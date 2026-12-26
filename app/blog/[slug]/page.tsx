import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SiteHeader, SiteFoot } from '@/components/site-header'
import { getPublished } from '@/lib/repo'
import { formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPublished(slug).catch(() => null)
  if (!post) return { title: 'Not found' }
  return { title: post.title, description: post.summary }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPublished(slug).catch(() => null)
  if (!post) notFound()

  const html = post.rendered_html || ''
  return (
    <div className="wrap">
      <SiteHeader current="blog" />
      <article>
        <header className="post-head">
          <span className="lbl k">{formatDate(post.date || post.created_at)}</span>
          <h1>{post.title}</h1>
          {post.summary ? <p className="standfirst">{post.summary}</p> : null}
        </header>
        <div className="post-body prose" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
      <div className="post-foot">
        <Link href="/blog">All writing</Link>
      </div>
      <div style={{ height: 40 }} />
      <SiteFoot />
    </div>
  )
}
