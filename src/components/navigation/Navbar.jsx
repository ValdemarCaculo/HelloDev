import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Flame, Menu, Moon, Sun, X, Zap } from 'lucide-react'
import Logo from './Logo'
import { Avatar, Button, IconButton, Tooltip } from '../ui'
import { useProgress } from '../../context/ProgressContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import styles from './Navbar.module.css'

const LINKS = [
  { to: '/cursos', label: 'Cursos' },
  { to: '/trilhas', label: 'Trilhas' },
  { to: '/desafios', label: 'Desafios' },
  { to: '/painel', label: 'Painel' },
]

export default function Navbar() {
  const { state, stats, updatePrefs } = useProgress()
  const systemLight = useMediaQuery('(prefers-color-scheme: light)')
  const theme = state.prefs.theme === 'system' ? (systemLight ? 'light' : 'dark') : state.prefs.theme
  const nextTheme = theme === 'light' ? 'dark' : 'light'
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const hasProgress = state.xp > 0 || Object.keys(state.enrolled).length > 0

  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={styles.nav} data-scrolled={scrolled || undefined}>
      <div className={`wrap ${styles.inner}`}>
        <Logo />
        <nav aria-label="Principal" className={styles.links}>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={styles.link} viewTransition>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.right}>
          <IconButton label={nextTheme === 'light' ? 'Mudar para modo claro' : 'Mudar para modo escuro'} side="bottom" className={styles.themeBtn} onClick={() => updatePrefs({ theme: nextTheme })}>
            {theme === 'light' ? <Moon size={17} aria-hidden /> : <Sun size={17} aria-hidden />}
          </IconButton>
          {hasProgress ? (
            <>
              <Tooltip text={`${stats.streak} dia${stats.streak === 1 ? '' : 's'} seguidos`} side="bottom">
                <span className={styles.stat} tabIndex={0} aria-label={`Sequência: ${stats.streak} dias`} data-on={stats.streak > 0 || undefined}>
                  <Flame size={14} aria-hidden /> {stats.streak}
                </span>
              </Tooltip>
              <Tooltip text={`Nível ${stats.level}`} side="bottom">
                <span className={styles.stat} tabIndex={0} aria-label={`${state.xp} XP`}>
                  <Zap size={14} aria-hidden /> {state.xp}
                </span>
              </Tooltip>
              <NavLink to="/perfil" className={styles.avatarLink} aria-label="O meu perfil" viewTransition>
                <Avatar name={state.user.name || 'Estudante'} color={state.user.avatar} size={30} />
              </NavLink>
            </>
          ) : (
            <Button to="/cursos/logica-programacao" variant="primary" size="sm" className={styles.cta}>
              Começar grátis
            </Button>
          )}
          <button type="button" className={styles.burger} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className={styles.mobileMenu}>
          <nav aria-label="Menu móvel">
            {LINKS.map((l, i) => (
              <NavLink key={l.to} to={l.to} className={styles.mobileLink} style={{ animationDelay: `${i * 40}ms` }}>
                <span className="label">0{i + 1}</span>
                {l.label}
              </NavLink>
            ))}
            <NavLink to="/perfil" className={styles.mobileLink} style={{ animationDelay: '160ms' }}>
              <span className="label">05</span>
              Perfil
            </NavLink>
          </nav>
          {!hasProgress && (
            <Button to="/cursos/logica-programacao" variant="primary" size="lg" block>
              Começar a primeira aula
            </Button>
          )}
        </div>
      )}
    </header>
  )
}
