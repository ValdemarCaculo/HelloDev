import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Check, Clock, ExternalLink, FlaskConical, Hammer, RotateCcw } from 'lucide-react'
import { courseById, CATEGORIES, formatDuration, tracks } from '../../data/courses'
import { authors, resolveResource } from '../../data/sources'
import { useProgress } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { courseProgress, nextLesson } from '../../utils/stats'
import { Breadcrumbs, Button, ProgressBar, Tag } from '../../components/ui'
import { FavoriteButton, LangMark, LevelMeter, SourceLabel } from '../../components/course/CourseBits'
import ModuleList from '../../components/course/ModuleList'
import NameModal from '../../components/progress/NameModal'
import NotFound from '../NotFound/NotFound'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { Link } from 'react-router-dom'
import { useShown } from '../../hooks/useShown'
import { cn } from '@/lib/utils'

export default function CourseDetails() {
  const { courseId } = useParams()
  const course = courseById[courseId]
  useDocumentTitle(course?.title || 'Curso não encontrado')
  const { state, enroll } = useProgress()
  const toast = useToast()
  const navigate = useNavigate()
  const [askName, setAskName] = useState(false)
  const shown = useShown([courseId])

  if (!course) return <NotFound title="Curso não encontrado" text="Este curso não existe ou mudou de endereço. Vê a lista completa de cursos." />

  const p = courseProgress(state, course)
  const enrolled = Boolean(state.enrolled[course.id])
  const next = nextLesson(state, course)
  const resumeId = state.lastByCourse[course.id]
  const resume = course.lessonList.find((l) => l.id === resumeId)
  const target = p.status === 'concluido' ? course.lessonList[0] : next || resume || course.lessonList[0]
  const resources = [...new Set(course.lessonList.flatMap((l) => (l.blocks || []).filter((b) => b.t === 'resources').flatMap((b) => b.ids)))].map(resolveResource).filter(Boolean)
  const inTracks = tracks.filter((t) => t.courses.includes(course.id))
  const author = authors[course.source]

  const goDashboard = () => navigate('/painel', { viewTransition: true })
  const onEnroll = () => {
    enroll(course.id)
    toast({ tone: 'success', title: 'Inscrição feita', message: `${course.title} está agora no teu painel.` })
    if (!state.user.name) setAskName(true)
    else goDashboard()
  }

  const cta =
    p.status === 'concluido' ? (
      <Button to={`/aprender/${course.id}/${target.id}`} variant="secondary" size="lg" icon={RotateCcw} block>
        Rever o curso
      </Button>
    ) : enrolled || p.done > 0 ? (
      <Button to={`/aprender/${course.id}/${target.id}`} variant="primary" size="lg" iconRight={ArrowRight} block>
        {p.done > 0 ? 'Continuar' : 'Começar a primeira aula'}
      </Button>
    ) : (
      <Button variant="primary" size="lg" iconRight={ArrowRight} block onClick={onEnroll}>
        Inscrever-me no curso
      </Button>
    )

  return (
    <div className="wrap pt-8 pb-24">
      <Breadcrumbs items={[{ label: 'Cursos', to: '/cursos' }, { label: course.title }]} />

      <header className={cn('t-stagger grid gap-10 border-b pt-8 pb-12 lg:grid-cols-[1fr_360px] lg:gap-16', shown && 'is-shown')}>
        <div className="grid content-start gap-5">
          <div className="t-stagger-line flex! items-center gap-4">
            <LangMark language={course.language} size="lg" />
            <div className="grid gap-1">
              <span className="eyebrow">{CATEGORIES[course.category]}</span>
              <SourceLabel source={course.source} withLink />
            </div>
          </div>
          <h1 className="t-stagger-line t-stagger-line--2 text-[clamp(2.2rem,1.5rem+2.8vw,3.8rem)] leading-[1.02] tracking-[-0.03em]">{course.title}</h1>
          <p className="t-stagger-line max-w-[62ch] text-lg leading-relaxed text-muted-foreground" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 2)' }}>{course.description}</p>
          <dl className="t-stagger-line mt-2 grid! grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4 [&>div]:grid [&>div]:gap-1 [&>div]:bg-card [&>div]:px-4 [&>div]:py-3 [&_dt]:eyebrow [&_dd]:inline-flex [&_dd]:items-center [&_dd]:gap-1.5 [&_dd]:text-sm" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 3)' }}>
            <div>
              <dt>Nível</dt>
              <dd>
                <LevelMeter level={course.level} />
              </dd>
            </div>
            <div>
              <dt>Duração</dt>
              <dd>
                <Clock className="size-3.5 text-muted-foreground" aria-hidden /> {formatDuration(course.duration)}
              </dd>
            </div>
            <div>
              <dt>{course.external ? 'Guias' : 'Aulas'}</dt>
              <dd>
                <BookOpen className="size-3.5 text-muted-foreground" aria-hidden /> {course.lessonCount}
              </dd>
            </div>
            <div>
              <dt>Exercícios</dt>
              <dd>
                <FlaskConical className="size-3.5 text-muted-foreground" aria-hidden /> {course.exerciseCount}
              </dd>
            </div>
          </dl>
        </div>

        <aside className="t-stagger-line grid content-start gap-5 self-start rounded-xl border bg-card p-6 lg:sticky lg:top-[calc(var(--nav-h)+24px)]" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 3)' }} aria-label="Inscrição e progresso">
          {p.status !== 'novo' ? (
            <div className="grid gap-2">
              <div className="flex items-baseline justify-between text-sm text-muted-foreground">
                <span>{p.status === 'concluido' ? 'Curso concluído' : 'O teu progresso'}</span>
                <strong className="font-display text-3xl font-medium text-foreground">{p.pct}%</strong>
              </div>
              <ProgressBar value={p.pct} label={`Progresso em ${course.title}`} />
              <span className="font-mono text-xs text-muted-foreground">
                {p.done} de {p.total} concluídas
              </span>
              {next && p.status !== 'concluido' && (
                <p className="mt-2 border-t pt-3 text-sm text-muted-foreground">
                  A seguir: <strong className="font-medium text-foreground">{next.title}</strong>
                </p>
              )}
            </div>
          ) : (
            <ul className="grid gap-2.5 text-sm [&_svg]:text-success [&>li]:flex [&>li]:items-center [&>li]:gap-2.5">
              <li>
                <Check className="size-3.5" aria-hidden /> Gratuito, sem conta
              </li>
              {course.exerciseCount > 0 && (
                <li>
                  <Check className="size-3.5" aria-hidden /> {course.exerciseCount} exercícios com avaliação
                </li>
              )}
              <li>
                <Check className="size-3.5" aria-hidden /> Progresso guardado neste dispositivo
              </li>
              {course.external && (
                <li>
                  <Check className="size-3.5" aria-hidden /> Guia original + ligações para {author.name}
                </li>
              )}
            </ul>
          )}
          {cta}
          <div className="-my-1 flex items-center gap-1 border-t pt-3 text-[13px] text-muted-foreground">
            <FavoriteButton courseId={course.id} title={course.title} />
            <span>{state.favorites.includes(course.id) ? 'Nos teus favoritos' : 'Guardar nos favoritos'}</span>
          </div>
        </aside>
      </header>

      <div className="grid gap-12 pt-12 lg:grid-cols-[1fr_300px] lg:gap-16">
        <div className="grid content-start gap-14">
          <section aria-labelledby="objetivos">
            <h2 id="objetivos" className="mb-5 text-2xl">O que vais aprender</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {course.objectives.map((o) => (
                <li key={o} className="flex gap-3 rounded-lg border bg-card p-4 text-[15px] leading-snug">
                  <Check className="mt-0.5 size-4 flex-none text-brand" aria-hidden />
                  {o}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="programa">
            <h2 id="programa" className="mb-5 text-2xl">Conteúdo programático</h2>
            <ModuleList course={course} />
          </section>

          {course.projects.length > 0 && (
            <section aria-labelledby="projeto">
              <h2 id="projeto" className="mb-5 text-2xl">Projeto do curso</h2>
              {course.projects.map((pr) => (
                <div key={pr.title} className="grid grid-cols-[auto_1fr] gap-4 rounded-xl border border-brand-line bg-brand-soft p-5">
                  <span className="grid size-10 place-items-center rounded-md bg-card text-brand"><Hammer className="size-[18px]" aria-hidden /></span>
                  <div>
                    <strong className="block font-display text-lg font-medium">{pr.title}</strong>
                    <p className="mt-1 text-muted-foreground">{pr.text}</p>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        <aside className="grid content-start gap-8 [&_h2]:eyebrow [&_h2]:mb-3 [&_h2]:font-mono [&_h2]:tracking-[0.08em]">
          <section aria-labelledby="competencias">
            <h2 id="competencias">
              Competências
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {course.skills.map((k) => (
                <Tag key={k}>{k}</Tag>
              ))}
            </div>
          </section>
          <section aria-labelledby="prereq">
            <h2 id="prereq">
              Pré-requisitos
            </h2>
            <ul className="grid gap-2 text-sm text-muted-foreground">
              {course.prerequisites.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </section>
          {inTracks.length > 0 && (
            <section aria-labelledby="trilhas">
              <h2 id="trilhas">
                Faz parte de
              </h2>
              <ul className="grid gap-1 text-sm">
                {inTracks.map((t) => (
                  <li key={t.id}>
                    <Link to={`/trilhas#${t.id}`} className="text-link" viewTransition>
                      {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {resources.length > 0 && (
            <section aria-labelledby="fontes">
              <h2 id="fontes">
                Materiais externos
              </h2>
              <ul className="grid gap-1.5">
                {resources.map((r) => (
                  <li key={r.id}>
                    <a href={r.url} target="_blank" rel="noreferrer noopener" className="grid gap-0.5 rounded-md border bg-card px-3 py-2.5 transition-colors hover:border-brand-line">
                      <span className="text-sm font-medium">{r.title}</span>
                      <small className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        {r.authorName} · {r.kind} <ExternalLink className="size-3" aria-hidden />
                      </small>
                    </a>
                  </li>
                ))}
              </ul>
              {course.external && <p className="mt-3 text-xs leading-relaxed text-faint">{author.note}</p>}
            </section>
          )}
        </aside>
      </div>

      <NameModal
        open={askName}
        onClose={() => {
          setAskName(false)
          goDashboard()
        }}
        onDone={() => {
          setAskName(false)
          goDashboard()
        }}
        title="Antes de começar: como te chamamos?"
      />
    </div>
  )
}
