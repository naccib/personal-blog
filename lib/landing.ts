import { PERSON, SITE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, WEBSITE } from '@/lib/seo'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const CSS = `
@font-face{font-family:Fraunces;src:url("/fonts/fraunces-normal-300-700.woff2") format("woff2");font-weight:300 700;font-style:normal;font-display:swap}
@font-face{font-family:"Source Serif 4";src:url("/fonts/source-serif-4-normal-200-600.woff2") format("woff2");font-weight:200 600;font-style:normal;font-display:swap}
:root{--paper:#fbf9f3;--ink:#221f1b;--muted:#6d6459;--rule:#ddd5c6;--accent:#a8502a;--serif:"Source Serif 4",Georgia,"Times New Roman",serif;--display:Fraunces,Georgia,serif}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--serif);font-weight:400;font-size:19.5px;line-height:1.72;font-optical-sizing:auto;text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased}
.wrap{width:min(100% - 48px,640px);margin:0 auto}
.top{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:30px 0 13px;border-bottom:1px solid var(--rule);font-size:11.5px;line-height:1;letter-spacing:.17em;text-transform:uppercase;font-weight:500}
.top .name{color:var(--ink);text-decoration:none}
.top nav{display:flex;gap:18px}
.top nav a{text-decoration:none;color:var(--muted)}
.top nav a:hover{color:var(--accent)}
.top nav a[aria-current=page]{color:var(--ink);text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:1px;text-underline-offset:.35em}
main{padding-top:clamp(54px,9.5vh,108px);padding-bottom:clamp(40px,7vh,80px)}
h1{font-family:var(--display);font-weight:330;font-size:clamp(40px,5.9vw,70px);line-height:1.07;letter-spacing:-.012em;margin:0 0 .62em;text-wrap:balance}
h1:before{content:"";display:block;width:38px;height:2px;background:var(--accent);margin-bottom:.5em}
h1 .stop{color:var(--accent)}
p{margin:0 0 1.02em;max-width:33em}
a{color:var(--ink);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.16em;text-decoration-color:var(--rule)}
a:hover{text-decoration-color:var(--accent);color:var(--accent)}
.lower{margin-top:2.6em;padding-top:16px;border-top:1px solid var(--rule);display:flex;flex-direction:column;gap:14px}
.links{display:flex;gap:22px;font-size:11.5px;letter-spacing:.17em;text-transform:uppercase;font-weight:500}
.links a{text-decoration:none;color:var(--muted)}
.links a:hover{color:var(--accent)}
.latest{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;font-size:17px;line-height:1.45}
.latest .k{font-size:11.5px;letter-spacing:.17em;text-transform:uppercase;color:var(--accent);font-weight:500;white-space:nowrap}
@media (max-width:480px){body{font-size:18px;line-height:1.68}.wrap{width:min(100% - 40px,640px)}h1{font-size:clamp(34px,10.4vw,46px)}.top{padding-top:24px}}
`

export function landingHtml(latest: { slug: string; title: string } | null) {
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { ...WEBSITE, description: SITE_DESCRIPTION, publisher: { '@id': `${SITE}/#person` } },
      { ...PERSON, image: `${SITE}/og.png` },
    ],
  })

  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(SITE_TITLE)}</title>
<meta name="description" content="${esc(SITE_DESCRIPTION)}">
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${esc(SITE_NAME)}">
<meta property="og:locale" content="en_GB">
<meta property="og:url" content="${SITE}/">
<meta property="og:title" content="${esc(SITE_NAME)}">
<meta property="og:description" content="${esc(SITE_DESCRIPTION)}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(SITE_NAME)}">
<meta name="twitter:description" content="${esc(SITE_DESCRIPTION)}">
<meta name="twitter:image" content="${SITE}/og.png">
<meta name="theme-color" content="#fbf9f3">
<link rel="icon" href="/favicon.ico" sizes="16x16">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-icon.png">
<link rel="preload" href="/fonts/fraunces-normal-300-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/source-serif-4-normal-200-600.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${jsonLd.replace(/</g, '\\u003c')}</script>
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="name" href="/">Guilherme Almeida</a>
    <nav aria-label="Primary">
      <a href="/" aria-current="page">About</a>
      <a href="/blog">Blog</a>
      <a href="/cv">CV</a>
    </nav>
  </header>
  <main>
    <h1>A doctor who writes code<span class="stop">.</span></h1>
    <p>I am a medical doctor and a developer. I trained in medicine, moved into software, and now work in medical AI, where the two meet.</p>
    <p>My work is cardiac imaging and getting diagnostic AI into the systems hospitals already run: DICOM SR, HL7, and the workflows around them. Building the model is a small part of it. Then comes validation, then the product, then integration, which is where most of the work and most of the risk sits.</p>
    <p>I write here about evidence and measurement in medical AI, and about the engineering behind it. Open to connecting with engineers and clinicians who care whether the numbers hold.</p>
    <div class="lower">
      <div class="links">
        <a href="https://github.com/naccib">GitHub</a>
        <a href="mailto:contact@galmeida.uk">contact@galmeida.uk</a>
      </div>
      ${
        latest
          ? `<div class="latest"><span class="k">Latest</span><a href="/blog/${encodeURIComponent(latest.slug)}">${esc(latest.title)}</a></div>`
          : ''
      }
    </div>
  </main>
</div>
</body>
</html>`
}
