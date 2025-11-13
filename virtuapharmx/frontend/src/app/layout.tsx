import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '@/styles/globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'VirtuaPharmX - Antimicrobial Peptide Discovery Platform',
  description: 'Professional computational platform for antimicrobial peptide discovery with ML-driven optimization and ADMET prediction',
  keywords: ['antimicrobial peptides', 'drug discovery', 'ADMET', 'machine learning', 'computational biology'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
