export function Arrow({ className = "w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 10" fill="none" className={className} aria-hidden="true">
      <path d="M0 5h24.5M20 .8 24.5 5 20 9.2" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
