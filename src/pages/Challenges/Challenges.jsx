import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, CircleCheck, CircleDashed, Circle, SearchX, Zap } from 'lucide-react'
import { exercises, DIFFICULTY, KIND, TOPICS, xpFor } from '../../data/exercises'
import { useProgress } from '../../context/ProgressContext'
import { Button, Dropdown, EmptyState, ProgressBar, Segmented } from '../../components/ui'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import s from './Challenges.module.css'

const LANG_LABEL = { javascript: 'JavaScript', html: 'HTML/CSS', git: 'Git', java: 'Java' }

export default function Challenges() {
  useDocumentTitle('Desafios')
  const { state } = useProgress()
  const [params, setParams] = useSearchParams()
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
    <div className={`wrap ${s.page}`}>
      <header className={s.head}>
        <div>
          <h1 className="enter">Desafios</h1>
          <p className="muted enter">Exercícios independentes para treinar. Cada um tem enunciado, exemplos, testes e uma solução explicada.</p>
        </div>
        <div className={`enter-2 ${s.summary}`}>
          <div>
            <span className="label">Resolvidos</span>
            <strong>
              {solvedCount}
              <small>/{exercises.length}</small>
            </strong>
            <ProgressBar value={(solvedCount / exercises.length) * 100} label="Desafios resolvidos" />
          </div>
          <div>
            <span className="label">XP ganho</span>
            <strong>
              {earned}
              <small>/{available}</small>
            </strong>
            <ProgressBar value={(earned / available) * 100} label="XP dos desafios" />
          </div>
        </div>
      </header>

      <div className={s.filters}>
        <Segmented
          label="Dificuldade"
          value={diff}
          onChange={(v) => set('nivel', v)}
          options={[{ value: 'todos', label: 'Todos' }, ...Object.entries(DIFFICULTY).map(([k, v]) => ({ value: k, label: v.label, count: exercises.filter((e) => e.difficulty === k).length }))]}
        />
        <div className={s.dropdowns}>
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
          <section key={g.d} className={s.group} aria-labelledby={`g-${g.d}`}>
            <div className={s.groupHead}>
              <h2 id={`g-${g.d}`}>{DIFFICULTY[g.d].label}</h2>
              <span>
                {g.items.filter((e) => statusOf(e.id) === 'solved').length}/{g.items.length} · {DIFFICULTY[g.d].xp} XP cada
              </span>
            </div>
            <ul className={s.table}>
              {g.items.map((e) => {
                const st = statusOf(e.id)
                return (
                  <li key={e.id}>
                    <Link to={`/desafios/${e.id}`} className={s.item} data-status={st} viewTransition>
                      <span className={s.status}>
                        {st === 'solved' ? <CircleCheck size={18} aria-label="Resolvido" /> : st === 'attempted' ? <CircleDashed size={18} aria-label="Tentado" /> : <Circle size={18} aria-label="Por resolver" />}
                      </span>
                      <span className={s.main}>
                        <strong>{e.title}</strong>
                        <span>{e.summary}</span>
                      </span>
                      <span className={s.cell}>{e.topic}</span>
                      <span className={s.cell}>{KIND[e.kind]}</span>
                      <span className={s.cellMono}>{LANG_LABEL[e.language]}</span>
                      <span className={s.xp}>
                        <Zap size={12} aria-hidden />
                        {st === 'solved' ? state.exercises[e.id].xp : xpFor(e)}
                      </span>
                      <ArrowUpRight size={16} className={s.arrow} aria-hidden />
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
