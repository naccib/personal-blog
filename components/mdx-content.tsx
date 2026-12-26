import React from 'react'

export function Cover({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure>
      <img src={src} alt={alt} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

export function Code({ code, filename, language = 'typescript' }: { code: string; filename?: string; language?: string }) {
  return (
    <figure className="codewrap">
      {filename ? <figcaption>{filename}</figcaption> : null}
      <pre>
        <code className={`language-${language}`}>{code}</code>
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
      <img src={image} alt={filename || ''} />
      <div className="codewrap">
        {filename ? <figcaption>{filename}</figcaption> : null}
        <pre>
          <code>{code}</code>
        </pre>
      </div>
    </figure>
  )
}

export const mdxComponents = { Cover, Code, CodeWithImage }
