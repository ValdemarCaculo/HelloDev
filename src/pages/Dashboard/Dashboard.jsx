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
import NameModal from '../../components/progress/NameModal'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { cn } from '@/lib/utils'
import { SECTIONS } from '../../data/sections'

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

  const panel = 'rounded-2xl border bg-card p-5 shadow-card sm:p-6'
  const panelHead = (id, title, link) => (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 id={id} className="font-sans text-[15px] font-semibold tracking-normal">
        {title}
      </h2>
      {link}
    </div>
  )
  const more = 'text-link text-[13px]'
  const empty = 'rounded-md border border-dashed px-4 py-6 text-center text-[13px] text-muted-foreground'
  const pct = next ? courseProgress(state, next.course) : null

  return (
    <div className="wrap relative isolate grid gap-6 pt-10 pb-24">
      <div className="pointer-events-none absolute top-0 left-1/2 -z-10 h-[460px] w-screen -translate-x-1/2" aria-hidden>
        <div className="bg-glow absolute inset-0" />
        <div className="bg-grid absolute inset-0" />
      </div>
      <header className="flex flex-wrap items-end justify-between gap-6 pb-2">
        <div className="tone-dashboard">
          <p className="eyebrow flex items-center gap-2.5 text-(--tone)">
            <span className="icon-tile size-8">
              <SECTIONS.dashboard.Icon className="size-4" aria-hidden />
            </span>
            <span className="first-letter:uppercase">{new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          </p>
          <h1 className="mt-4 text-[clamp(2rem,1.5rem+1.8vw,3rem)] leading-[1.05]">
            {greeting()}
            {name ? `, ${name}` : ''}.
          </h1>
          {!name && (
            <button type="button" className="text-link mt-2 min-h-11 text-sm" onClick={() => setAskName(true)}>
              <PencilLine className="size-3.5" aria-hidden /> Como te chamamos?
            </button>
          )}
        </div>
        {!isNew && (
          <dl className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:gap-3">
            {[
              [Flame, 'Sequência', <><span className="text-[26px]">{stats.streak}</span> <small className="text-xs text-muted-foreground">{stats.streak === 1 ? 'dia' : 'dias'}</small></>, 'tone-challenges'],
              [Zap, 'XP', <><span className="text-[26px]">{stats.xp.toLocaleString('pt-PT')}</span> <small className="text-xs text-muted-foreground">nível {stats.level}</small></>, 'tone-courses'],
              [Clock, 'Estudo', <span className="text-[26px]">{formatDuration(stats.totalMinutes)}</span>, 'tone-tracks'],
            ].map(([I, l, v, c]) => (
              <div key={l} className={cn(c, 'min-w-0 rounded-xl border bg-card/90 px-3 py-3 shadow-card backdrop-blur sm:min-w-[132px] sm:px-4')}>
                <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <span className="icon-tile size-6">
                    <I className="size-3.5" aria-hidden />
                  </span>
                  {l}
                </dt>
                <dd className="mt-1 flex items-baseline gap-1 font-display leading-none font-medium tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <div className="relative isolate overflow-hidden rounded-2xl border border-brand-line bg-card p-6 shadow-float sm:p-8">
          <span className="absolute inset-x-0 top-0 h-1 bg-[image:var(--grad-brand)]" aria-hidden />
          <div className="pointer-events-none absolute -top-24 -right-24 -z-10 size-72 rounded-full bg-(--glow-1) blur-3xl" aria-hidden />
          {next ? (
            <section aria-labelledby="proximo" className="grid gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="eyebrow text-brand!" id="proximo">
                  O teu próximo passo
                </span>
                <Link to={`/cursos/${next.course.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground" viewTransition>
                  <LangMark language={next.course.language} size="sm" />
                  {next.course.title}
                </Link>
              </div>
              <h2 className="text-[clamp(1.6rem,1.2rem+1.4vw,2.3rem)] leading-tight">{next.lesson.title}</h2>
              <div className="flex flex-wrap items-center gap-3 text-[13px] text-muted-foreground">
                {(() => {
                  const T = LESSON_TYPES[next.lesson.type]
                  return (
                    <Tag>
                      <T.icon className="size-3" aria-hidden /> {T.label}
                    </Tag>
                  )
                })()}
                {next.lesson.duration && <span>{next.lesson.duration} min</span>}
                {next.lesson.exercise && <span>{DIFFICULTY[next.lesson.exercise.difficulty].label}</span>}
              </div>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-5 border-t pt-5">
                <div className="grid min-w-[200px] flex-1 gap-2">
                  <ProgressBar value={pct.pct} label={`Progresso em ${next.course.title}`} />
                  <span className="font-mono text-xs text-muted-foreground">
                    {pct.done} de {next.course.lessonCount} aulas · {pct.pct}%
                  </span>
                </div>
                <Button to={`/aprender/${next.course.id}/${next.lesson.id}`} variant="primary" size="lg" iconRight={ArrowRight}>
                  Continuar aprendizagem
                </Button>
              </div>
              {showLast && (
                <Link to={`/aprender/${state.last.courseId}/${lastLesson.id}`} className="inline-flex min-h-11 items-center gap-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground" viewTransition>
                  <History className="size-3.5" aria-hidden /> Última aula visitada: <strong className="font-medium text-foreground">{lastLesson.title}</strong> · {relativeTime(state.last.at)}
                </Link>
              )}
            </section>
          ) : (
            <section aria-labelledby="proximo" className="grid gap-4">
              <span className="eyebrow text-brand!" id="proximo">
                {isNew ? 'Começa por aqui' : 'Tudo em dia'}
              </span>
              <h2 className="text-[clamp(1.6rem,1.2rem+1.4vw,2.3rem)] leading-tight">{isNew ? 'O que é um algoritmo' : 'Terminaste os cursos em que estás inscrito.'}</h2>
              <p className="max-w-[52ch] text-muted-foreground">{isNew ? 'A primeira aula de Lógica de Programação demora 6 minutos. A segunda já tem um editor para experimentares.' : 'Escolhe o próximo curso numa trilha ou treina com desafios.'}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button to={isNew ? '/aprender/logica-programacao/lp-algoritmo' : '/trilhas'} variant="primary" size="lg" iconRight={ArrowRight}>
                  {isNew ? 'Abrir a primeira aula' : 'Ver trilhas'}
                </Button>
                <Button to={isNew ? '/cursos' : '/desafios'} variant="ghost" size="lg" icon={Compass}>
                  {isNew ? 'Explorar cursos' : 'Treinar com desafios'}
                </Button>
              </div>
              {isNew && (
                <button type="button" className="text-link mt-1 min-h-11 w-fit text-[13px]" onClick={loadDemo}>
                  <Sparkles className="size-3.5" aria-hidden /> Ver o painel com dados de demonstração
                </button>
              )}
            </section>
          )}
        </div>

        <section className={cn(panel, 'grid content-between gap-4')} aria-labelledby="semana">
          <div className="flex items-center justify-between">
            <h2 id="semana" className="font-sans text-[15px] font-semibold tracking-normal">
              Esta semana
            </h2>
            <ProgressRing value={Math.min(100, (stats.weekMinutes / goal) * 100)} size={40} stroke={4} label={`${stats.weekMinutes} de ${goal} minutos`} />
          </div>
          <p className="font-mono text-sm text-muted-foreground">
            <strong className="font-display text-3xl font-medium text-foreground">{stats.weekMinutes}</strong> / {goal} min
          </p>
          <div className="grid h-28 grid-cols-7 items-end gap-2" role="img" aria-label={`Minutos por dia: ${stats.week.map((d) => `${d.label} ${d.minutes}`).join(', ')}`}>
            {stats.week.map((d) => (
              <div key={d.key} className="grid h-full grid-rows-[1fr_auto] gap-1.5 text-center">
                <div className="flex items-end overflow-hidden rounded-sm bg-muted">
                  <div className={cn('w-full rounded-sm transition-[height] duration-700 ease-smooth', d.today ? 'bg-brand' : 'bg-surface-3', !d.minutes && 'opacity-0')} style={{ height: `${(d.minutes / maxDay) * 100}%` }} />
                </div>
                <span className={cn('font-mono text-[11px]', d.today ? 'text-brand' : 'text-faint')}>{d.label}</span>
              </div>
            ))}
          </div>
          <p className="text-[13px] text-muted-foreground">{stats.weekMinutes >= goal ? 'Objetivo semanal cumprido.' : `Faltam ${goal - stats.weekMinutes} min para o objetivo. Podes alterá-lo no perfil.`}</p>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <section className={panel} aria-labelledby="pendentes">
          {panelHead('pendentes', 'Exercícios pendentes', <Link to="/desafios?estado=pendentes" className={more} viewTransition>Ver todos</Link>)}
          {pending.length ? (
            <ul className="-mx-2 grid">
              {pending.map(({ ex, tried }) => {
                const where = lessonByExercise[ex.id]
                return (
                  <li key={ex.id}>
                    <Link to={where && state.enrolled[where.courseId] ? `/aprender/${where.courseId}/${where.lessonId}` : `/desafios/${ex.id}`} className="group grid min-h-12 grid-cols-[auto_1fr_auto] items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-accent/60" viewTransition>
                      <span className={cn('size-2 rounded-full', tried ? 'bg-warning' : 'bg-surface-3')} aria-hidden />
                      <span className="min-w-0">
                        <strong className="block truncate text-sm font-medium">{ex.title}</strong>
                        <small className="block truncate text-xs text-muted-foreground">{tried ? `Tentado ${state.exercises[ex.id].attempts}× · ainda por passar` : `${DIFFICULTY[ex.difficulty].label} · ${ex.topic}`}</small>
                      </span>
                      <ArrowRight className="size-3.5 text-faint transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className={empty}>Sem exercícios pendentes. Inscreve-te num curso ou escolhe um desafio.</p>
          )}
        </section>

        <section className={panel} aria-labelledby="cursos">
          {panelHead('cursos', 'Os teus cursos', <Link to="/cursos?ver=iniciados" className={more} viewTransition>Gerir</Link>)}
          {Object.keys(state.enrolled).length ? (
            <ul className="-mx-2 grid">
              {Object.keys(state.enrolled).map((id) => {
                const c = courseById[id]
                const p = courseProgress(state, c)
                return (
                  <li key={id}>
                    <Link to={`/cursos/${id}`} className="grid min-h-12 grid-cols-[auto_1fr_auto] items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-accent/60" viewTransition>
                      <LangMark language={c.language} size="sm" />
                      <span className="grid min-w-0 gap-1.5">
                        <strong className="truncate text-sm font-medium">{c.title}</strong>
                        <ProgressBar value={p.pct} label={`Progresso em ${c.title}`} className="h-1" />
                      </span>
                      <span className={cn('w-10 text-right font-mono text-xs', p.status === 'concluido' ? 'text-success' : 'text-muted-foreground')}>{p.status === 'concluido' ? '✓' : `${p.pct}%`}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className={empty}>Ainda não estás inscrito em nenhum curso.</p>
          )}
        </section>

        <section className={panel} aria-labelledby="recomendados">
          {panelHead('recomendados', 'Recomendados para ti')}
          <div className="grid grid-cols-1 gap-2">
            {recs.map((r) => (
              <CourseMini key={r.course.id} course={r.course} reason={r.reason} />
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className={panel} aria-labelledby="conquistas">
          {panelHead('conquistas', 'Conquistas recentes', <Link to="/perfil#conquistas" className={more} viewTransition>{Object.keys(state.unlocked).length}/{achievements.length}</Link>)}
          {recent.length ? (
            <ul className="grid gap-2">
              {recent.map(({ a, at }) => (
                <li key={a.id} className="grid grid-cols-[auto_1fr] items-center gap-3 rounded-md border bg-raised p-3">
                  <span className="grid size-9 place-items-center rounded-md bg-warning-soft text-warning">
                    <AchievementIcon name={a.icon} />
                  </span>
                  <span className="min-w-0">
                    <strong className="block text-sm font-medium">{a.title}</strong>
                    <small className="block truncate text-xs text-muted-foreground">
                      {a.description} · {relativeTime(at)}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={empty}>Conclui a primeira aula para desbloquear a primeira conquista.</p>
          )}
        </section>

        <section className={panel} aria-labelledby="atividade">
          {panelHead('atividade', 'Atividade recente')}
          {state.activity.length ? (
            <ol className="relative grid gap-0 border-l pl-5">
              {state.activity.slice(0, 6).map((a, i) => {
                const [verb, obj] = ACTIVITY_TEXT[a.type]?.(a) || ['', '']
                return (
                  <li key={i} className="relative flex flex-wrap items-baseline justify-between gap-x-3 py-2">
                    <span className={cn('absolute top-[15px] -left-[24.5px] size-2 rounded-full ring-4 ring-card', a.type === 'exercise' ? 'bg-success' : a.type === 'quiz' ? 'bg-warning' : a.type === 'enroll' ? 'bg-faint' : 'bg-brand')} aria-hidden />
                    <p className="text-sm text-muted-foreground">
                      {verb} <strong className="font-medium text-foreground">{obj}</strong>
                    </p>
                    <span className="font-mono text-[11px] text-faint">
                      {a.xp ? `+${a.xp} XP · ` : ''}
                      {relativeTime(a.at)}
                    </span>
                  </li>
                )
              })}
            </ol>
          ) : (
            <p className={empty}>
              <BookOpen className="inline size-3.5 align-[-2px]" aria-hidden /> A tua atividade aparece aqui à medida que estudas.
            </p>
          )}
        </section>
      </div>

      <NameModal open={askName} onClose={() => setAskName(false)} onDone={() => setAskName(false)} />
    </div>
  )
}
