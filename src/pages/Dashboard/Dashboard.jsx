import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Clock, Compass, Flame, History, PencilLine, Sparkles, Zap } from 'lucide-react'
import AchievementIcon from '../../components/progress/AchievementIcon'
import { courses, courseById, tracks, formatDuration, lessonByExercise } from '../../data/courses'
import { exerciseById, DIFFICULTY } from '../../data/exercises'
import { achievements, achievementById } from '../../data/achievements'
import { useProgress } from '../../context/ProgressContext'
import { courseProgress, nextLesson, relativeTime, isLessonDone } from '../../utils/stats'
import { Button, ProgressBar, ProgressRing, Tag } from '../../components/ui'
import { CourseMini, LangMark } from '../../components/course/CourseBits'
import { LESSON_TYPES } from '../../components/lesson/lessonMeta'
import CountUp from '../../components/reactbits/CountUp'
import NameModal from '../../components/progress/NameModal'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import s from './Dashboard.module.css'

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return 'Boa noite'
  if (h < 13) return 'Bom dia'
  if (h < 20) return 'Boa tarde'
  return 'Boa noite'
}

function pickNext(state) {
  const last = state.last && courseById[state.last.courseId]
  if (last) {
    const nl = nextLesson(state, last)
    if (nl) return { course: last, lesson: nl }
  }
  const enrolled = Object.entries(state.enrolled)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => courseById[id])
    .filter(Boolean)
  for (const c of enrolled) {
    const nl = nextLesson(state, c)
    if (nl) return { course: c, lesson: nl }
  }
  return null
}

function recommend(state) {
  const seen = new Set(Object.keys(state.enrolled))
  const out = []
  for (const t of tracks) {
    const idx = t.courses.findIndex((id) => !seen.has(id) && courseProgress(state, id).status === 'novo')
    if (idx > 0 && t.courses.slice(0, idx).some((id) => seen.has(id))) {
      const c = courseById[t.courses[idx]]
      if (!out.find((o) => o.course.id === c.id)) out.push({ course: c, reason: `Próximo na trilha ${t.title}` })
    }
  }
  for (const c of courses.filter((x) => x.featured && !seen.has(x.id))) {
    if (!out.find((o) => o.course.id === c.id)) out.push({ course: c, reason: 'Em destaque' })
  }
  return out.slice(0, 3)
}

const ACTIVITY_TEXT = {
  lesson: (a) => ['Concluíste', courseById[a.courseId]?.lessonList.find((l) => l.id === a.lessonId)?.title],
  exercise: (a) => ['Resolveste', exerciseById[a.exerciseId]?.title],
  quiz: (a) => [`Quiz ${a.score}/${a.total}`, courseById[a.courseId]?.lessonList.find((l) => l.id === a.lessonId)?.title],
  enroll: (a) => ['Inscreveste-te em', courseById[a.courseId]?.title],
}

