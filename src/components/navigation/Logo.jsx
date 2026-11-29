import { Link } from 'react-router-dom'

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="group inline-flex h-11 items-center gap-2.5" aria-label="Hello Dev — início" viewTransition>
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden className="flex-none">
        <rect width="32" height="32" rx="6" fill="var(--surface-3)" />
        <path d="M8 11l5 5-5 5" fill="none" stroke="var(--brand)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="16" y="19" width="8" height="2.6" rx="1.3" fill="var(--foreground)" className="animate-[blink_1.1s_steps(1)_infinite] motion-reduce:animate-none" />
      </svg>
      <span className="font-mono text-[15px] font-semibold tracking-tight">
        hello<span className="text-brand">_</span>dev
      </span>
    </Link>
  )
}
