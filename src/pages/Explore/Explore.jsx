import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowDownUp, ArrowRight, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { courses, LEVELS, CATEGORIES, formatDuration } from '../../data/courses'
import { authors } from '../../data/sources'
import { useProgress } from '../../context/ProgressContext'
import { courseProgress, nextLesson } from '../../utils/stats'
import { Button, Dropdown, EmptyState, Kbd, Modal, ProgressBar, Segmented } from '../../components/ui'
import { CourseRow, LangMark, LevelMeter, SourceLabel } from '../../components/course/CourseBits'
import SpotlightCard from '../../components/reactbits/SpotlightCard'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import s from './Explore.module.css'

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
    <div className={s.filters}>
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
    <div className={`wrap ${s.page}`}>
      <header className={s.head}>
        <div>
          <h1 className="enter">Cursos</h1>
          <p className="muted enter">{courses.length} cursos gratuitos — originais do Hello Dev e guias para material aberto de outros autores.</p>
        </div>
        <label className={`enter-2 ${s.search}`}>
          <Search size={16} aria-hidden />
          <span className="sr-only">Pesquisar cursos</span>
          <input ref={searchRef} type="search" placeholder="Pesquisar por nome, linguagem ou competência" value={q} onChange={(e) => set('q', e.target.value)} />
          {q ? (
            <button type="button" onClick={() => set('q', '')} aria-label="Limpar pesquisa" className={s.clear}>
              <X size={14} />
            </button>
          ) : (
            <Kbd>/</Kbd>
          )}
        </label>
      </header>

      <div className={s.toolbar}>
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
        <div className={s.toolbarRight}>
          <Button variant="secondary" size="sm" icon={SlidersHorizontal} className={s.filterBtn} onClick={() => setSheet(true)}>
            Filtros{filterCount ? ` (${filterCount})` : ''}
          </Button>
          <Dropdown label="Ordenar" icon={ArrowDownUp} value={sort} options={SORTS} onChange={(v) => set('ordem', v)} />
        </div>
      </div>

      <div className={s.layout}>
        <aside className={s.aside} aria-label="Filtros">
          {filterPanel}
        </aside>

        <section aria-live="polite" aria-label="Resultados">
          {spotlight && <Spotlight item={spotlight} state={state} />}

          {!browsing && (
            <p className={s.count}>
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
              {spotlight && <h2 className={s.listTitle}>Todos os cursos</h2>}
              <ul className={s.list}>
                {listed.map(({ course }) => (
                  <CourseRow key={course.id} course={course} />
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <Modal
        open={sheet}
        onClose={() => setSheet(false)}
        title="Filtros"
        footer={
          <Button variant="primary" onClick={() => setSheet(false)}>
            Ver {results.length} {results.length === 1 ? 'curso' : 'cursos'}
          </Button>
        }
      >
        {filterPanel}
      </Modal>
    </div>
  )
}

function FilterGroup({ title, options, selected, onToggle }) {
  return (
    <fieldset className={s.group}>
      <legend className="label">{title}</legend>
      {options.map((o) => (
        <label key={o.value} className={s.check} data-on={selected.includes(o.value) || undefined}>
          <input type="checkbox" checked={selected.includes(o.value)} onChange={() => onToggle(o.value)} />
          <span className={s.box} aria-hidden />
          <span className={s.checkLabel}>{o.label}</span>
          <span className={s.checkCount}>{o.count}</span>
        </label>
      ))}
    </fieldset>
  )
}

function Spotlight({ item, state }) {
  const { course: c, p } = item
  const next = nextLesson(state, c)
  const resume = p.status === 'em-curso'
  return (
    <SpotlightCard className={s.spot}>
      <div className={s.spotMain}>
        <span className="label">{resume ? 'Continua onde ficaste' : 'Em destaque'}</span>
        <div className={s.spotTitle}>
          <LangMark language={c.language} size="lg" />
          <h2>{c.title}</h2>
        </div>
        <p>{c.description}</p>
        <div className={s.spotMeta}>
          <LevelMeter level={c.level} />
          <span>{c.lessonCount} aulas</span>
          <span>{c.exerciseCount} exercícios</span>
          <span>{formatDuration(c.duration)}</span>
          <SourceLabel source={c.source} />
        </div>
      </div>
      <div className={s.spotSide}>
        {resume ? (
          <>
            <div className={s.spotProgress}>
              <span>
                {p.done} de {p.total} aulas
              </span>
              <strong>{p.pct}%</strong>
            </div>
            <ProgressBar value={p.pct} label={`Progresso em ${c.title}`} />
            {next && (
              <p className={s.spotNext}>
                A seguir: <strong>{next.title}</strong>
              </p>
            )}
            <Button to={next ? `/aprender/${c.id}/${next.id}` : `/cursos/${c.id}`} variant="primary" iconRight={ArrowRight} block>
              Continuar
            </Button>
          </>
        ) : (
          <>
            <ul className={s.spotSkills}>
              {c.skills.map((sk) => (
                <li key={sk}>{sk}</li>
              ))}
            </ul>
            <Button to={`/cursos/${c.id}`} variant="primary" iconRight={ArrowRight} block>
              Ver o curso
            </Button>
          </>
        )}
        <Link to={`/cursos/${c.id}`} className={s.spotLink} viewTransition>
          Programa completo
        </Link>
      </div>
    </SpotlightCard>
  )
}
