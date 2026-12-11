import { useId } from 'react'
import { Link } from 'react-router-dom'

// Marca: o "h" de Hello e um cursor de terminal, sobre o gradiente azul → ciano
export function LogoMark({ size = 28 }) {
  const id = useId()
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden className="flex-none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3d72ff" />
          <stop offset="1" stopColor="#12b5c8" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="8" fill={`url(#${id})`} />
      <path d="M9.5 7v14M9.5 15c0-2.2 1.6-3.6 3.7-3.6s3.6 1.4 3.6 3.6v6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="19" y="18.6" width="4" height="2.4" rx="1.2" fill="#fff" />
    </svg>
  )
}

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="inline-flex h-11 items-center gap-2.5" aria-label="Hello Dev, início" viewTransition>
      <LogoMark />
      <span className="font-display text-[17px] font-semibold tracking-[-0.03em]">
        Hello <span className="text-brand">Dev</span>
      </span>
    </Link>
  )
}
