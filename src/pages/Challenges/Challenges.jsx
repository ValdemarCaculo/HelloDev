import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, SearchX, Zap } from 'lucide-react'
import { exercises, DIFFICULTY, KIND, TOPICS, xpFor } from '../../data/exercises'
import { useProgress } from '../../context/ProgressContext'
import { Button, Dropdown, EmptyState, ProgressBar, Segmented } from '../../components/ui'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useShown } from '../../hooks/useShown'
import StatusMark from '../../components/reactbits/StatusMark'
import { cn } from '@/lib/utils'

const LANG_LABEL = { javascript: 'JavaScript', html: 'HTML/CSS', git: 'Git', java: 'Java' }

export default function Challenges() {
  useDocumentTitle('Desafios')
  const { state } = useProgress()
  const [params, setParams] = useSearchParams()
  const shown = useShown()
  const diff = params.get('nivel') || 'todos'
  const status = params.get('estado') || 'todos'
  const topic = params.get('tema') || 'todos'
  const kind = params.get('tipo') || 'todos'
  const lang = params.get('lang') || 'todos'

  const set = (k, v) => {
    const n = new URLSearchParams(params)
    v === 'todos' ? n.delete(k) : n.set(k, v)
    setParams(n, { replace: true })
  }

  const statusOf = (id) => state.exercises[id]?.status || 'novo'
  const solvedCount = exercises.filter((e) => statusOf(e.id) === 'solved').length
  const earned = exercises.reduce((sum, e) => sum + (state.exercises[e.id]?.xp || 0), 0)
  const available = exercises.reduce((sum, e) => sum + xpFor(e), 0)

  const list = useMemo(
    () =>
      exercises.filter((e) => {
        if (diff !== 'todos' && e.difficulty !== diff) return false
        if (topic !== 'todos' && e.topic !== topic) return false
        if (kind !== 'todos' && e.kind !== kind) return false
        if (lang !== 'todos' && e.language !== lang) return false
        const st = state.exercises[e.id]?.status || 'novo'
        if (status === 'resolvidos' && st !== 'solved') return false
        if (status === 'pendentes' && st === 'solved') return false
        if (status === 'tentados' && st !== 'attempted') return false
        return true
      }),
    [diff, topic, kind, lang, status, state.exercises],
  )

  const groups = Object.keys(DIFFICULTY)
    .map((d) => ({ d, items: list.filter((e) => e.difficulty === d) }))
    .filter((g) => g.items.length)

  const usedTopics = TOPICS.filter((t) => exercises.some((e) => e.topic === t))
  const filtered = diff !== 'todos' || status !== 'todos' || topic !== 'todos' || kind !== 'todos' || lang !== 'todos'

  return (
    <div className="wrap pt-12 pb-24">
      <header className={cn('t-stagger grid gap-8 border-b pb-10 lg:grid-cols-[1fr_auto] lg:items-end', shown && 'is-shown')}>
        <div>
          <h1 className="t-stagger-line text-[clamp(2.2rem,1.6rem+2.4vw,3.4rem)] leading-none">Desafios</h1>
          <p className="t-stagger-line t-stagger-line--2 mt-3 max-w-[56ch] text-muted-foreground">Exercícios independentes para treinar. Cada um tem enunciado, exemplos, testes e uma solução explicada.</p>
        </div>
        <div className="t-stagger-line grid! grid-cols-2 gap-3 sm:min-w-[400px] [&>div]:grid [&>div]:gap-2 [&>div]:rounded-xl [&>div]:border [&>div]:bg-card [&>div]:p-4 [&_strong]:font-display [&_strong]:text-3xl [&_strong]:font-medium [&_small]:text-base [&_small]:text-muted-foreground" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 2)' }}>
          <div>
            <span className="eyebrow">Resolvidos</span>
            <strong>
              {solvedCount}
              <small>/{exercises.length}</small>
            </strong>
            <ProgressBar value={(solvedCount / exercises.length) * 100} label="Desafios resolvidos" />
          </div>
          <div>
            <span className="eyebrow">XP ganho</span>
            <strong>
              {earned}
              <small>/{available}</small>
            </strong>
            <ProgressBar value={(earned / available) * 100} label="XP dos desafios" />
          </div>
        </div>
      </header>

      <div className="sticky top-(--nav-h) z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 bg-background/85 px-4 py-4 backdrop-blur-md">
        <Segmented
          label="Dificuldade"
          value={diff}
          onChange={(v) => set('nivel', v)}
          options={[{ value: 'todos', label: 'Todos' }, ...Object.entries(DIFFICULTY).map(([k, v]) => ({ value: k, label: v.label, count: exercises.filter((e) => e.difficulty === k).length }))]}
        />
        <div className="flex flex-wrap gap-2">
          <Dropdown label="Estado" value={status} onChange={(v) => set('estado', v)} options={[{ value: 'todos', label: 'Qualquer estado' }, { value: 'pendentes', label: 'Por resolver' }, { value: 'tentados', label: 'Tentados' }, { value: 'resolvidos', label: 'Resolvidos' }]} />
          <Dropdown label="Tema" value={topic} onChange={(v) => set('tema', v)} options={[{ value: 'todos', label: 'Todos os temas' }, ...usedTopics.map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) }))]} />
          <Dropdown label="Tipo" value={kind} onChange={(v) => set('tipo', v)} options={[{ value: 'todos', label: 'Todos os tipos' }, ...Object.entries(KIND).map(([k, v]) => ({ value: k, label: v }))]} />
          <Dropdown label="Linguagem" value={lang} onChange={(v) => set('lang', v)} options={[{ value: 'todos', label: 'Todas as linguagens' }, ...Object.entries(LANG_LABEL).map(([k, v]) => ({ value: k, label: v }))]} />
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={status === 'resolvidos' && !filtered ? 'Ainda não resolveste nenhum desafio' : 'Nenhum desafio com estes filtros'}
          text="Muda a combinação de filtros ou começa por um desafio de nível iniciante."
          action={
            <Button variant="secondary" size="sm" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
              Limpar filtros
            </Button>
          }
        />
      ) : (
        groups.map((g) => (
          <section key={g.d} className="pt-10" aria-labelledby={`g-${g.d}`}>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2 id={`g-${g.d}`} className="text-2xl">{DIFFICULTY[g.d].label}</h2>
              <span className="font-mono text-xs text-muted-foreground">
                {g.items.filter((e) => statusOf(e.id) === 'solved').length}/{g.items.length} · {DIFFICULTY[g.d].xp} XP cada
              </span>
            </div>
            <ul className="overflow-hidden rounded-xl border bg-card">
              {g.items.map((e) => {
                const st = statusOf(e.id)
                return (
                  <li key={e.id}>
                    <Link to={`/desafios/${e.id}`} className="group grid min-h-16 grid-cols-[auto_1fr_auto] items-center gap-4 border-b px-4 py-3.5 transition-colors last:border-b-0 hover:bg-accent/50 md:grid-cols-[auto_1fr_110px_150px_100px_64px_auto]" viewTransition>
                      <StatusMark status={st === 'solved' ? 'done' : st === 'attempted' ? 'failed' : 'pending'} size={18} color="var(--faint)" doneColor="var(--success)" errorColor="var(--warning)" strike={false} />
                      <span className="min-w-0">
                        <strong className="block truncate font-medium">{e.title}</strong>
                        <span className="block truncate text-[13px] text-muted-foreground">{e.summary}</span>
                      </span>
                      <span className="hidden text-[13px] text-muted-foreground capitalize md:block">{e.topic}</span>
                      <span className="hidden text-[13px] text-muted-foreground md:block">{KIND[e.kind]}</span>
                      <span className="hidden font-mono text-xs text-faint md:block">{LANG_LABEL[e.language]}</span>
                      <span className={cn('inline-flex items-center gap-1 font-mono text-xs', st === 'solved' ? 'text-success' : 'text-brand')}>
                        <Zap className="size-3" aria-hidden />
                        {st === 'solved' ? state.exercises[e.id].xp : xpFor(e)}
                      </span>
                      <ArrowUpRight className="hidden size-4 text-faint transition-[color,translate] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand md:block" aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
