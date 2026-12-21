import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const sans = Geist({ subsets: ['latin'], variable: '--font-geist' })
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument' })

export const metadata: Metadata = {
  metadataBase: new URL('https://ai.jithinkrishna.com'),
  title: { default: "Ask Jithin's AI | Jithin Krishna", template: '%s | Jithin Krishna' },
  description:
    'Ask about the products, stack and career of Jithin Krishna, Co-Founder & Chief Strategy Officer at Codenzic Innovations.',
}

export const viewport: Viewport = { themeColor: '#07080a' }

// Runs before paint, so the embedded panel never flashes the full-page header.
const detectEmbed = `if(window.self!==window.top)document.documentElement.dataset.embed=''`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: detectEmbed }} />
      </head>
      <body className="grain font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
