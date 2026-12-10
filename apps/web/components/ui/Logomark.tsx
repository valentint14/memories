/**
 * Semnul mărcii: două cadre foto suprapuse, cu un punct în cel din față (momentul prins).
 * Aceleași forme ca în `brand/memories-simbol.svg`; culorile vin din tokeni (cerneală și teracotă).
 */
export function Logomark({ className = "size-7" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`}>
      <rect x="3" y="3" width="32" height="32" stroke="currentColor" strokeWidth="3" />
      <path d="M35 13H45V45H13V35" stroke="currentColor" strokeWidth="3" strokeLinejoin="miter" />
      <circle cx="19" cy="19" r="6" className="fill-accent" />
    </svg>
  );
}
