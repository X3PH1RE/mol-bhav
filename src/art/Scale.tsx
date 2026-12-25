import styles from './Scale.module.css'

const STEEPEST = 11
const BEAM = 126

type Props = {
  price: number
  ask: number
  fair: number
  goods?: 'tomatoes' | 'bananas'
  /** Ripe spots, which appear once Lakshmi akka admits the bananas will not last. */
  spotted?: boolean
  className?: string
}

const Tomatoes = () => (
  <>
    <g transform="translate(34 106) rotate(-12) scale(0.9)">
      <path d="M0-15C8-20 21-15 20 2C19 15 9 19 0 18C-9 19-19 15-20 2C-21-15-8-20 0-15Z" fill="#DE3423" />
      <path d="M13-15C19-12 21-5 20 2C19 15 9 19 0 18C-6 18.500-11 17-14 14C2 16 16 6 13-15Z" fill="#A81F12" />
      <path d="M-14-3C-14-8-11-11-7-12" stroke="#FF9A85" strokeWidth="3.500" strokeLinecap="round" fill="none" />
      <path d="M0-12L-10-15L-4-9L-8-2L0-7L6-1L4-9L12-13L3-13L2-20L-1-20Z" fill="#1B7F48" />
    </g>
    <g transform="translate(74 106) rotate(16) scale(0.9)">
      <path d="M0-15C8-20 21-15 20 2C19 15 9 19 0 18C-9 19-19 15-20 2C-21-15-8-20 0-15Z" fill="#D02C1C" />
      <path d="M13-15C19-12 21-5 20 2C19 15 9 19 0 18C-6 18.500-11 17-14 14C2 16 16 6 13-15Z" fill="#A81F12" />
      <path d="M-14-3C-14-8-11-11-7-12" stroke="#FF9A85" strokeWidth="3.500" strokeLinecap="round" fill="none" />
      <path d="M0-12L-10-15L-4-9L-8-2L0-7L6-1L4-9L12-13L3-13L2-20L-1-20Z" fill="#1B7F48" />
    </g>
    <g transform="translate(54 88) rotate(4) scale(0.9)">
      <path d="M0-15C8-20 21-15 20 2C19 15 9 19 0 18C-9 19-19 15-20 2C-21-15-8-20 0-15Z" fill="#E8422F" />
      <path d="M13-15C19-12 21-5 20 2C19 15 9 19 0 18C-6 18.500-11 17-14 14C2 16 16 6 13-15Z" fill="#A81F12" />
      <path d="M-14-3C-14-8-11-11-7-12" stroke="#FF9A85" strokeWidth="3.500" strokeLinecap="round" fill="none" />
      <path d="M0-12L-10-15L-4-9L-8-2L0-7L6-1L4-9L12-13L3-13L2-20L-1-20Z" fill="#1B7F48" />
    </g>
  </>
)

const Bananas = ({ spotted }: { spotted?: boolean }) => (
  <g strokeLinejoin="round">
    {[
      { at: 'translate(0 0)', fill: '#ffcb2e' },
      { at: 'translate(2 -14) rotate(-5 54 110)', fill: '#ffd95e' },
      { at: 'translate(5 -28) rotate(-10 54 110)', fill: '#ffcb2e' },
    ].map(({ at, fill }) => (
      <g key={at} transform={at}>
        <path
          d="M12 97C20 122 58 136 89 111L93 101L85 100C64 113 38 108 23 91L16 90Z"
          fill={fill}
          stroke="#db9a0b"
          strokeWidth="1.500"
        />
        <path d="M14 100C24 122 60 133 89 110C64 122 34 119 14 100Z" fill="#db9a0b" />
        <path d="M84 100L87 91L94 93L93 102Z" fill="#7c952a" />
        <path d="M12 97L16 90L20 92L16 100Z" fill="#5c3413" />
        {spotted && (
          <g className="pop" fill="#7a4418">
            <ellipse cx="36" cy="109" rx="4" ry="2.500" />
            <ellipse cx="52" cy="113" rx="5" ry="2.500" />
            <ellipse cx="68" cy="110" rx="3" ry="2" />
          </g>
        )}
      </g>
    ))}
  </g>
)

