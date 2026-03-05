import type { Metadata } from 'next'
import { Header } from '@/components'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Brain-Behavior Smart Learning System',
  description: 'AI-Powered Emotional Intelligence for Autism Learning',
  viewport: 'width=device-width, initial-scale=1',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="description" content="AI-Powered Smart Learning System for Autism Children" />
      </head>
      <body className="bg-gradient-dark text-text-primary">
        <Header />
        <main className="min-h-screen">{children}</main>
        <footer className="border-t border-accent-gold border-opacity-20 py-8 mt-16 glass">
          <div className="max-w-7xl mx-auto px-4 text-center text-text-secondary">
            <p>&copy; 2024 Brain-Behavior Smart Learning System. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
