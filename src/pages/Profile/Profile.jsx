import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, CircleCheck, Lock, PencilLine, RotateCcw, Sparkles, Trash2 } from 'lucide-react'
import { achievements } from '../../data/achievements'
import { exerciseById, DIFFICULTY } from '../../data/exercises'
import { formatDuration } from '../../data/courses'
import { useProgress } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { relativeTime } from '../../utils/stats'
import { AVATAR_COLORS, Avatar, Button, Dropdown, Field, Modal, ProgressBar, ProgressRing, Segmented, Switch } from '../../components/ui'
import { LangMark } from '../../components/course/CourseBits'
import AchievementIcon from '../../components/progress/AchievementIcon'
import { validateName } from '../../components/progress/NameModal'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useShown } from '../../hooks/useShown'
import Counter from '../../components/reactbits/Counter'
import { cn } from '@/lib/utils'

const H2 = 'mb-4 flex items-baseline gap-2 text-xl'
const COUNT = 'font-mono text-sm font-normal text-muted-foreground'
const EMPTY = 'rounded-lg border border-dashed px-4 py-6 text-sm text-muted-foreground [&_a]:text-link'
const ROW = 'grid min-h-12 grid-cols-[auto_1fr_auto] items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-accent/60'

export default function Profile() {
  useDocumentTitle('Perfil')
  const { state, stats, updateUser, updatePrefs, reset, loadDemo } = useProgress()
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ name: state.user.name, avatar: state.user.avatar })
  const [touched, setTouched] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const nameError = touched ? validateName(draft.name) : null
  const shown = useShown()

  const save = (e) => {
    e.preventDefault()
    setTouched(true)
    if (validateName(draft.name)) return
    updateUser({ name: draft.name.trim(), avatar: draft.avatar })
    setEditing(false)
    toast({ tone: 'success', title: 'Perfil atualizado' })
  }

  const solved = Object.entries(state.exercises)
    .filter(([, r]) => r.status === 'solved')
    .sort((a, b) => b[1].solvedAt - a[1].solvedAt)

  const statItems = [
    ['Aulas concluídas', stats.lessonsDone],
    ['Exercícios resolvidos', stats.exercisesSolved],
    ['Sem ver a solução', stats.solvedWithoutSolution],
    ['Cursos concluídos', stats.coursesCompleted],
    ['Sequência atual', `${stats.streak} d`],
    ['Melhor sequência', `${stats.bestStreak} d`],
    ['Quizzes perfeitos', stats.perfectQuizzes],
    ['Tempo de estudo', formatDuration(stats.totalMinutes)],
  ]

  return (
    <div className="wrap grid gap-14 pt-12 pb-24">
      {/* ───────── Identidade ───────── */}
      <header className={cn('t-stagger grid gap-8 border-b pb-10 md:grid-cols-[1fr_auto] md:items-center', shown && 'is-shown')}>
        {editing ? (
          <form className="grid max-w-md gap-5" onSubmit={save} noValidate>
            <fieldset>
              <legend className="eyebrow mb-2">Cor do avatar</legend>
              <div className="flex flex-wrap gap-2">
                {AVATAR_COLORS.map((c, i) => (
                  <label key={c} className={cn('press grid size-10 cursor-pointer place-items-center rounded-full text-[#04111f] ring-offset-2 ring-offset-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring', draft.avatar === i && 'ring-2 ring-primary')} style={{ background: c }}>
                    <input className="sr-only" type="radio" name="avatar" checked={draft.avatar === i} onChange={() => setDraft((d) => ({ ...d, avatar: i }))} />
                    <span className="sr-only">Cor {i + 1}</span>
                    {draft.avatar === i && <Check className="size-4" aria-hidden />}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Nome" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} onBlur={() => setTouched(true)} error={nameError} hint="Entre 2 e 30 caracteres." maxLength={40} />
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => { setEditing(false); setTouched(false); setDraft({ name: state.user.name, avatar: state.user.avatar }) }}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                Guardar
              </Button>
            </div>
          </form>
        ) : (
          <div className="t-stagger-line flex! flex-wrap items-center gap-5">
            <Avatar name={state.user.name || 'Estudante'} color={state.user.avatar} size={72} />
            <div className="grid gap-1">
              <h1 className="text-[clamp(2rem,1.5rem+2vw,2.8rem)] leading-tight">{state.user.name || 'Estudante'}</h1>
              <p className="text-muted-foreground">{state.user.createdAt ? `A aprender desde ${new Date(state.user.createdAt).toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })}` : 'Perfil local, guardado neste dispositivo'}</p>
              <Button variant="secondary" size="sm" icon={PencilLine} onClick={() => setEditing(true)} className="mt-2 w-fit">
                Editar perfil
              </Button>
            </div>
          </div>
        )}
        <div className="t-stagger-line t-stagger-line--2 flex! items-center gap-5 rounded-xl border bg-card p-5">
          <ProgressRing value={stats.levelProgress * 100} size={84} stroke={6} label={`Nível ${stats.level}`}>
            <span className="font-display text-2xl font-medium">{stats.level}</span>
          </ProgressRing>
          <div className="grid gap-0.5">
            <span className="eyebrow">Nível {stats.level}</span>
            <strong className="flex items-baseline gap-1 font-display text-3xl font-medium text-brand"><Counter value={stats.xp} fontSize={30} locale="pt-PT" /> XP</strong>
            <span className="text-[13px] text-muted-foreground">{250 - (stats.xp % 250)} XP para o nível {stats.level + 1}</span>
          </div>
        </div>
      </header>

      {/* ───────── Estatísticas ───────── */}
      <section aria-labelledby="stats">
        <h2 id="stats" className="sr-only">
          Estatísticas
        </h2>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-4">
          {statItems.map(([k, v]) => (
            <div key={k} className="grid gap-1 bg-card p-5">
              <dt className="text-[13px] text-muted-foreground">{k}</dt>
              <dd className="font-display text-3xl font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-10 md:grid-cols-2">
        <section aria-labelledby="andamento">
          <h2 id="andamento" className={H2}>Cursos em andamento</h2>
          {stats.coursesStarted.length ? (
            <ul className="-mx-2 grid">
              {stats.coursesStarted.map(({ course, pct, done, total }) => (
                <li key={course.id}>
                  <Link to={`/cursos/${course.id}`} className={ROW} viewTransition>
                    <LangMark language={course.language} size="sm" />
                    <span className="grid min-w-0 gap-1.5">
                      <strong className="truncate text-sm font-medium">{course.title}</strong>
                      <ProgressBar className="h-1" value={pct} label={`Progresso em ${course.title}`} />
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {done}/{total}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={EMPTY}>
              Nenhum curso em andamento. <Link to="/cursos">Explorar cursos</Link>
            </p>
          )}
        </section>
        <section aria-labelledby="concluidos">
          <h2 id="concluidos" className={H2}>Cursos concluídos</h2>
          {stats.coursesDone.length ? (
            <ul className="-mx-2 grid">
              {stats.coursesDone.map(({ course }) => (
                <li key={course.id}>
                  <Link to={`/cursos/${course.id}`} className={ROW} viewTransition>
                    <LangMark language={course.language} size="sm" />
                    <strong className="truncate text-sm font-medium">{course.title}</strong>
                    <CircleCheck className="size-4 text-success" aria-label="Concluído" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={EMPTY}>Ainda nenhum. O primeiro é sempre o mais difícil de terminar.</p>
          )}
        </section>
      </div>

      {/* ───────── Conquistas ───────── */}
      <section aria-labelledby="conquistas-t" id="conquistas" className="scroll-mt-24">
        <h2 id="conquistas-t" className={H2}>
          Conquistas <span className={COUNT}>{Object.keys(state.unlocked).length}/{achievements.length}</span>
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => {
            const at = state.unlocked[a.id]
            return (
              <li key={a.id} className={cn('grid grid-cols-[auto_1fr] items-start gap-3 rounded-xl border p-4', at ? 'bg-card' : 'border-dashed bg-transparent opacity-70')}>
                <span className={cn('grid size-10 place-items-center rounded-md', at ? 'bg-warning-soft text-warning' : 'bg-muted text-faint')}>{at ? <AchievementIcon name={a.icon} size={18} /> : <Lock className="size-4" aria-hidden />}</span>
                <span className="grid gap-0.5">
                  <strong className="text-sm font-semibold">{a.title}</strong>
                  <small className="text-[13px] text-muted-foreground">{a.description}</small>
                  {at && <em className="font-mono text-[11px] text-faint not-italic">{relativeTime(at)}</em>}
                </span>
                <span className="sr-only">{at ? 'Desbloqueada' : 'Bloqueada'}</span>
              </li>
            )
          })}
        </ul>
      </section>

      {/* ───────── Exercícios resolvidos ───────── */}
      <section aria-labelledby="resolvidos">
        <h2 id="resolvidos" className={H2}>
          Exercícios resolvidos <span className={COUNT}>{solved.length}</span>
        </h2>
        {solved.length ? (
          <ul className="overflow-hidden rounded-xl border bg-card">
            {solved.map(([id, r]) => {
              const ex = exerciseById[id]
              if (!ex) return null
              return (
                <li key={id}>
                  <Link to={`/desafios/${id}`} className="grid min-h-12 grid-cols-[auto_1fr_auto] items-center gap-3 border-b px-4 py-2.5 text-sm transition-colors last:border-b-0 hover:bg-accent/50 sm:grid-cols-[auto_1fr_110px_110px_70px]" viewTransition>
                    <CircleCheck className="size-4 text-success" aria-hidden />
                    <span className="truncate font-medium">{ex.title}</span>
                    <span className="hidden text-[13px] text-muted-foreground sm:block">{DIFFICULTY[ex.difficulty].label}</span>
                    <span className="hidden text-[13px] text-muted-foreground sm:block">{r.attempts} tentativa{r.attempts === 1 ? '' : 's'}</span>
                    <span className="text-right font-mono text-xs text-brand">+{r.xp} XP</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className={EMPTY}>
            Ainda não resolveste exercícios. <Link to="/desafios">Ver desafios</Link>
          </p>
        )}
      </section>

      {/* ───────── Preferências ───────── */}
      <section aria-labelledby="prefs">
        <h2 id="prefs" className={H2}>Preferências</h2>
        <div className="divide-y rounded-xl border bg-card [&>div]:flex [&>div]:flex-wrap [&>div]:items-center [&>div]:justify-between [&>div]:gap-4 [&>div]:p-5 [&_strong]:block [&_strong]:text-sm [&_strong]:font-semibold [&_p]:mt-0.5 [&_p]:text-[13px] [&_p]:text-muted-foreground">
          <div>
            <div>
              <strong>Tamanho do texto no editor</strong>
              <p>Aplica-se ao playground e aos editores das aulas.</p>
            </div>
            <Segmented label="Tamanho do editor" value={state.prefs.editorFontSize} onChange={(v) => updatePrefs({ editorFontSize: v })} options={[12, 14, 16, 18].map((n) => ({ value: n, label: `${n}px` }))} />
          </div>
          <div>
            <div>
              <strong>Tema</strong>
              <p>"Do sistema" acompanha o modo claro ou escuro do teu dispositivo.</p>
            </div>
            <Segmented label="Tema" value={state.prefs.theme} onChange={(v) => updatePrefs({ theme: v })} options={[{ value: 'system', label: 'Do sistema' }, { value: 'light', label: 'Claro' }, { value: 'dark', label: 'Escuro' }]} />
          </div>
          <div>
            <div>
              <strong>Movimento</strong>
              <p>"Reduzido" desativa animações e transições, mesmo que o sistema não o peça.</p>
            </div>
            <Segmented label="Movimento" value={state.prefs.motion} onChange={(v) => updatePrefs({ motion: v })} options={[{ value: 'system', label: 'Do sistema' }, { value: 'reduced', label: 'Reduzido' }]} />
          </div>
          <div>
            <label htmlFor="hints-switch">
              <strong>Mostrar dicas nos exercícios</strong>
              <p>Esconde o botão de dicas para treinar sem ajuda.</p>
            </label>
            <Switch id="hints-switch" checked={state.prefs.hints} onChange={(v) => updatePrefs({ hints: v })} label="Mostrar dicas nos exercícios" />
          </div>
          <div>
            <div>
              <strong>Objetivo semanal</strong>
              <p>Minutos de estudo por semana, usados no painel.</p>
            </div>
            <Dropdown label="Objetivo semanal" value={state.prefs.weeklyGoal} onChange={(v) => updatePrefs({ weeklyGoal: v })} options={[60, 120, 180, 300].map((n) => ({ value: n, label: `${n} min` }))} />
          </div>
        </div>
      </section>

      {/* ───────── Dados ───────── */}
      <section aria-labelledby="dados">
        <h2 id="dados" className={H2}>Dados locais</h2>
        <p className="mb-4 text-sm text-muted-foreground">Todo o progresso fica no localStorage deste browser. Não há conta nem servidor nesta versão.</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            icon={Sparkles}
            onClick={() => {
              loadDemo()
              toast({ tone: 'info', title: 'Dados de demonstração carregados', message: 'Duas semanas de progresso simulado.' })
            }}
          >
            Carregar progresso de demonstração
          </Button>
          <Button variant="danger" icon={Trash2} onClick={() => setConfirmReset(true)}>
            Apagar progresso
          </Button>
        </div>
      </section>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Apagar todo o progresso?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon={RotateCcw}
              onClick={() => {
                reset(true)
                setConfirmReset(false)
                toast({ tone: 'info', title: 'Progresso apagado', message: 'O nome e as preferências foram mantidos.' })
              }}
            >
              Apagar progresso
            </Button>
          </>
        }
      >
        <p>Aulas concluídas, exercícios, quizzes, notas, XP e conquistas deste dispositivo serão apagados. Não é possível desfazer. O teu nome e preferências mantêm-se.</p>
      </Modal>
    </div>
  )
}