/** The price side sinks when the price is heavy, and the beam is level once it is fair. */
export function Scale({ price, ask, fair, goods = 'tomatoes', spotted, className }: Props) {
  const tilt = Math.max(-STEEPEST, Math.min(STEEPEST, (9 * (price - fair)) / (ask - fair)))
  const drop = Math.round(BEAM * Math.sin((tilt * Math.PI) / 180))
  return (
    <svg
      viewBox="0 0 360 230"
      className={className}
      role="img"
      aria-label={`Weighing scale: a kilo on one side, ${price} rupees on the other`}
    >
      <path d="M116 228Q118 214 146 212Q170 208 171 186V60H189V186Q190 208 214 212Q242 214 244 228Z" fill="#E8A317" />
      <path d="M181 60H189V186Q190 208 214 212Q242 214 244 228H196Q184 206 181 180Z" fill="#A86C05" />
      <path d="M175 66V184Q174 206 152 215" stroke="#FFE08A" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M165 84H195V92H165ZM167 176H193V184H167Z" fill="#FFC22E" />
      <path d="M182 84H195V92H182ZM182 176H193V184H182Z" fill="#B97A08" />
      <circle cx="180" cy="132" r="12" fill="#B97A08" />
      <circle cx="180" cy="132" r="8" fill="#FFC22E" />
      <path d="M180 126v12M174 132h12" stroke="#A86C05" strokeWidth="2" />
      <path d="M124 222H236" stroke="#A86C05" strokeWidth="2" />
      <g className={styles.moving} style={{ transform: `translateY(${-drop}px)` }}>
        <path
          d="M54 44L10 126M54 44L98 126M54 44V84"
          stroke="#7A4E05"
          strokeWidth="3.500"
          strokeDasharray="6 2.500"
          fill="none"
        />
        <circle cx="54" cy="46" r="5" fill="none" stroke="#7A4E05" strokeWidth="3" />
        {goods === 'tomatoes' ? <Tomatoes /> : <Bananas spotted={spotted} />}
        <path d="M4 126H104Q98 156 54 156Q10 156 4 126Z" fill="#E8A317" />
        <path d="M70 126H104Q98 156 54 156Q82 148 70 126Z" fill="#A86C05" />
        <path d="M14 134Q20 148 40 152" stroke="#FFE08A" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M0 122H108V129H0Z" fill="#FFC22E" />
        <path d="M66 122H108V129H66Z" fill="#B97A08" />
      </g>
      <g className={styles.moving} style={{ transform: `translateY(${drop}px)` }}>
        <path
          d="M306 44L262 126M306 44L350 126M306 44V66"
          stroke="#7A4E05"
          strokeWidth="3.500"
          strokeDasharray="6 2.500"
          fill="none"
        />
        <circle cx="306" cy="46" r="5" fill="none" stroke="#7A4E05" strokeWidth="3" />
        <path d="M260 62H352V126H260Z" fill="#8A5426" />
        <path d="M260 62H352V66H260ZM260 62H264V126H260Z" fill="#C58A4E" />
        <path d="M268 70H344V122H268Z" fill="#2B1540" />
        <path
          d="M274 80Q296 74 318 82M286 117Q310 112 338 116"
          stroke="#4A2A6B"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M264 66l4 4M348 66l-4 4" stroke="#5C3413" strokeWidth="2" />
        <text x="306" y="109" textAnchor="middle" fontSize="34" fontWeight="800" fill="#FFFFFF">
          ₹{price}
        </text>
        <path d="M256 126H356Q350 156 306 156Q262 156 256 126Z" fill="#E8A317" />
        <path d="M322 126H356Q350 156 306 156Q334 148 322 126Z" fill="#A86C05" />
        <path d="M266 134Q272 148 292 152" stroke="#FFE08A" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M252 122H360V129H252Z" fill="#FFC22E" />
        <path d="M318 122H360V129H318Z" fill="#B97A08" />
      </g>
      <g className={styles.moving} style={{ transformOrigin: '180px 41px', transform: `rotate(${tilt}deg)` }}>
        <path
          d="M46 41C60 32 74 38 96 36C130 34 150 30 180 30C210 30 230 34 264 36C286 38 300 32 314 41C300 50 286 45 264 47C230 48 210 52 180 52C150 52 130 48 96 47C74 45 60 50 46 41Z"
          fill="#FFC22E"
        />
        <path
          d="M46 41C60 50 74 45 96 47C130 48 150 52 180 52C210 52 230 48 264 47C286 45 300 50 314 41C286 42 230 43 180 43C130 43 74 42 46 41Z"
          fill="#B97A08"
        />
        <path d="M92 37V46M268 37V46" stroke="#A86C05" strokeWidth="3" />
      </g>
      <circle cx="180" cy="41" r="13" fill="#B97A08" />
      <circle cx="180" cy="41" r="9" fill="#FFC22E" />
      <circle cx="177" cy="38" r="3" fill="#FFF0B8" />
    </svg>
  )
}
