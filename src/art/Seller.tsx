import type { Mood } from '@/engine/types'

const FACES: Record<Mood, { left: string; right: string; mouth: string }> = {
  firm: {
    left: 'M130 140 Q147 142 164 154',
    right: 'M196 154 Q213 142 230 140',
    mouth: 'M156 228 Q180 236 204 228 Q180 242 156 228Z',
  },
  warm: {
    left: 'M132 148 Q147 134 162 138',
    right: 'M198 138 Q213 134 228 148',
    mouth: 'M154 226 Q180 246 206 226 Q180 236 154 226Z',
  },
  laugh: {
    left: 'M132 142 Q147 128 162 138',
    right: 'M198 138 Q213 128 228 142',
    mouth: 'M148 224 Q180 262 212 224 Q180 232 148 224Z',
  },
  annoyed: {
    left: 'M130 136 Q147 144 166 160',
    right: 'M194 160 Q213 144 230 136',
    mouth: 'M156 236 Q180 224 204 236 Q180 232 156 236Z',
  },
}

type Props = { mood?: Mood; talking?: boolean; className?: string }

export function Seller({ mood = 'warm', talking = false, className }: Props) {
  const face = FACES[mood]
  return (
    <svg viewBox="0 40 360 440" className={className} role="img" aria-label="Manju anna, the tomato seller">
      <path d="M24 480 C28 330 96 276 180 276 C264 276 332 330 336 480Z" fill="#FFFFFF" />
      <path d="M214 278 C290 288 332 340 336 480 L252 480 C256 400 246 330 214 278Z" fill="#E3D8EE" />
      <path d="M150 230 H210 V282 Q180 306 150 282Z" fill="#8A4A2B" />
      <path d="M146 276 L180 318 L214 276 L226 284 L190 340 H170 L134 284Z" fill="#E3D8EE" />
      <path d="M180 318V480" stroke="#CDBFDC" strokeWidth="3" />
      <circle cx="188" cy="344" r="4" fill="#B9A8CB" />
      <circle cx="188" cy="386" r="4" fill="#B9A8CB" />
      <circle cx="188" cy="428" r="4" fill="#B9A8CB" />
      <path d="M226 366H284V424Q255 436 226 424Z" fill="#D3C5E2" />
      <path d="M226 366H284V376H226Z" fill="#BCABD0" />
      <path d="M236 350h24v16h-24Z" fill="#7FB58A" />
      <path d="M241 346h24v20h-24Z" fill="#A6D3AE" />
      <path d="M272 344v24" stroke="#2467E8" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M38 420Q52 400 50 372M318 420Q304 404 306 380M150 330Q146 380 154 430"
        stroke="#CDBFDC"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M70 304 C92 286 112 280 132 278 L122 480 H62Z" fill="#D9311F" />
      <path
        d="M80 298 L74 480 M100 288 L94 480 M118 282 L110 480 M66 340 H128 M64 380 H126 M63 420 H124"
        stroke="#FFFFFF"
        strokeWidth="4"
        fill="none"
      />
      <path d="M108 281L132 278L122 480H102Z" fill="#A81F12" opacity=".55" />
      <path d="M62 460H124" stroke="#FFFFFF" strokeWidth="4" />
      <g className="sway">
        <ellipse cx="108" cy="178" rx="15" ry="21" fill="#A8613A" />
        <ellipse cx="252" cy="178" rx="15" ry="21" fill="#8A4A2B" />
        <path d="M112 130 H248 V188 C248 232 218 262 180 262 C142 262 112 232 112 188Z" fill="#B56C42" />
        <path d="M216 130 H248 V188 C248 232 218 262 180 262 C212 244 224 200 216 130Z" fill="#9A5733" />
        <path
          d="M128 232l2 5M138 242l2 5M150 249l1 5M164 253v5M196 253v5M210 249l-1 5M222 242l-2 5M232 232l-2 5M145 237l1 4M215 237l-1 4M180 250v5"
          stroke="#5A2E18"
          strokeWidth="2.500"
          strokeLinecap="round"
          opacity=".55"
        />
        <path
          d="M132 181Q146 189 160 183M200 183Q214 189 228 181"
          stroke="#8A4A2B"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M120 190Q124 204 121 214" stroke="#D48D60" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path
          d="M103 170Q111 178 104 190M257 170Q249 178 256 190"
          stroke="#6E3719"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path d={face.mouth} fill="#5A1420" className={talking ? 'talk' : undefined} />
        <path
          d="M180 206 C166 192 136 198 122 220 C140 230 166 228 180 218 C194 228 220 230 238 220 C224 198 194 192 180 206Z"
          fill="#2B1540"
        />
        <path d="M172 170 Q164 200 180 202 Q196 200 188 170Z" fill="#9A5733" />
        <g className="blink">
          <ellipse cx="148" cy="166" rx="9" ry="11" fill="#2B1540" />
          <ellipse cx="212" cy="166" rx="9" ry="11" fill="#2B1540" />
          <circle cx="145" cy="162" r="3" fill="#FFFFFF" />
          <circle cx="209" cy="162" r="3" fill="#FFFFFF" />
        </g>
        <path d={face.left} stroke="#2B1540" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d={face.right} stroke="#2B1540" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M98 138 C88 84 130 50 184 50 C240 50 272 88 262 138 C220 118 140 118 98 138Z" fill="#FFFFFF" />
        <path d="M102 112 C140 78 214 74 262 112 L264 126 C214 96 142 98 98 130Z" fill="#D9311F" />
        <path d="M126 70 C164 54 214 56 240 78 L250 90 C212 68 156 66 114 86Z" fill="#D9311F" />
        <path d="M246 74 C280 62 290 92 262 104Z" fill="#FFFFFF" />
        <path
          d="M104 118C142 88 214 86 262 116M118 92C156 66 214 64 252 90M134 68C160 54 204 52 232 66"
          stroke="#CDBFDC"
          strokeWidth="2.500"
          fill="none"
        />
        <path
          d="M222 56C256 62 272 92 263 136C250 128 240 124 228 122C242 98 238 72 222 56Z"
          fill="#2B1540"
          opacity=".16"
        />
        <path d="M252 82Q266 78 276 88" stroke="#CDBFDC" strokeWidth="2.500" fill="none" />
      </g>
    </svg>
  )
}
