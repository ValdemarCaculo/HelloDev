import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowDownUp, ArrowRight, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { courses, LEVELS, CATEGORIES, formatDuration } from '../../data/courses'
import { authors } from '../../data/sources'
import { useProgress } from '../../context/ProgressContext'
import { courseProgress, nextLesson } from '../../utils/stats'
import { Button, Dropdown, EmptyState, Kbd, ProgressBar, Segmented } from '../../components/ui'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '../../components/ui/sheet'
import { Checkbox } from '../../components/ui/checkbox'
import { Input } from '../../components/ui/input'
import { CourseRow, LangMark, LevelMeter, SourceLabel } from '../../components/course/CourseBits'
import SpotlightCard from '../../components/reactbits/SpotlightCard'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useShown } from '../../hooks/useShown'
import { useTheme } from '../../hooks/useTheme'
import { cn } from '@/lib/utils'

const LANGS = [...new Set(courses.map((c) => c.language))]
const SOURCES = ['hellodev', 'cev', 'loiane']
const LEVEL_ORDER = { iniciante: 1, intermedio: 2, avancado: 3 }

const SORTS = [
  { value: 'recomendados', label: 'Recomendados' },
  { value: 'az', label: 'Nome (A–Z)' },
  { value: 'curtos', label: 'Mais curtos primeiro' },
  { value: 'nivel', label: 'Nível: do mais simples' },
  { value: 'progresso', label: 'Mais progresso' },
]

function toggleIn(params, key, value) {
  const list = params.getAll(key)
  const next = new URLSearchParams(params)
  next.delete(key)
  const updated = list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
  updated.forEach((v) => next.append(key, v))
  return next
}

