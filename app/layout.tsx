import type { Metadata, Viewport } from 'next'
import { AnalyticsProvider } from '@/components/AnalyticsProvider'
import { Inter, Rajdhani } from 'next/font/google'
import { LanguageProvider } from '@/components/LanguageProvider'
import { SiteContentProvider } from '@/components/SiteContentProvider'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const rajdhani = Rajdhani({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-rajdhani',
})

export const metadata: Metadata = {
  title: 'BetMat — It\'s Not Gamble, It\'s Investment',
  description:
    'Τα καλύτερα προγνωστικά για ποδόσφαιρο, μπάσκετ και τένις. 200+ μέλη, 10+ χρόνια εμπειρίας. Μπες στο Telegram τώρα.',
  keywords: ['betting tips', 'betmat', 'προγνωστικά', 'football tips', 'basketball', 'tennis'],
  authors: [{ name: 'BetMat' }],
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: "BetMat — It's Not Gamble, It's Investment",
    description: 'Premium αθλητικά tips για ποδόσφαιρο, μπάσκετ & τένις.',
    type: 'website',
    locale: 'el_GR',
  },
}

export const viewport: Viewport = {
  themeColor: '#06061A',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${rajdhani.variable} bg-brand-bg text-white antialiased`}>
        <LanguageProvider>
          <SiteContentProvider>
            <AnalyticsProvider>{children}</AnalyticsProvider>
          </SiteContentProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
