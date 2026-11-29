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
import s from './Profile.module.css'

export default function Profile() {
  useDocumentTitle('Perfil')
  const { state, stats, updateUser, updatePrefs, reset, loadDemo } = useProgress()
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ name: state.user.name, avatar: state.user.avatar })
  const [touched, setTouched] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const nameError = touched ? validateName(draft.name) : null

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
    <div className={`wrap ${s.page}`}>
      {/* ───────── Identidade ───────── */}
      <header className={s.head}>
        {editing ? (
          <form className={s.editForm} onSubmit={save} noValidate>
            <fieldset className={s.colors}>
              <legend className="label">Cor do avatar</legend>
              <div>
                {AVATAR_COLORS.map((c, i) => (
                  <label key={c} className={s.color} style={{ '--c': c }} data-on={draft.avatar === i || undefined}>
                    <input type="radio" name="avatar" checked={draft.avatar === i} onChange={() => setDraft((d) => ({ ...d, avatar: i }))} />
                    <span className="sr-only">Cor {i + 1}</span>
                    {draft.avatar === i && <Check size={14} aria-hidden />}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Nome" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} onBlur={() => setTouched(true)} error={nameError} hint="Entre 2 e 30 caracteres." maxLength={40} />
            <div className={s.formActions}>
              <Button variant="ghost" onClick={() => { setEditing(false); setTouched(false); setDraft({ name: state.user.name, avatar: state.user.avatar }) }}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                Guardar
              </Button>
            </div>
          </form>
        ) : (
          <div className={s.identity}>
            <Avatar name={state.user.name || 'Estudante'} color={state.user.avatar} size={72} />
            <div>
              <h1>{state.user.name || 'Estudante'}</h1>
              <p className="muted">{state.user.createdAt ? `A aprender desde ${new Date(state.user.createdAt).toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })}` : 'Perfil local, guardado neste dispositivo'}</p>
              <Button variant="secondary" size="sm" icon={PencilLine} onClick={() => setEditing(true)} className={s.editBtn}>
                Editar perfil
              </Button>
            </div>
          </div>
        )}
        <div className={s.level}>
          <ProgressRing value={stats.levelProgress * 100} size={84} stroke={6} label={`Nível ${stats.level}`}>
            <span className={s.levelNum}>{stats.level}</span>
          </ProgressRing>
          <div>
            <span className="label">Nível {stats.level}</span>
            <strong>{stats.xp} XP</strong>
            <span className="muted">{250 - (stats.xp % 250)} XP para o nível {stats.level + 1}</span>
          </div>
        </div>
      </header>

      {/* ───────── Estatísticas ───────── */}
      <section aria-labelledby="stats" className={s.section}>
        <h2 id="stats" className="sr-only">
          Estatísticas
        </h2>
        <dl className={s.stats}>
          {statItems.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className={s.two}>
        <section aria-labelledby="andamento" className={s.section}>
          <h2 id="andamento">Cursos em andamento</h2>
          {stats.coursesStarted.length ? (
            <ul className={s.courses}>
              {stats.coursesStarted.map(({ course, pct, done, total }) => (
                <li key={course.id}>
                  <Link to={`/cursos/${course.id}`} className={s.courseRow}>
                    <LangMark language={course.language} size="sm" />
                    <span className={s.courseBody}>
                      <strong>{course.title}</strong>
                      <ProgressBar value={pct} label={`Progresso em ${course.title}`} />
                    </span>
                    <span className={s.mono}>
                      {done}/{total}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.empty}>
              Nenhum curso em andamento. <Link to="/cursos">Explorar cursos</Link>
            </p>
          )}
        </section>
        <section aria-labelledby="concluidos" className={s.section}>
          <h2 id="concluidos">Cursos concluídos</h2>
          {stats.coursesDone.length ? (
            <ul className={s.courses}>
              {stats.coursesDone.map(({ course }) => (
                <li key={course.id}>
                  <Link to={`/cursos/${course.id}`} className={s.courseRow}>
                    <LangMark language={course.language} size="sm" />
                    <span className={s.courseBody}>
                      <strong>{course.title}</strong>
                    </span>
                    <CircleCheck size={16} color="var(--accent)" aria-label="Concluído" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.empty}>Ainda nenhum. O primeiro é sempre o mais difícil de terminar.</p>
          )}
        </section>
      </div>

      {/* ───────── Conquistas ───────── */}
      <section aria-labelledby="conquistas" id="conquistas" className={s.section}>
        <h2 id="conquistas-t">
          Conquistas <span className={s.count}>{Object.keys(state.unlocked).length}/{achievements.length}</span>
        </h2>
        <ul className={s.achievements}>
          {achievements.map((a) => {
            const at = state.unlocked[a.id]
            return (
              <li key={a.id} className={s.ach} data-on={at ? true : undefined}>
                <span className={s.achIcon}>{at ? <AchievementIcon name={a.icon} size={18} /> : <Lock size={16} aria-hidden />}</span>
                <span>
                  <strong>{a.title}</strong>
                  <small>{a.description}</small>
                  {at && <em>{relativeTime(at)}</em>}
                </span>
                <span className="sr-only">{at ? 'Desbloqueada' : 'Bloqueada'}</span>
              </li>
            )
          })}
        </ul>
      </section>

      {/* ───────── Exercícios resolvidos ───────── */}
      <section aria-labelledby="resolvidos" className={s.section}>
        <h2 id="resolvidos">
          Exercícios resolvidos <span className={s.count}>{solved.length}</span>
        </h2>
        {solved.length ? (
          <ul className={s.solved}>
            {solved.map(([id, r]) => {
              const ex = exerciseById[id]
              if (!ex) return null
              return (
                <li key={id}>
                  <Link to={`/desafios/${id}`} className={s.solvedRow}>
                    <CircleCheck size={15} aria-hidden />
                    <span>{ex.title}</span>
                    <span className={s.muted}>{DIFFICULTY[ex.difficulty].label}</span>
                    <span className={s.muted}>{r.attempts} tentativa{r.attempts === 1 ? '' : 's'}</span>
                    <span className={s.mono}>+{r.xp} XP</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className={s.empty}>
            Ainda não resolveste exercícios. <Link to="/desafios">Ver desafios</Link>
          </p>
        )}
      </section>

      {/* ───────── Preferências ───────── */}
      <section aria-labelledby="prefs" className={s.section}>
        <h2 id="prefs">Preferências</h2>
        <div className={s.prefs}>
          <div className={s.pref}>
            <div>
              <strong>Tamanho do texto no editor</strong>
              <p>Aplica-se ao playground e aos editores das aulas.</p>
            </div>
            <Segmented label="Tamanho do editor" value={state.prefs.editorFontSize} onChange={(v) => updatePrefs({ editorFontSize: v })} options={[12, 14, 16, 18].map((n) => ({ value: n, label: `${n}px` }))} />
          </div>
          <div className={s.pref}>
            <div>
              <strong>Tema</strong>
              <p>"Do sistema" acompanha o modo claro ou escuro do teu dispositivo.</p>
            </div>
            <Segmented label="Tema" value={state.prefs.theme} onChange={(v) => updatePrefs({ theme: v })} options={[{ value: 'system', label: 'Do sistema' }, { value: 'light', label: 'Claro' }, { value: 'dark', label: 'Escuro' }]} />
          </div>
          <div className={s.pref}>
            <div>
              <strong>Movimento</strong>
              <p>"Reduzido" desativa animações e transições, mesmo que o sistema não o peça.</p>
            </div>
            <Segmented label="Movimento" value={state.prefs.motion} onChange={(v) => updatePrefs({ motion: v })} options={[{ value: 'system', label: 'Do sistema' }, { value: 'reduced', label: 'Reduzido' }]} />
          </div>
          <div className={s.pref}>
            <label htmlFor="hints-switch">
              <strong>Mostrar dicas nos exercícios</strong>
              <p>Esconde o botão de dicas para treinar sem ajuda.</p>
            </label>
            <Switch id="hints-switch" checked={state.prefs.hints} onChange={(v) => updatePrefs({ hints: v })} label="Mostrar dicas nos exercícios" />
          </div>
          <div className={s.pref}>
            <div>
              <strong>Objetivo semanal</strong>
              <p>Minutos de estudo por semana, usados no painel.</p>
            </div>
            <Dropdown label="Objetivo semanal" value={state.prefs.weeklyGoal} onChange={(v) => updatePrefs({ weeklyGoal: v })} options={[60, 120, 180, 300].map((n) => ({ value: n, label: `${n} min` }))} />
          </div>
        </div>
      </section>

      {/* ───────── Dados ───────── */}
      <section aria-labelledby="dados" className={s.section}>
        <h2 id="dados">Dados locais</h2>
        <p className={s.empty}>Todo o progresso fica no localStorage deste browser. Não há conta nem servidor nesta versão.</p>
        <div className={s.dataActions}>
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
            <Button variant="ghost" onClick={() => setConfirmReset(false)} data-autofocus>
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
