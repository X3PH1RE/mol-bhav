const INK = '#2B1540'

/** A tomato against its price, on a tarazu. In a 64 by 64 box, without the background of the app icon. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 13V53M13 18L51 9" strokeWidth="5" />
        <path d="M3 42L13 18L23 42M41 31L51 9L61 31" strokeWidth="2.4" />
      </g>
      <path d="M20 56A12 7 0 0 1 44 56Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="32" cy="13" r="4.5" fill={INK} />
      <g transform="translate(13 34) scale(.46)">
        <path d="M0-15C8-20 21-15 20 2C19 15 9 19 0 18C-9 19-19 15-20 2C-21-15-8-20 0-15Z" fill="#D9311F" />
        <path d="M13-15C19-12 21-5 20 2C19 15 9 19 0 18C12 14 17 0 13-15Z" fill="#A81F12" />
        <path
          d="M0-10L-11-15L-4-9L-8-2L0-6L7-1L4-9L12-14L3-14L2-22L-2-22Z"
          fill="#1B7F48"
          stroke="#1B7F48"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
      <circle cx="51" cy="25" r="8" fill="#fff" />
      <path
        d="M47.6 20.1H54.4M47.6 22.8H54.4M47.6 20.1H49.6C53 20.1 53 25.5 49.6 25.5H47.9L53 29.6"
        fill="none"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M2 42H24A11 7.9 0 0 1 2 42Z" />
        <path d="M40 31H62A11 7.9 0 0 1 40 31Z" />
      </g>
    </svg>
  )
}
