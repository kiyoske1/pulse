/** PULSE logo mark: a heartbeat line. */
export function PulseMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path d="M3 17h5.5l3-7 5 13 3.5-9 2.2 3H29" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
