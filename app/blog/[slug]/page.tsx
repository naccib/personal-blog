import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SiteHeader, SiteFoot } from '@/components/site-header'
import { JsonLd } from '@/components/json-ld'
import { PostInteractive } from '@/components/post-interactive'
import { getPublished, listPublished } from '@/lib/repo'
import { formatDate } from '@/lib/format'
import { SITE } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPublished(slug).catch(() => null)
  if (!post) return { title: 'Not found' }
  const url = `/blog/${slug}`
  const published = post.date || post.created_at
  const description = post.summary || `A post by Guilherme Almeida, published ${formatDate(published)}.`
  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    authors: [{ name: 'Guilherme Almeida', url: SITE }],
    openGraph: {
      type: 'article',
      siteName: 'Guilherme Almeida',
      locale: 'en_GB',
      url,
      title: post.title,
      description,
      publishedTime: published,
      authors: ['Guilherme Almeida'],
      images: [{ url: '/og.png', width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: 'summary_large_image', title: post.title, description, images: ['/og.png'] },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPublished(slug).catch(() => null)
  if (!post) notFound()

  const html = post.rendered_html || ''
  const others = (await listPublished().catch(() => [])).filter((p) => p.slug !== slug).slice(0, 2)
  const canonical = `${SITE}/blog/${slug}`
  const published = post.date || post.created_at
  return (
    <div className="wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary || undefined,
          datePublished: published,
          dateModified: post.created_at || published,
          inLanguage: 'en-GB',
          url: canonical,
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          image: [`${SITE}/og.png`],
          author: { '@type': 'Person', '@id': `${SITE}/#person`, name: 'Guilherme Almeida', url: SITE },
          publisher: { '@type': 'Person', '@id': `${SITE}/#person`, name: 'Guilherme Almeida', url: SITE },
          isPartOf: { '@type': 'Blog', '@id': `${SITE}/blog#blog`, name: 'Guilherme Almeida — Blog', url: `${SITE}/blog` },
        }}
      />
      <SiteHeader current="blog" />
      <article>
        <header className="post-head">
          <span className="lbl k">{formatDate(post.date || post.created_at)}</span>
          <h1>{post.title}</h1>
          {post.summary ? <p className="standfirst">{post.summary}</p> : null}
        </header>
        <div className="post-body prose" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
      <PostInteractive />
      <div className="post-foot">
        <Link href="/blog">All writing</Link>
      </div>

      {others.length ? (
        <section className="more" aria-label="More writing">
          <div className="lbl">More writing</div>
          <ul className="posts">
            {others.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`}>
                  <span className="date">{formatDate(p.date || p.created_at)}</span>
                  <span className="ptitle">{p.title}</span>
                  {p.summary ? <span className="summary">{p.summary}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div style={{ height: 40 }} />
      <SiteFoot />
    </div>
  )
}
