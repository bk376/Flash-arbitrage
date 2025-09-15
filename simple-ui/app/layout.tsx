import './globals.css'

export const metadata = {
  title: 'MEV Arbitrage Dashboard',
  description: 'Real-time MEV arbitrage monitoring',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-bg-primary text-text-primary min-h-screen">
        {children}
      </body>
    </html>
  )
}