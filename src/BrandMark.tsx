// KantoVault brand mark — airflow swirl (heat pumps) + sparkle (beauty tech).
export function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g fill="none" stroke="#C9922B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 27 H34 a7 7 0 1 0 -7 -7" />
        <path d="M9 37 H44 a7.5 7.5 0 1 1 -7.5 7.5" />
        <path d="M9 47 H24" opacity="0.7" />
      </g>
      <path
        d="M52 4.5 L54.2 10.3 L60 12.5 L54.2 14.7 L52 20.5 L49.8 14.7 L44 12.5 L49.8 10.3 Z"
        fill="#E5B85B"
      />
      <circle cx="58" cy="24" r="2.2" fill="#E5B85B" opacity="0.8" />
    </svg>
  );
}

export default BrandMark;
