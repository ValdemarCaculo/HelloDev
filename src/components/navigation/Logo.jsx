import { Link } from 'react-router-dom'
import styles from './Navbar.module.css'

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className={styles.logo} aria-label="Hello Dev — início" viewTransition>
      <span className={styles.logoMark} aria-hidden>
        <svg viewBox="0 0 32 32" width="26" height="26">
          <rect width="32" height="32" rx="7" fill="var(--surface-3)" />
          <path d="M8 11l5 5-5 5" fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="16" y="19" width="8" height="2.6" rx="1.3" fill="var(--text)" className={styles.logoCursor} />
        </svg>
      </span>
      <span className={styles.logoText}>
        hello<span>_</span>dev
      </span>
    </Link>
  )
}
