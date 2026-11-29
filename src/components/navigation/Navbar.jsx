import { useEffect, useState } from 'react'
import { useSlidingPill } from '../../hooks/useSlidingPill'
import { NavLink, useLocation } from 'react-router-dom'
import { Flame, Menu, Moon, Sun, Zap } from 'lucide-react'
import Logo from './Logo'
import { Avatar, Button, IconButton, Tooltip } from '../ui'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '../ui/sheet'
import Counter from '../reactbits/Counter'
import { useProgress } from '../../context/ProgressContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useShown } from '../../hooks/useShown'
import { cn } from '@/lib/utils'

const LINKS = [
  { to: '/cursos', label: 'Cursos' },
  { to: '/trilhas', label: 'Trilhas' },
  { to: '/desafios', label: 'Desafios' },
  { to: '/painel', label: 'Painel' },
]

/* Pílula que desliza para o link ativo: receita "Tabs sliding" do transitions.dev */
function NavPills() {
  const { pathname } = useLocation()
  const { bar, pill } = useSlidingPill('a[aria-current="page"]', [pathname])
  return (
    <nav aria-label="Principal" ref={bar} className="t-tabs hidden rounded-md! bg-transparent! md:inline-flex!">
      <span ref={pill} className="t-tabs-pill h-[34px]! rounded-[5px]! opacity-0" aria-hidden />
      {LINKS.map((l) => (
        <NavLink key={l.to} to={l.to} viewTransition className="t-tab inline-flex h-[34px]! items-center rounded-[5px]! px-3.5! text-sm font-medium">
          {l.label}
        </NavLink>
      ))}
    </nav>
  )
}

export default function Navbar() {
  const { state, stats, updatePrefs } = useProgress()
  const systemLight = useMediaQuery('(prefers-color-scheme: light)')
  const theme = state.prefs.theme === 'system' ? (systemLight ? 'light' : 'dark') : state.prefs.theme
  const nextTheme = theme === 'light' ? 'dark' : 'light'
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const hasProgress = state.xp > 0 || Object.keys(state.enrolled).length > 0
  const menuShown = useShown([open])

  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 h-(--nav-h) border-b border-transparent backdrop-blur-md transition-[border-color,background-color] duration-(--duration-fast)',
        scrolled ? 'border-border bg-(--nav-bg)' : 'bg-background/40',
      )}
    >
      <div className="wrap grid h-full grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="justify-self-start">
          <Logo />
        </div>
        <NavPills />
        <div className="col-start-3 flex items-center gap-1.5 justify-self-end">
          <IconButton label={nextTheme === 'light' ? 'Mudar para modo claro' : 'Mudar para modo escuro'} side="bottom" onClick={() => updatePrefs({ theme: nextTheme })}>
            {theme === 'light' ? <Moon className="size-[17px]" aria-hidden /> : <Sun className="size-[17px]" aria-hidden />}
          </IconButton>
          {hasProgress ? (
            <>
              <Tooltip text={`${stats.streak} dia${stats.streak === 1 ? '' : 's'} seguidos`} side="bottom">
                <span
                  className={cn('hidden h-9 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[13px] sm:inline-flex', stats.streak > 0 ? 'text-warning' : 'text-muted-foreground')}
                  tabIndex={0}
                  aria-label={`Sequência: ${stats.streak} dias`}
                >
                  <Flame className="size-3.5" aria-hidden /> {stats.streak}
                </span>
              </Tooltip>
              <Tooltip text={`Nível ${stats.level}`} side="bottom">
                <span className="hidden h-9 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[13px] text-brand sm:inline-flex" tabIndex={0} aria-label={`${state.xp} XP`}>
                  <Zap className="size-3.5" aria-hidden />
                  <Counter value={state.xp} fontSize={13} locale="pt-PT" intro={false} />
                </span>
              </Tooltip>
              <NavLink to="/perfil" className="ml-1 grid size-10 place-items-center rounded-full transition-transform hover:-translate-y-px" aria-label="O meu perfil" viewTransition>
                <Avatar name={state.user.name || 'Estudante'} color={state.user.avatar} size={30} />
              </NavLink>
            </>
          ) : (
            <Button to="/cursos/logica-programacao" variant="primary" size="sm" className="hidden sm:inline-flex">
              Começar a primeira aula
            </Button>
          )}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button type="button" className="grid size-11 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground md:hidden" aria-label={open ? 'Fechar menu' : 'Abrir menu'}>
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full gap-0 border-l bg-background p-0 sm:max-w-sm">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Navegação principal</SheetDescription>
              <div className="flex h-(--nav-h) items-center border-b px-4">
                <Logo />
              </div>
              <nav aria-label="Menu móvel" className={cn('t-stagger flex flex-col px-2 py-4', open && menuShown && 'is-shown')}>
                {[...LINKS, { to: '/perfil', label: 'Perfil' }].map((l, i) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    className="t-stagger-line flex min-h-14 items-baseline gap-4 rounded-md px-3 py-3 font-display text-2xl aria-[current=page]:text-brand"
                    style={{ transitionDelay: `calc(var(--stagger-stagger) * ${i})` }}
                  >
                    <span className="eyebrow">0{i + 1}</span>
                    {l.label}
                  </NavLink>
                ))}
              </nav>
              {!hasProgress && (
                <div className="mt-auto border-t p-4">
                  <Button to="/cursos/logica-programacao" variant="primary" size="lg" block>
                    Começar a primeira aula
                  </Button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
