import type { Mood } from '@/engine/types'

const FACES: Record<Mood, { left: string; right: string; mouth: string }> = {
  firm: {
    left: 'M130 146Q146 142 164 153',
    right: 'M196 153Q214 142 230 146',
    mouth: 'M160 228Q180 224 200 228Q180 235 160 228Z',
  },
  warm: {
    left: 'M130 148Q146 134 164 143',
    right: 'M196 143Q214 134 230 148',
    mouth: 'M154 224Q180 230 206 224Q180 250 154 224Z',
  },
  laugh: {
    left: 'M130 143Q146 127 164 138',
    right: 'M196 138Q214 127 230 143',
    mouth: 'M150 221Q180 227 210 221Q202 256 180 256Q158 256 150 221Z',
  },
  annoyed: {
    left: 'M130 140Q148 144 166 158',
    right: 'M194 158Q212 144 230 140',
    mouth: 'M158 236Q180 220 202 236Q180 230 158 236Z',
  },
}

type Props = { mood?: Mood; talking?: boolean; className?: string }

export function Lakshmi({ mood = 'warm', talking = false, className }: Props) {
  const face = FACES[mood]
  return (
    <svg viewBox="0 40 360 440" className={className} role="img" aria-label="Lakshmi akka, the banana seller">
      <g className="sway">
        <circle cx="180" cy="80" r="38" fill="#1f0e30" />
        <path d="M150 62Q180 34 210 62" stroke="#5a3580" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      {/* Blouse, then the sari wrapped over one shoulder */}
      <path d="M28 480C30 340 96 284 180 284C264 284 330 340 332 480Z" fill="#1e9a58" />
      <path d="M236 292C296 312 330 360 332 480H262C262 410 254 346 236 292Z" fill="#12693b" />
      <path d="M38 400Q62 412 88 404M322 400Q298 412 272 404" stroke="#ffc22e" strokeWidth="7" fill="none" />
      <path d="M150 236H210V292Q180 322 150 292Z" fill="#a8643a" />
      <path d="M150 256Q178 282 210 258V244H150Z" fill="#8a4e2a" opacity=".55" />
      <path d="M226 286C250 292 272 302 288 316C250 372 196 430 176 480H60C96 402 168 336 226 286Z" fill="#8e2c5b" />
      <path d="M288 316C250 372 196 430 176 480H140C170 412 226 346 264 299Q278 306 288 316Z" fill="#6e1d44" />
      <path d="M226 286C168 336 96 402 60 480H74C110 408 180 344 238 290Z" fill="#ffc22e" />
      <path
        d="M112 440L124 450M136 410L148 420M162 382L174 392M190 356L202 366M218 330L230 340"
        stroke="#ffc22e"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M190 440Q206 414 224 394M206 466Q222 436 244 412" stroke="#54122f" strokeWidth="3" fill="none" />
      <path d="M150 284Q180 328 212 284" stroke="#ffc22e" strokeWidth="5" fill="none" />
      <circle cx="181" cy="311" r="8" fill="#ffc22e" />
      <circle cx="181" cy="311" r="3.500" fill="#d9311f" />

      <g className="sway">
        <ellipse cx="111" cy="182" rx="12" ry="18" fill="#b8713f" />
        <ellipse cx="249" cy="182" rx="12" ry="18" fill="#9a5733" />
        <path
          d="M114 150C114 108 146 88 180 88C214 88 246 108 246 150V186C246 236 214 268 180 268C146 268 114 236 114 186Z"
          fill="#c68048"
        />
        <path d="M206 94C232 104 246 124 246 150V186C246 236 214 268 180 268C214 248 230 170 206 94Z" fill="#ab6838" />
        <ellipse cx="136" cy="208" rx="13" ry="8" fill="#d9704a" opacity=".45" />
        <ellipse cx="224" cy="208" rx="13" ry="8" fill="#c25a3a" opacity=".45" />
        {/* Hair, parted in the middle */}
        <path
          d="M108 178C96 104 128 64 180 64C232 64 264 104 252 178C250 140 226 116 180 98C134 116 110 140 108 178Z"
          fill="#2b1540"
        />
        <path
          d="M180 66V98M150 74Q124 96 116 136M210 74Q236 96 244 136"
          stroke="#5a3580"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {/* A string of jasmine */}
        <path
          d="M136 84Q178 44 224 84"
          stroke="#fff"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray="1 14"
          fill="none"
        />
        <path
          d="M143 78Q180 46 217 78"
          stroke="#f79a6b"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="1 14"
          fill="none"
        />
        <circle cx="180" cy="130" r="7.500" fill="#d9311f" />
        <path d="M132 184Q146 191 160 185M200 185Q214 191 228 184" stroke="#96562c" strokeWidth="3" fill="none" />
        <g className="blink">
          <ellipse cx="148" cy="170" rx="9" ry="11" fill="#2b1540" />
          <ellipse cx="212" cy="170" rx="9" ry="11" fill="#2b1540" />
          <circle cx="145" cy="166" r="3" fill="#fff" />
          <circle cx="209" cy="166" r="3" fill="#fff" />
          <path
            d="M137 164L129 158M223 164L231 158"
            stroke="#2b1540"
            strokeWidth="4.500"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        <path d={face.left} stroke="#2b1540" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d={face.right} stroke="#2b1540" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M174 176Q167 202 181 204Q194 203 186 176Z" fill="#ab6838" />
        <circle cx="168" cy="200" r="3.500" fill="#ffc22e" />
        <path d={face.mouth} fill="#8e1b2b" className={talking ? 'talk' : undefined} />
        <path d="M111 200V212M249 200V212" stroke="#ffc22e" strokeWidth="4" />
        <circle cx="111" cy="219" r="8" fill="#ffc22e" />
        <circle cx="249" cy="219" r="8" fill="#ffc22e" />
      </g>
    </svg>
  )
}