export default function Dashboard() {
  useDocumentTitle('Painel')
  const { state, stats, loadDemo } = useProgress()
  const [askName, setAskName] = useState(false)
  const next = pickNext(state)
  const isNew = Object.keys(state.enrolled).length === 0 && state.xp === 0
  const lastLesson = state.last && courseById[state.last.courseId]?.lessonList.find((l) => l.id === state.last.lessonId)
  const showLast = lastLesson && next && lastLesson.id !== next.lesson.id && !isLessonDone(state, lastLesson)
  const goal = state.prefs.weeklyGoal
  const maxDay = Math.max(30, ...stats.week.map((d) => d.minutes))
  const pending = [
    ...Object.entries(state.exercises)
      .filter(([, r]) => r.status === 'attempted')
      .map(([id]) => ({ ex: exerciseById[id], tried: true })),
    ...Object.keys(state.enrolled)
      .flatMap((cid) => courseById[cid].lessonList.filter((l) => l.type === 'pratica' && !isLessonDone(state, l) && state.exercises[l.exerciseId]?.status !== 'attempted'))
      .map((l) => ({ ex: l.exercise, tried: false })),
  ]
    .filter((p) => p.ex)
    .slice(0, 4)
  const recent = Object.entries(state.unlocked)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, at]) => ({ a: achievementById[id], at }))
    .filter((x) => x.a)
  const recs = recommend(state)
  const name = state.user.name

  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.greet}>
        <div>
          <p className="label">{new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="enter">
            {greeting()}
            {name ? `, ${name}` : ''}.
          </h1>
          {!name && (
            <button type="button" className={s.nameBtn} onClick={() => setAskName(true)}>
              <PencilLine size={14} aria-hidden /> Como te chamamos?
            </button>
          )}
        </div>
        {!isNew && (
          <dl className={`enter-2 ${s.quick}`}>
            <div>
              <dt>
                <Flame size={14} aria-hidden /> Sequência
              </dt>
              <dd>
                <CountUp to={stats.streak} /> <small>{stats.streak === 1 ? 'dia' : 'dias'}</small>
              </dd>
            </div>
            <div>
              <dt>
                <Zap size={14} aria-hidden /> XP
              </dt>
              <dd>
                <CountUp to={stats.xp} /> <small>nível {stats.level}</small>
              </dd>
            </div>
            <div>
              <dt>
                <Clock size={14} aria-hidden /> Tempo de estudo
              </dt>
              <dd>
                {formatDuration(stats.totalMinutes)}
              </dd>
            </div>
          </dl>
        )}
      </header>

      {/* ───────── Próximo passo ───────── */}
      <div className={s.top}>
        {next ? (
          <section className={`enter-2 ${s.next}`} aria-labelledby="proximo">
            <div className={s.nextHead}>
              <span className="label" id="proximo">
                O teu próximo passo
              </span>
              <Link to={`/cursos/${next.course.id}`} className={s.nextCourse}>
                <LangMark language={next.course.language} size="sm" />
                {next.course.title}
              </Link>
            </div>
            <h2>{next.lesson.title}</h2>
            <div className={s.nextMeta}>
              {(() => {
                const T = LESSON_TYPES[next.lesson.type]
                return (
                  <Tag>
                    <T.icon size={12} aria-hidden /> {T.label}
                  </Tag>
                )
              })()}
              {next.lesson.duration && <span>{next.lesson.duration} min</span>}
              {next.lesson.exercise && <span>{DIFFICULTY[next.lesson.exercise.difficulty].label}</span>}
            </div>
            <div className={s.nextFoot}>
              <div className={s.nextProgress}>
                <ProgressBar value={courseProgress(state, next.course).pct} label={`Progresso em ${next.course.title}`} />
                <span>
                  {courseProgress(state, next.course).done} de {next.course.lessonCount} aulas · {courseProgress(state, next.course).pct}%
                </span>
              </div>
              <Button to={`/aprender/${next.course.id}/${next.lesson.id}`} variant="primary" size="lg" iconRight={ArrowRight}>
                Continuar aprendizagem
              </Button>
            </div>
            {showLast && (
              <Link to={`/aprender/${state.last.courseId}/${lastLesson.id}`} className={s.lastVisited}>
                <History size={14} aria-hidden /> Última aula visitada: <strong>{lastLesson.title}</strong> · {relativeTime(state.last.at)}
              </Link>
            )}
          </section>
        ) : (
          <section className={`enter-2 ${s.next}`} aria-labelledby="proximo">
            <span className="label" id="proximo">
              {isNew ? 'Começa por aqui' : 'Tudo em dia'}
            </span>
            <h2>{isNew ? 'O que é um algoritmo' : 'Terminaste os cursos em que estás inscrito.'}</h2>
            <p className={s.nextText}>{isNew ? 'A primeira aula de Lógica de Programação demora 6 minutos. A segunda já tem um editor para experimentares.' : 'Escolhe o próximo curso numa trilha ou treina com desafios.'}</p>
            <div className={s.nextFoot}>
              <Button to={isNew ? '/aprender/logica-programacao/lp-algoritmo' : '/trilhas'} variant="primary" size="lg" iconRight={ArrowRight}>
                {isNew ? 'Abrir a primeira aula' : 'Ver trilhas'}
              </Button>
              <Button to={isNew ? '/cursos' : '/desafios'} variant="ghost" size="lg" icon={Compass}>
                {isNew ? 'Explorar cursos' : 'Treinar com desafios'}
              </Button>
            </div>
            {isNew && (
              <button type="button" className={s.demoBtn} onClick={loadDemo}>
                <Sparkles size={14} aria-hidden /> Ver o painel com dados de demonstração
              </button>
            )}
          </section>
        )}

        <section className={`enter-3 ${s.week}`} aria-labelledby="semana">
          <div className={s.weekHead}>
            <h2 id="semana" className="label">
              Esta semana
            </h2>
            <ProgressRing value={Math.min(100, (stats.weekMinutes / goal) * 100)} size={40} stroke={4} label={`${stats.weekMinutes} de ${goal} minutos`} />
          </div>
          <p className={s.weekTotal}>
            <strong>{stats.weekMinutes}</strong> / {goal} min
          </p>
          <div className={s.bars} role="img" aria-label={`Minutos por dia: ${stats.week.map((d) => `${d.label} ${d.minutes}`).join(', ')}`}>
            {stats.week.map((d) => (
              <div key={d.key} className={s.barCol} data-today={d.today || undefined}>
                <div className={s.barTrack}>
                  <div className={s.barFill} style={{ height: `${(d.minutes / maxDay) * 100}%` }} data-empty={!d.minutes || undefined} />
                </div>
                <span>{d.label}</span>
              </div>
            ))}
          </div>
          <p className={s.weekNote}>{stats.weekMinutes >= goal ? 'Objetivo semanal cumprido.' : `Faltam ${goal - stats.weekMinutes} min para o objetivo. Podes alterá-lo no perfil.`}</p>
        </section>
      </div>

      {/* ───────── Segunda linha ───────── */}
      <div className={s.grid}>
        <section className={s.panel} aria-labelledby="pendentes">
          <div className={s.panelHead}>
            <h2 id="pendentes">Exercícios pendentes</h2>
            <Link to="/desafios?estado=pendentes" className={s.more}>
              Ver todos
            </Link>
          </div>
          {pending.length ? (
            <ul className={s.pending}>
              {pending.map(({ ex, tried }) => {
                const where = lessonByExercise[ex.id]
                return (
                  <li key={ex.id}>
                    <Link to={where && state.enrolled[where.courseId] ? `/aprender/${where.courseId}/${where.lessonId}` : `/desafios/${ex.id}`} className={s.pendingItem}>
                      <span className={s.pendingDot} data-tried={tried || undefined} aria-hidden />
                      <span>
                        <strong>{ex.title}</strong>
                        <small>{tried ? `Tentado ${state.exercises[ex.id].attempts}× · ainda por passar` : `${DIFFICULTY[ex.difficulty].label} · ${ex.topic}`}</small>
                      </span>
                      <ArrowRight size={14} aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className={s.empty}>Sem exercícios pendentes. Inscreve-te num curso ou escolhe um desafio.</p>
          )}
        </section>

        <section className={s.panel} aria-labelledby="cursos">
          <div className={s.panelHead}>
            <h2 id="cursos">Os teus cursos</h2>
            <Link to="/cursos?ver=iniciados" className={s.more}>
              Gerir
            </Link>
          </div>
          {Object.keys(state.enrolled).length ? (
            <ul className={s.myCourses}>
              {Object.keys(state.enrolled).map((id) => {
                const c = courseById[id]
                const p = courseProgress(state, c)
                return (
                  <li key={id}>
                    <Link to={`/cursos/${id}`} className={s.myCourse}>
                      <LangMark language={c.language} size="sm" />
                      <span className={s.myCourseBody}>
                        <strong>{c.title}</strong>
                        <ProgressBar value={p.pct} label={`Progresso em ${c.title}`} />
                      </span>
                      <span className={s.pct}>{p.status === 'concluido' ? '✓' : `${p.pct}%`}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className={s.empty}>Ainda não estás inscrito em nenhum curso.</p>
          )}
        </section>

        <section className={s.panel} aria-labelledby="recomendados">
          <div className={s.panelHead}>
            <h2 id="recomendados">Recomendados para ti</h2>
          </div>
          <div className={s.recs}>
            {recs.map((r) => (
              <CourseMini key={r.course.id} course={r.course} reason={r.reason} />
            ))}
          </div>
        </section>
      </div>

      <div className={s.grid2}>
        <section className={s.panel} aria-labelledby="conquistas">
          <div className={s.panelHead}>
            <h2 id="conquistas">Conquistas recentes</h2>
            <Link to="/perfil#conquistas" className={s.more}>
              {Object.keys(state.unlocked).length}/{achievements.length}
            </Link>
          </div>
          {recent.length ? (
            <ul className={s.achList}>
              {recent.map(({ a, at }) => {
                return (
                  <li key={a.id}>
                    <span className={s.achIcon}>
                      <AchievementIcon name={a.icon} />
                    </span>
                    <span>
                      <strong>{a.title}</strong>
                      <small>
                        {a.description} · {relativeTime(at)}
                      </small>
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className={s.empty}>Conclui a primeira aula para desbloquear a primeira conquista.</p>
          )}
        </section>

        <section className={s.panel} aria-labelledby="atividade">
          <div className={s.panelHead}>
            <h2 id="atividade">Atividade recente</h2>
          </div>
          {state.activity.length ? (
            <ol className={s.timeline}>
              {state.activity.slice(0, 6).map((a, i) => {
                const [verb, obj] = ACTIVITY_TEXT[a.type]?.(a) || ['', '']
                return (
                  <li key={i}>
                    <span className={s.tlDot} data-type={a.type} aria-hidden />
                    <p>
                      {verb} <strong>{obj}</strong>
                    </p>
                    <span className={s.tlMeta}>
                      {a.xp ? `+${a.xp} XP · ` : ''}
                      {relativeTime(a.at)}
                    </span>
                  </li>
                )
              })}
            </ol>
          ) : (
            <p className={s.empty}>
              <BookOpen size={14} aria-hidden style={{ display: 'inline', verticalAlign: '-2px' }} /> A tua atividade aparece aqui à medida que estudas.
            </p>
          )}
        </section>
      </div>

      <NameModal open={askName} onClose={() => setAskName(false)} onDone={() => setAskName(false)} />
    </div>
  )
}
