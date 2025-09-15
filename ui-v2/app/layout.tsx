import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MEV Arbitrage Platform',
  description: 'Professional MEV arbitrage trading platform with real-time opportunity detection',
  keywords: ['MEV', 'arbitrage', 'DeFi', 'trading', 'blockchain', 'cryptocurrency'],
  authors: [{ name: 'MEV Arbitrage Team' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased bg-bg-primary text-text-primary min-h-screen`}>
        {children}
      </body>
    </html>
  )
}