export default function Explore() {
  useDocumentTitle('Cursos')
  const { state } = useProgress()
  const [params, setParams] = useSearchParams()
  const [sheet, setSheet] = useState(false)
  const searchRef = useRef(null)
  const shown = useShown()
  const theme = useTheme()

  const q = params.get('q') || ''
  const tab = params.get('ver') || 'todos'
  const sort = params.get('ordem') || 'recomendados'
  const langs = params.getAll('lang')
  const levels = params.getAll('nivel')
  const cats = params.getAll('cat')
  const sources = params.getAll('fonte')
  const filterCount = langs.length + levels.length + cats.length + sources.length

  const set = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'todos' || value === 'recomendados') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }
  const toggle = (key, value) => setParams(toggleIn(params, key, value), { replace: true })
  const clearAll = () => setParams(new URLSearchParams(tab !== 'todos' ? { ver: tab } : {}), { replace: true })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const withProgress = useMemo(() => courses.map((c) => ({ course: c, p: courseProgress(state, c) })), [state])

  const tabCounts = useMemo(
    () => ({
      todos: courses.length,
      destaque: courses.filter((c) => c.featured).length,
      gratuitos: courses.filter((c) => c.free).length,
      iniciados: withProgress.filter((x) => x.p.status === 'em-curso').length,
      concluidos: withProgress.filter((x) => x.p.status === 'concluido').length,
      favoritos: state.favorites.length,
    }),
    [withProgress, state.favorites],
  )

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    let list = withProgress.filter(({ course: c, p }) => {
      if (tab === 'destaque' && !c.featured) return false
      if (tab === 'gratuitos' && !c.free) return false
      if (tab === 'iniciados' && p.status !== 'em-curso') return false
      if (tab === 'concluidos' && p.status !== 'concluido') return false
      if (tab === 'favoritos' && !state.favorites.includes(c.id)) return false
      if (langs.length && !langs.includes(c.language)) return false
      if (levels.length && !levels.includes(c.level)) return false
      if (cats.length && !cats.includes(c.category)) return false
      if (sources.length && !sources.includes(c.source)) return false
      if (needle) {
        const hay = [c.title, c.tagline, c.description, c.language, ...c.skills, authors[c.source]?.name].join(' ').toLowerCase()
        if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false
      }
      return true
    })
    const by = {
      recomendados: (a, b) => Number(b.course.featured) - Number(a.course.featured) || Number(a.course.external) - Number(b.course.external) || LEVEL_ORDER[a.course.level] - LEVEL_ORDER[b.course.level],
      az: (a, b) => a.course.title.localeCompare(b.course.title, 'pt'),
      curtos: (a, b) => (a.course.duration ?? 9999) - (b.course.duration ?? 9999),
      nivel: (a, b) => LEVEL_ORDER[a.course.level] - LEVEL_ORDER[b.course.level],
      progresso: (a, b) => b.p.pct - a.p.pct,
    }
    return [...list].sort(by[sort] || by.recomendados)
  }, [withProgress, q, tab, sort, langs, levels, cats, sources, state.favorites])

  const browsing = !q && filterCount === 0 && tab === 'todos'
  const inProgress = withProgress.filter((x) => x.p.status === 'em-curso').sort((a, b) => b.p.pct - a.p.pct)[0]
  const spotlight = browsing ? inProgress || withProgress.find((x) => x.course.featured) : null
  const listed = spotlight ? results.filter((r) => r.course.id !== spotlight.course.id) : results

  const filterPanel = (
    <div className="grid gap-7">
      <FilterGroup title="Linguagem" options={LANGS.map((l) => ({ value: l, label: l, count: courses.filter((c) => c.language === l).length }))} selected={langs} onToggle={(v) => toggle('lang', v)} />
      <FilterGroup title="Nível" options={Object.entries(LEVELS).filter(([k]) => courses.some((c) => c.level === k)).map(([k, v]) => ({ value: k, label: v, count: courses.filter((c) => c.level === k).length }))} selected={levels} onToggle={(v) => toggle('nivel', v)} />
      <FilterGroup title="Categoria" options={Object.entries(CATEGORIES).map(([k, v]) => ({ value: k, label: v, count: courses.filter((c) => c.category === k).length }))} selected={cats} onToggle={(v) => toggle('cat', v)} />
      <FilterGroup title="Fonte" options={SOURCES.map((k) => ({ value: k, label: authors[k].name, count: courses.filter((c) => c.source === k).length }))} selected={sources} onToggle={(v) => toggle('fonte', v)} />
      {filterCount > 0 && (
        <Button variant="ghost" size="sm" icon={X} onClick={clearAll}>
          Limpar filtros
        </Button>
      )}
    </div>
  )

  return (
    <div className="wrap pt-12 pb-24">
      <header className={cn('t-stagger grid gap-6 border-b pb-8 lg:grid-cols-[1fr_minmax(0,440px)] lg:items-end', shown && 'is-shown')}>
        <div>
          <h1 className="t-stagger-line text-[clamp(2.2rem,1.6rem+2.4vw,3.4rem)] leading-none">Cursos</h1>
          <p className="t-stagger-line t-stagger-line--2 mt-3 max-w-[56ch] text-muted-foreground">{courses.length} cursos gratuitos — originais do Hello Dev e guias para material aberto de outros autores.</p>
        </div>
        <label className="t-stagger-line relative flex items-center" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 2)' }}>
          <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" aria-hidden />
          <span className="sr-only">Pesquisar cursos</span>
          <Input ref={searchRef} type="search" placeholder="Pesquisar por nome, linguagem ou competência" value={q} onChange={(e) => set('q', e.target.value)} className="h-12 bg-card pr-12 pl-10 text-[15px] [&::-webkit-search-cancel-button]:hidden" />
          {q ? (
            <button type="button" onClick={() => set('q', '')} aria-label="Limpar pesquisa" className="absolute right-1 grid size-10 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
              <X className="size-4" />
            </button>
          ) : (
            <Kbd className="absolute right-3">/</Kbd>
          )}
        </label>
      </header>

      <div className="sticky top-(--nav-h) z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 bg-background/85 px-4 py-4 backdrop-blur-md">
        <Segmented
          label="Estado dos cursos"
          value={tab}
          onChange={(v) => set('ver', v)}
          options={[
            { value: 'todos', label: 'Todos', count: tabCounts.todos },
            { value: 'destaque', label: 'Em destaque', count: tabCounts.destaque },
            { value: 'gratuitos', label: 'Gratuitos', count: tabCounts.gratuitos },
            { value: 'iniciados', label: 'Iniciados', count: tabCounts.iniciados },
            { value: 'concluidos', label: 'Concluídos', count: tabCounts.concluidos },
            { value: 'favoritos', label: 'Favoritos', count: tabCounts.favoritos },
          ]}
        />
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={SlidersHorizontal} className="lg:hidden" onClick={() => setSheet(true)}>
            Filtros{filterCount ? ` (${filterCount})` : ''}
          </Button>
          <Dropdown label="Ordenar" icon={ArrowDownUp} value={sort} options={SORTS} onChange={(v) => set('ordem', v)} />
        </div>
      </div>

      <div className="grid gap-10 pt-4 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:sticky lg:top-[calc(var(--nav-h)+84px)] lg:block lg:self-start" aria-label="Filtros">
          {filterPanel}
        </aside>

        <section aria-live="polite" aria-label="Resultados">
          {spotlight && <Spotlight item={spotlight} state={state} theme={theme} />}

          {!browsing && (
            <p className="mb-2 font-mono text-[13px] text-muted-foreground">
              {results.length} {results.length === 1 ? 'curso' : 'cursos'}
              {q && (
                <>
                  {' '}
                  para “<strong>{q}</strong>”
                </>
              )}
            </p>
          )}

          {results.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={tab === 'favoritos' && !q && !filterCount ? 'Ainda não tens favoritos' : tab === 'iniciados' && !q && !filterCount ? 'Ainda não começaste nenhum curso' : tab === 'concluidos' && !q && !filterCount ? 'Nenhum curso concluído ainda' : 'Nenhum curso encontrado'}
              text={
                tab === 'favoritos' && !q && !filterCount
                  ? 'Usa o coração ao lado de um curso para o guardares aqui.'
                  : tab === 'iniciados' || tab === 'concluidos'
                    ? 'Começa pela Lógica de Programação — a primeira aula demora 6 minutos.'
                    : 'Experimenta outra palavra ou remove alguns filtros.'
              }
              action={
                q || filterCount ? (
                  <Button variant="secondary" size="sm" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                    Limpar pesquisa e filtros
                  </Button>
                ) : (
                  <Button variant="primary" size="sm" to="/cursos/logica-programacao">
                    Ver Lógica de Programação
                  </Button>
                )
              }
            />
          ) : (
            <>
              {spotlight && <h2 className="eyebrow mt-12 mb-2">Todos os cursos</h2>}
              <ul className="border-t">
                {listed.map(({ course }) => (
                  <CourseRow key={course.id} course={course} />
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="right" className="w-full gap-0 bg-background sm:max-w-sm">
          <SheetHeader className="border-b p-5">
            <SheetTitle className="font-display text-xl font-medium">Filtros</SheetTitle>
            <SheetDescription className="sr-only">Filtrar cursos por linguagem, nível, categoria e fonte</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-5">{filterPanel}</div>
          <SheetFooter className="border-t p-5">
            <Button variant="primary" size="lg" block onClick={() => setSheet(false)}>
              Ver {results.length} {results.length === 1 ? 'curso' : 'cursos'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function FilterGroup({ title, options, selected, onToggle }) {
  return (
    <fieldset className="grid gap-0.5">
      <legend className="eyebrow mb-2">{title}</legend>
      {options.map((o) => (
        <label key={o.value} className={cn('flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm transition-colors hover:bg-accent/60', selected.includes(o.value) ? 'text-foreground' : 'text-muted-foreground')}>
          <Checkbox checked={selected.includes(o.value)} onCheckedChange={() => onToggle(o.value)} className="border-input data-[state=checked]:border-primary" />
          <span className="flex-1">{o.label}</span>
          <span className="font-mono text-xs text-faint">{o.count}</span>
        </label>
      ))}
    </fieldset>
  )
}

function Spotlight({ item, state, theme }) {
  const { course: c, p } = item
  const next = nextLesson(state, c)
  const resume = p.status === 'em-curso'
  return (
    <SpotlightCard theme={theme} spotlightColor={theme === 'light' ? 'rgba(11,107,203,0.14)' : 'rgba(124,200,255,0.18)'} className="grid! gap-8 rounded-xl! border! border-border! bg-card! p-6! sm:p-8! md:grid-cols-[1fr_260px]">
      <div className="grid content-start gap-4">
        <span className="eyebrow text-brand!">{resume ? 'Continua onde ficaste' : 'Em destaque'}</span>
        <div className="flex items-center gap-4">
          <LangMark language={c.language} size="lg" />
          <h2 className="text-[clamp(1.6rem,1.2rem+1.4vw,2.2rem)] leading-tight">{c.title}</h2>
        </div>
        <p className="max-w-[60ch] text-muted-foreground">{c.description}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground">
          <LevelMeter level={c.level} />
          <span>{c.lessonCount} aulas</span>
          <span>{c.exerciseCount} exercícios</span>
          <span>{formatDuration(c.duration)}</span>
          <SourceLabel source={c.source} />
        </div>
      </div>
      <div className="grid content-end gap-3 border-t pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
        {resume ? (
          <>
            <div className="flex items-baseline justify-between text-[13px] text-muted-foreground">
              <span>
                {p.done} de {p.total} aulas
              </span>
              <strong className="font-display text-2xl font-medium text-foreground">{p.pct}%</strong>
            </div>
            <ProgressBar value={p.pct} label={`Progresso em ${c.title}`} />
            {next && (
              <p className="text-[13px] text-muted-foreground">
                A seguir: <strong className="font-medium text-foreground">{next.title}</strong>
              </p>
            )}
            <Button to={next ? `/aprender/${c.id}/${next.id}` : `/cursos/${c.id}`} variant="primary" iconRight={ArrowRight} block>
              Continuar
            </Button>
          </>
        ) : (
          <>
            <ul className="flex flex-wrap gap-1.5">
              {c.skills.map((sk) => (
                <li key={sk} className="rounded-sm border bg-raised px-2 py-1 font-mono text-[11px] text-muted-foreground">{sk}</li>
              ))}
            </ul>
            <Button to={`/cursos/${c.id}`} variant="primary" iconRight={ArrowRight} block>
              Ver o curso
            </Button>
          </>
        )}
        <Link to={`/cursos/${c.id}`} className="text-link mx-auto min-h-11 text-[13px]" viewTransition>
          Programa completo
        </Link>
      </div>
    </SpotlightCard>
  )
}
