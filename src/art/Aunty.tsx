import { useId } from 'react'

type Props = { talking?: boolean; background?: string; className?: string }

export function Aunty({ talking = false, background = '#2467E8', className }: Props) {
  const clip = useId()
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Sunita aunty">
      <clipPath id={clip}>
        <circle cx="100" cy="100" r="100" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="200" height="200" fill={background} />
        <g className="sway">
          <circle cx="148" cy="60" r="28" fill="#2B1540" />
          <path
            d="M126 40 Q150 22 172 46"
            stroke="#FFFFFF"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="1 13"
            fill="none"
          />
          <path d="M18 200 C22 168 60 160 100 160 C140 160 178 168 182 200Z" fill="#1E9A58" />
          <path d="M44 200 C58 172 92 162 132 162 L160 170 C120 172 90 184 78 200Z" fill="#FFC22E" />
          <path d="M84 140 H116 V166 Q100 178 84 166Z" fill="#B06C40" />
          <path
            d="M50 96 C48 50 74 32 100 32 C128 32 152 50 150 96 C150 132 128 158 100 158 C72 158 50 132 50 96Z"
            fill="#D08D5C"
          />
          <path d="M130 44 C146 58 151 76 150 96 C150 132 128 158 100 158 C126 146 138 100 130 44Z" fill="#BB7848" />
          <path
            d="M46 104 C38 50 66 22 102 22 C140 22 162 52 154 104 C148 74 128 56 100 50 C72 56 52 74 46 104Z"
            fill="#2B1540"
          />
          <circle cx="100" cy="68" r="6" fill="#D9311F" />
          <g className="blink">
            <circle cx="78" cy="98" r="6.5" fill="#2B1540" />
            <circle cx="122" cy="98" r="6.5" fill="#2B1540" />
          </g>
          <circle cx="78" cy="98" r="19" fill="#FFFFFF" fillOpacity=".22" stroke="#2B1540" strokeWidth="4" />
          <circle cx="122" cy="98" r="19" fill="#FFFFFF" fillOpacity=".22" stroke="#2B1540" strokeWidth="4" />
          <path d="M97 97 H103" stroke="#2B1540" strokeWidth="4" />
          <path d="M96 108 Q94 122 104 121" stroke="#9A5733" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M84 138 Q100 154 116 138 Q100 146 84 138Z" fill="#8E1B2B" className={talking ? 'talk' : undefined} />
          <circle cx="49" cy="124" r="7" fill="#FFC22E" />
          <circle cx="151" cy="124" r="7" fill="#FFC22E" />
        </g>
      </g>
    </svg>
  )
}
