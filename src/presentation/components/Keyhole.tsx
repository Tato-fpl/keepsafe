/** Ícono de ojo de cerradura, firma visual de la app. */
export function Keyhole({ size = 18 }: { size?: number }) {
  return (
    <svg
      className="keyhole"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="4" y="9" width="16" height="12" rx="2.5" />
      <path d="M8 9V7a4 4 0 0 1 8 0v2" />
      <circle cx="12" cy="14" r="1.6" fill="currentColor" stroke="none" />
      <path d="M12 15.5v2.5" strokeLinecap="round" />
    </svg>
  );
}
