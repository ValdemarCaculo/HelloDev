import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Flame, Menu, Moon, Sun, Zap } from 'lucide-react'
import Logo from './Logo'
import { Avatar, Button, IconButton, Tooltip } from '../ui'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '../ui/sheet'
import { useProgress } from '../../context/ProgressContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cn } from '@/lib/utils'
import { NAV_SECTIONS, SECTIONS } from '../../data/sections'

// Cada ligação mostra o ícone da secção; a ativa ganha a cor da secção e um fundo
function NavLinks() {
  return (
    <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
      {NAV_SECTIONS.map(({ to, label, Icon, tone }) => (
        <NavLink
          key={to}
          to={to}
          viewTransition
          className={cn(
            tone,
            'group inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-[current=page]:bg-[color-mix(in_oklab,var(--tone)_13%,transparent)] aria-[current=page]:text-foreground',
          )}
        >
          <Icon className="size-4 transition-colors group-hover:text-(--tone) group-aria-[current=page]:text-(--tone)" aria-hidden />
          {label}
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
  const location = useLocation()
  const hasProgress = state.xp > 0 || Object.keys(state.enrolled).length > 0

  useEffect(() => setOpen(false), [location.pathname])

  return (
    <header className="sticky top-0 z-50 h-(--nav-h) border-b bg-(--nav-bg) backdrop-blur-md backdrop-saturate-150">
      <div className="wrap flex h-full items-center gap-4 lg:gap-8">
        <Logo />
        <NavLinks />
        <div className="ml-auto flex items-center gap-1.5">
          <IconButton label={nextTheme === 'light' ? 'Mudar para modo claro' : 'Mudar para modo escuro'} side="bottom" onClick={() => updatePrefs({ theme: nextTheme })}>
            {theme === 'light' ? <Moon className="size-[17px]" aria-hidden /> : <Sun className="size-[17px]" aria-hidden />}
          </IconButton>
          {hasProgress ? (
            <>
              <Tooltip text={`${stats.streak} dia${stats.streak === 1 ? '' : 's'} seguidos`} side="bottom">
                <span
                  className={cn('hidden h-9 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[13px] max-md:sm:inline-flex lg:inline-flex', stats.streak > 0 ? 'border-coral-line bg-coral-soft text-coral' : 'text-muted-foreground')}
                  tabIndex={0}
                  aria-label={`Sequência: ${stats.streak} dias`}
                >
                  <Flame className="size-3.5" aria-hidden /> {stats.streak}
                </span>
              </Tooltip>
              <Tooltip text={`Nível ${stats.level}`} side="bottom">
                <span className="hidden h-9 items-center gap-1.5 rounded-lg border border-brand-line bg-brand-soft px-2.5 font-mono text-[13px] text-brand max-md:sm:inline-flex lg:inline-flex" tabIndex={0} aria-label={`${state.xp} XP`}>
                  <Zap className="size-3.5" aria-hidden />
                  <span className="tabular-nums">{state.xp.toLocaleString('pt-PT')}</span>
                </span>
              </Tooltip>
              <NavLink to="/perfil" className="ml-1 grid size-10 place-items-center rounded-full" aria-label="O meu perfil" viewTransition>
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
              <nav aria-label="Menu móvel" className="flex flex-col px-2 py-3">
                {[...NAV_SECTIONS, SECTIONS.profile].map(({ to, label, Icon, tone }) => (
                  <NavLink key={to} to={to} className={cn(tone, 'flex min-h-14 items-center gap-3 rounded-lg px-3 text-[17px] font-medium hover:bg-accent aria-[current=page]:bg-[color-mix(in_oklab,var(--tone)_13%,transparent)]')}>
                    <span className="icon-tile size-9">
                      <Icon className="size-[18px]" aria-hidden />
                    </span>
                    {label}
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
