/** One ripe tomato, in a 40 by 40 box. */
export function Tomato({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <g transform="translate(20 21) scale(.85)">
        <path d="M0-15C8-20 21-15 20 2C19 15 9 19 0 18C-9 19-19 15-20 2C-21-15-8-20 0-15Z" fill="#DE3423" />
        <path d="M13-15C19-12 21-5 20 2C19 15 9 19 0 18C-6 18.5-11 17-14 14C2 16 16 6 13-15Z" fill="#A81F12" />
        <path d="M-14-3C-14-8-11-11-7-12" stroke="#FF9A85" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M0-12L-10-15L-4-9L-8-2L0-7L6-1L4-9L12-13L3-13L2-20L-1-20Z" fill="#1B7F48" />
      </g>
    </svg>
  )
}
