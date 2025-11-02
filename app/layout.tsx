import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SaluLink Chronic Treatment App',
  description: 'Medical assistant system for managing chronic disease patients',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

