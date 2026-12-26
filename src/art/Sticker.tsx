import type { ReactNode } from 'react'
import type { StickerId } from '@/data/progress'
import { htmlLang, type Lang } from '@/voice/lang'
import { NAMES } from '@/voice/names'

type Props = { saved: number; lang: Lang }

const FACES: Record<StickerId, { light: string; dark: string }> = {
  first_bargain: { light: '#2467E8', dark: '#1749AE' },
  solo: { light: '#1E7A48', dark: '#0E5C37' },
  stall: { light: '#14808A', dark: '#0B555D' },
  rival: { light: '#6B2F8A', dark: '#4A1D63' },
}

const WITHOUT_AMOUNT: Record<StickerId, string> = { first_bargain: '₹0', solo: 'Solo', stall: 'Sold', rival: '1 kg' }
const RIBBONS = { solo: 'no aunty', stall: 'profit a kilo', rival: 'beat the rival' }

/** A blank sticker, drawn around 0,0. The words go inside it. */
export function StickerFace({ kind = 'first_bargain', children }: { kind?: StickerId; children: ReactNode }) {
  const { light, dark } = FACES[kind]
  return (
    <g>
      <path
        d="M0.0 -92.0Q13.6 -103.1 23.8 -88.9Q39.8 -96.1 46.0 -79.7Q63.3 -82.5 65.1 -65.1Q82.5 -63.3 79.7 -46.0Q96.1 -39.8 88.9 -23.8Q103.1 -13.6 92.0 0.0Q103.1 13.6 88.9 23.8Q96.1 39.8 79.7 46.0Q82.5 63.3 65.1 65.1Q63.3 82.5 46.0 79.7Q39.8 96.1 23.8 88.9Q13.6 103.1 0.0 92.0Q-13.6 103.1 -23.8 88.9Q-39.8 96.1 -46.0 79.7Q-63.3 82.5 -65.1 65.1Q-82.5 63.3 -79.7 46.0Q-96.1 39.8 -88.9 23.8Q-103.1 13.6 -92.0 0.0Q-103.1 -13.6 -88.9 -23.8Q-96.1 -39.8 -79.7 -46.0Q-82.5 -63.3 -65.1 -65.1Q-63.3 -82.5 -46.0 -79.7Q-39.8 -96.1 -23.8 -88.9Q-13.6 -103.1 -0.0 -92.0Z"
        fill="#2B1540"
        opacity=".28"
        transform="translate(5 8)"
      />
      <path
        d="M0.0 -92.0Q13.6 -103.1 23.8 -88.9Q39.8 -96.1 46.0 -79.7Q63.3 -82.5 65.1 -65.1Q82.5 -63.3 79.7 -46.0Q96.1 -39.8 88.9 -23.8Q103.1 -13.6 92.0 0.0Q103.1 13.6 88.9 23.8Q96.1 39.8 79.7 46.0Q82.5 63.3 65.1 65.1Q63.3 82.5 46.0 79.7Q39.8 96.1 23.8 88.9Q13.6 103.1 0.0 92.0Q-13.6 103.1 -23.8 88.9Q-39.8 96.1 -46.0 79.7Q-63.3 82.5 -65.1 65.1Q-82.5 63.3 -79.7 46.0Q-96.1 39.8 -88.9 23.8Q-103.1 13.6 -92.0 0.0Q-103.1 -13.6 -88.9 -23.8Q-96.1 -39.8 -79.7 -46.0Q-82.5 -63.3 -65.1 -65.1Q-63.3 -82.5 -46.0 -79.7Q-39.8 -96.1 -23.8 -88.9Q-13.6 -103.1 -0.0 -92.0Z"
        fill="#FFFFFF"
        stroke="#CDBFDC"
        strokeWidth="1.5"
      />
      <circle r="84" fill={light} />
      <path d="M59-59A84 84 0 0 1 -59 59A96 96 0 0 0 59-59Z" fill={dark} />
      <circle r="75" fill="none" stroke="#FFC22E" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      <path d="M-96 34L-78 32V62L-96 64L-88 49ZM96 34L78 32V62L96 64L88 49Z" fill="#A81F12" />
      <path d="M-82 30Q0 44 82 30V58Q0 72-82 58Z" fill="#D9311F" />
      <path d="M-78 34Q0 48 78 34" stroke="#FF9A85" strokeWidth="2" fill="none" />
      {children}
      <path d="M-62-46Q-50-64-28-70" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity=".55" fill="none" />
    </g>
  )
}

/** The sticker itself, drawn around 0,0 so it can be placed on anything. */
export function Sticker({ saved, lang, kind = 'first_bargain' }: Props & { kind?: StickerId }) {
  return (
    <StickerFace kind={kind}>
      <text y="-36" textAnchor="middle" fontSize="19" fontWeight="800" fill="#FFFFFF">
        Mol Bhav
      </text>
      <text y="22" textAnchor="middle" fontSize={saved < 100 ? 54 : 44} fontWeight="800" fill="#FFC22E">
        {kind !== 'rival' && saved > 0 ? `₹${saved}` : WITHOUT_AMOUNT[kind]}
      </text>
      <text y="57" textAnchor="middle" fontSize="19" fontWeight="700" fill="#FFFFFF">
        {kind === 'first_bargain' ? (
          <>
            saved in <tspan lang={htmlLang(lang)}>{NAMES[lang].name}</tspan>
          </>
        ) : (
          RIBBONS[kind]
        )}
      </text>
    </StickerFace>
  )
}

