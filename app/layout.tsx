import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from '@/lib/seo'

const display = localFont({
  src: [
    { path: './fonts/fraunces-normal-300-700.woff2', weight: '300 700', style: 'normal' },
    { path: './fonts/fraunces-italic-300-700.woff2', weight: '300 700', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
  fallback: ['Fraunces', 'Georgia', 'serif'],
})

const serif = localFont({
  src: [
    { path: './fonts/source-serif-4-normal-200-600.woff2', weight: '200 600', style: 'normal' },
    { path: './fonts/source-serif-4-italic-200-600.woff2', weight: '200 600', style: 'italic' },
  ],
  variable: '--font-serif',
  display: 'swap',
  fallback: ['Source Serif 4', 'Georgia', 'Times New Roman', 'serif'],
})

export const metadata: Metadata = {
  metadataBase: new URL('https://galmeida.uk'),
  title: { default: SITE_TITLE, template: '%s — Guilherme Almeida' },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: 'https://galmeida.uk' }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_GB',
    url: 'https://galmeida.uk',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fbf9f3',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  )
}
