import type { Metadata } from 'next'
import {
  Anek_Bangla,
  Anek_Devanagari,
  Anek_Gujarati,
  Anek_Gurmukhi,
  Anek_Kannada,
  Anek_Latin,
  Anek_Malayalam,
  Anek_Odia,
  Anek_Tamil,
  Anek_Telugu,
} from 'next/font/google'
import './globals.css'

const latin = Anek_Latin({ variable: '--font-latin', subsets: ['latin'] })
const devanagari = Anek_Devanagari({ variable: '--font-devanagari', subsets: ['devanagari'] })
const kannada = Anek_Kannada({ variable: '--font-kannada', subsets: ['kannada'] })
// Only fetched when a page shows that script.
const bangla = Anek_Bangla({ variable: '--font-bangla', subsets: ['bengali'], preload: false })
const tamil = Anek_Tamil({ variable: '--font-tamil', subsets: ['tamil'], preload: false })
const telugu = Anek_Telugu({ variable: '--font-telugu', subsets: ['telugu'], preload: false })
const malayalam = Anek_Malayalam({ variable: '--font-malayalam', subsets: ['malayalam'], preload: false })
const gujarati = Anek_Gujarati({ variable: '--font-gujarati', subsets: ['gujarati'], preload: false })
const gurmukhi = Anek_Gurmukhi({ variable: '--font-gurmukhi', subsets: ['gurmukhi'], preload: false })
const odia = Anek_Odia({ variable: '--font-odia', subsets: ['oriya'], preload: false })

const fonts = [latin, devanagari, kannada, bangla, tamil, telugu, malayalam, gujarati, gurmukhi, odia]
  .map((font) => font.variable)
  .join(' ')

export const metadata: Metadata = {
  title: 'Mol Bhav',
  description: 'Learn a new Indian language by haggling for vegetables, out loud.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={fonts}>
      <body>{children}</body>
    </html>
  )
}
