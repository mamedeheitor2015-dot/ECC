export function Marca({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect x="2" y="4" width="28" height="9" rx="3" fill="currentColor" />
        <path d="M8 18c0 4-3 5-3 9M16 18c0 4-2 5-2 9M24 18c0 4-1 5-1 9" fill="none" stroke="var(--color-coral)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="leading-none font-extrabold tracking-[-0.035em]">
        <span className="block text-[1.2rem]">Climatizar</span> <span className="mt-0.5 block text-[0.8rem] font-semibold tracking-[-0.01em]">Refrigeração</span>
      </span>
    </span>
  );
}
