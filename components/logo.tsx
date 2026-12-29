export function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
      <svg viewBox="0 0 28 28" className="size-7 text-primary" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round">
          <path d="M3 9h22M3 19h2M14 19h11" />
          <path d="M9 3v0M9 15v10M19 3v0M19 14v0M19 24v1" />
        </g>
      </svg>
      Taskloom
    </span>
  );
}
