import { Link } from 'react-router-dom'

export function LogoMark({ size = 26 }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden className="flex-none">
      <rect width="28" height="28" rx="7" fill="var(--primary)" />
      <path d="M9.5 7v14M9.5 15c0-2.2 1.6-3.6 3.7-3.6s3.6 1.4 3.6 3.6v6" fill="none" stroke="var(--primary-foreground)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="20.6" cy="19.8" r="1.7" fill="var(--primary-foreground)" />
    </svg>
  )
}

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="inline-flex h-11 items-center gap-2" aria-label="Hello Dev, início" viewTransition>
      <LogoMark />
      <span className="text-[16px] font-semibold tracking-[-0.01em]">Hello Dev</span>
    </Link>
  )
}
