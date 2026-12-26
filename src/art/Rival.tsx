import type { Mood, RivalState } from '@/engine/types'

type Props = { mood?: Mood; talking?: boolean; className?: string }

const FACES: Record<Mood, { brows: string; mouth: string }> = {
  firm: { brows: 'M96 113Q110 104 126 111M154 107Q170 98 184 106', mouth: 'M122 184Q142 190 162 180Q146 200 122 184Z' },
  warm: {
    brows: 'M96 110Q110 100 126 107M154 107Q170 100 184 110',
    mouth: 'M118 180Q140 188 162 180Q156 202 140 202Q124 202 118 180Z',
  },
  laugh: {
    brows: 'M96 108Q110 97 126 105M154 105Q170 97 184 108',
    mouth: 'M114 178Q140 184 166 178Q160 206 140 206Q120 206 114 178Z',
  },
  annoyed: {
    brows: 'M96 116Q110 106 126 106M154 106Q170 106 184 116',
    mouth: 'M122 194Q140 182 158 194Q140 189 122 194Z',
  },
}

/** Drawn with her cloth bag. With a bid, she holds it up for everyone to see. */
function Woman({ mood = 'firm', talking = false, className, label, bid }: Props & { label: string; bid?: number }) {
  const face = FACES[mood]
  return (
    <svg viewBox="0 0 300 470" className={className} role="img" aria-label={label}>
      {/* Kurta, with a dupatta over one shoulder */}
      <path d="M14 470C16 318 66 250 140 250C214 250 264 318 266 470Z" fill="#14808a" />
      <path d="M184 258C240 280 264 340 266 470H214C218 380 210 306 184 258Z" fill="#0d5f68" />
      <path d="M116 206H164V256Q140 288 116 256Z" fill="#b8713f" />
      <path d="M116 222Q142 246 164 226V214H116Z" fill="#8a4e2a" opacity=".5" />
      <path d="M112 252Q140 306 168 252" stroke="#ffd567" strokeWidth="6" fill="none" />
      <path d="M140 292V360" stroke="#0d5f68" strokeWidth="3" />
      <circle cx="140" cy="306" r="4" fill="#ffd567" />
      <circle cx="140" cy="330" r="4" fill="#ffd567" />
      <path d="M64 274C84 260 100 254 116 251C112 330 104 404 108 470H46C44 396 48 326 64 274Z" fill="#f79a6b" />
      <path d="M100 255L116 251C112 330 104 404 108 470H90C88 396 94 320 100 255Z" fill="#d9704a" />
      <path
        d="M58 330l8 4M78 316l8 4M60 372l8 4M80 360l8 4M56 414l8 4M78 404l8 4M60 454l8 4M80 446l8 4"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <g className="sway">
        <path
          d="M72 132C62 52 104 22 142 22C184 22 220 54 208 134C212 170 208 192 198 204H82C72 190 68 168 72 132Z"
          fill="#2b1540"
        />
        <ellipse cx="80" cy="146" rx="9" ry="14" fill="#b8713f" />
        <ellipse cx="200" cy="146" rx="9" ry="14" fill="#8f5530" />
        <path
          d="M82 112C82 78 108 60 140 60C172 60 198 78 198 112V152C198 196 172 220 140 220C108 220 82 196 82 152Z"
          fill="#c9854f"
        />
        <path d="M164 66C186 76 198 92 198 112V152C198 196 172 220 140 220C170 200 184 132 164 66Z" fill="#ab6838" />
        {/* A fringe, and a streak of grey */}
        <path
          d="M74 134C70 70 104 38 142 38C182 38 210 70 206 134C198 104 184 88 166 80C140 96 104 98 88 104C80 112 76 122 74 134Z"
          fill="#2b1540"
        />
        <path d="M168 44C188 56 198 78 200 104" stroke="#b9a8cb" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M104 48Q90 60 84 82" stroke="#5a3580" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="140" cy="94" r="5" fill="#d9311f" />
        <g className="blink">
          <ellipse cx="112" cy="134" rx="8" ry="10" fill="#2b1540" />
          <ellipse cx="168" cy="134" rx="8" ry="10" fill="#2b1540" />
          <circle cx="115" cy="130" r="2.800" fill="#fff" />
          <circle cx="171" cy="130" r="2.800" fill="#fff" />
        </g>
        <path d={face.brows} stroke="#2b1540" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M136 140Q128 164 142 166Q154 165 147 140Z" fill="#ab6838" />
        <path d={face.mouth} fill="#8e1b2b" className={talking ? 'talk' : undefined} />
        <circle cx="79" cy="168" r="6" fill="#ffc22e" />
        <circle cx="201" cy="168" r="6" fill="#ffc22e" />
      </g>
      {/* The cloth bag on her arm */}
      <path d="M22 388Q28 326 58 324Q88 326 92 388" stroke="#d3c5e2" strokeWidth="9" fill="none" />
      <path d="M30 384Q36 350 58 354Q78 346 86 384Z" fill="#3fa864" />
      <path d="M8 380H106L112 470H2Z" fill="#fff" />
      <path d="M84 380H106L112 470H88Z" fill="#cdbfdc" />
      <path d="M7 398H107L108 410H6ZM4 438H110L111 450H3Z" fill="#d9311f" />
      {bid !== undefined && (
        <>
          <path d="M206 470C214 420 222 384 226 350L262 356C262 400 262 436 258 470Z" fill="#14808a" />
          <path d="M224 356Q222 326 242 322Q264 324 262 358Z" fill="#c9854f" />
          <path d="M239 334L243 246" stroke="#8f4e26" strokeWidth="9" strokeLinecap="round" />
          <g key={bid} className="pop">
            <path d="M184 186L298 180L300 252L188 258Z" fill="#a5623a" />
            <path d="M191 193L291 188L293 245L195 250Z" fill="#fff6dc" />
            <text
              x="242"
              y="233"
              textAnchor="middle"
              fontSize="38"
              fontWeight="800"
              fill="#2b1540"
              transform="rotate(-3 242 220)"
            >
              ₹{bid}
            </text>
          </g>
          <path
            d="M230 338Q240 330 254 338M230 348Q242 341 254 348"
            stroke="#8a4e2a"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
    </svg>
  )
}

/** The customer who haggles with the player in the afternoon. */
export const Customer = (props: Props) => <Woman {...props} label="Your customer" />

const MOODS: Record<RivalState['status'], Mood> = { open: 'firm', left: 'laugh', deal: 'annoyed' }

/** The same woman at closing time, after the last kilo for her guests. */
export function Rival({ bid, status, ...rest }: Omit<Props, 'mood'> & Pick<RivalState, 'status'> & { bid: number }) {
  return <Woman {...rest} mood={MOODS[status]} bid={bid} label={`Another customer, offering ${bid} rupees`} />
}
