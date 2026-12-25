import type { Metadata } from 'next'
import { Anek_Devanagari, Anek_Kannada, Anek_Latin } from 'next/font/google'
import './globals.css'

const latin = Anek_Latin({ variable: '--font-latin', subsets: ['latin'] })
const devanagari = Anek_Devanagari({ variable: '--font-devanagari', subsets: ['devanagari'] })
const kannada = Anek_Kannada({ variable: '--font-kannada', subsets: ['kannada'] })

export const metadata: Metadata = {
  title: 'Mol Bhav',
  description: 'Learn a new Indian language by haggling for vegetables, out loud.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${latin.variable} ${devanagari.variable} ${kannada.variable}`}>
      <body>{children}</body>
    </html>
  )
}
