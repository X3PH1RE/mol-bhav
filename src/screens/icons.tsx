export const Mic = () => (
  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6">
    <rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="#fff" />
    <path d="M5 11 a7 7 0 0 0 14 0 M12 18 v3.5" strokeLinecap="round" />
  </svg>
)

export const Speaker = () => (
  <svg
    aria-hidden="true"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
  >
    <path d="M4 9.500H8L13 5V19L8 14.500H4Z" fill="currentColor" strokeLinejoin="round" />
    <path d="M16.500 9Q18.500 12 16.500 15M19.500 6.500Q23 12 19.500 17.500" strokeLinecap="round" />
  </svg>
)

export const EmptyBattery = ({ className }: { className?: string }) => (
  <svg role="img" aria-label="Battery empty" viewBox="0 0 96 52" className={className}>
    <rect x="3" y="3" width="78" height="46" rx="10" fill="none" stroke="currentColor" strokeWidth="6" />
    <rect x="85" y="16" width="8" height="20" rx="3" fill="currentColor" />
    <rect x="12" y="12" width="9" height="28" rx="2" fill="#ef4130" />
  </svg>
)