/** A big ripe tomato in a 360 by 330 box, with room for a sticker on its front. */
export function BigTomato({ children }: { children?: ReactNode }) {
  return (
    <g>
      <ellipse cx="186" cy="308" rx="130" ry="13" fill="#2B1540" opacity=".3" />
      <g transform="translate(180 176) rotate(0) scale(7.1)">
        <path d="M0-15C8-20 21-15 20 2C19 15 9 19 0 18C-9 19-19 15-20 2C-21-15-8-20 0-15Z" fill="#DE3423" />
        <path d="M13-15C19-12 21-5 20 2C19 15 9 19 0 18C-6 18.500-11 17-14 14C2 16 16 6 13-15Z" fill="#A81F12" />
        <path d="M-14-3C-14-8-11-11-7-12" stroke="#FF9A85" strokeWidth="3.500" strokeLinecap="round" fill="none" />
      </g>
      <path d="M74 236Q90 268 122 284" stroke="#EE6A55" strokeWidth="7" strokeLinecap="round" fill="none" />
      <g transform="translate(180 82) rotate(100) scale(1)">
        <path d="M0 0C16 8 24 34 10 78C-2 66-20 34 0 0Z" fill="#1B7F48" />
        <path d="M0 0C16 8 24 34 10 78C10 50 10 24 0 0Z" fill="#12613A" />
        <path d="M1 8Q8 36 9 66" stroke="#5FC78B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(180 82) rotate(62) scale(1.05)">
        <path d="M0 0C16 8 24 34 10 78C-2 66-20 34 0 0Z" fill="#1B7F48" />
        <path d="M0 0C16 8 24 34 10 78C10 50 10 24 0 0Z" fill="#12613A" />
        <path d="M1 8Q8 36 9 66" stroke="#5FC78B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(180 82) rotate(-108) scale(1)">
        <path d="M0 0C16 8 24 34 10 78C-2 66-20 34 0 0Z" fill="#1B7F48" />
        <path d="M0 0C16 8 24 34 10 78C10 50 10 24 0 0Z" fill="#12613A" />
        <path d="M1 8Q8 36 9 66" stroke="#5FC78B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(180 82) rotate(-70) scale(1.05)">
        <path d="M0 0C16 8 24 34 10 78C-2 66-20 34 0 0Z" fill="#1B7F48" />
        <path d="M0 0C16 8 24 34 10 78C10 50 10 24 0 0Z" fill="#12613A" />
        <path d="M1 8Q8 36 9 66" stroke="#5FC78B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(180 82) rotate(22) scale(0.8)">
        <path d="M0 0C16 8 24 34 10 78C-2 66-20 34 0 0Z" fill="#1B7F48" />
        <path d="M0 0C16 8 24 34 10 78C10 50 10 24 0 0Z" fill="#12613A" />
        <path d="M1 8Q8 36 9 66" stroke="#5FC78B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(180 82) rotate(-26) scale(0.8)">
        <path d="M0 0C16 8 24 34 10 78C-2 66-20 34 0 0Z" fill="#1B7F48" />
        <path d="M0 0C16 8 24 34 10 78C10 50 10 24 0 0Z" fill="#12613A" />
        <path d="M1 8Q8 36 9 66" stroke="#5FC78B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <path d="M172 84C174 62 166 44 156 30L172 24C184 40 190 62 190 84Z" fill="#1B7F48" />
      <path d="M182 84C184 62 178 42 166 26L172 24C184 40 190 62 190 84Z" fill="#12613A" />
      <ellipse cx="164" cy="27" rx="8.5" ry="4" transform="rotate(-20 164 27)" fill="#5FC78B" />
      <circle cx="92" cy="210" r="2.4" fill="#FFB3A2" opacity=".8" />
      <circle cx="104" cy="232" r="2.4" fill="#FFB3A2" opacity=".8" />
      <circle cx="84" cy="226" r="2.4" fill="#FFB3A2" opacity=".8" />
      <circle cx="248" cy="118" r="2.4" fill="#FFB3A2" opacity=".8" />
      <circle cx="266" cy="134" r="2.4" fill="#FFB3A2" opacity=".8" />
      <circle cx="286" cy="176" r="2.4" fill="#FFB3A2" opacity=".8" />
      <circle cx="112" cy="254" r="2.4" fill="#FFB3A2" opacity=".8" />
      <circle cx="290" cy="210" r="2.4" fill="#FFB3A2" opacity=".8" />
      <g transform="translate(184 192) rotate(-9) scale(.98)">{children}</g>
    </g>
  )
}

/** The sticker on a big ripe tomato. With nothing saved, just the tomato. */
export function StickerOnTomato({ saved, lang, className }: Props & { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 330"
      className={className}
      role="img"
      aria-label={saved > 0 ? `Your sticker: ${saved} rupees saved in ${NAMES[lang].name}` : 'A ripe tomato'}
    >
      <BigTomato>
        {saved > 0 && (
          <g className="stick">
            <Sticker saved={saved} lang={lang} />
          </g>
        )}
      </BigTomato>
    </svg>
  )
}
