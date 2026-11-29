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
import s from './CourseDetails.module.css'

export default function CourseDetails() {
  const { courseId } = useParams()
  const course = courseById[courseId]
  useDocumentTitle(course?.title || 'Curso não encontrado')
  const { state, enroll } = useProgress()
  const toast = useToast()
  const navigate = useNavigate()
  const [askName, setAskName] = useState(false)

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
    <div className={`wrap ${s.page}`}>
      <Breadcrumbs items={[{ label: 'Cursos', to: '/cursos' }, { label: course.title }]} />

      <header className={s.header}>
        <div className={s.headMain}>
          <div className={`enter ${s.kicker}`}>
            <LangMark language={course.language} size="lg" />
            <div>
              <span className="label">{CATEGORIES[course.category]}</span>
              <SourceLabel source={course.source} withLink />
            </div>
          </div>
          <h1 className="enter">{course.title}</h1>
          <p className={`enter-2 ${s.desc}`}>{course.description}</p>
          <dl className={`enter-2 ${s.meta}`}>
            <div>
              <dt>Nível</dt>
              <dd>
                <LevelMeter level={course.level} />
              </dd>
            </div>
            <div>
              <dt>Duração</dt>
              <dd>
                <Clock size={14} aria-hidden /> {formatDuration(course.duration)}
              </dd>
            </div>
            <div>
              <dt>{course.external ? 'Guias' : 'Aulas'}</dt>
              <dd>
                <BookOpen size={14} aria-hidden /> {course.lessonCount}
              </dd>
            </div>
            <div>
              <dt>Exercícios</dt>
              <dd>
                <FlaskConical size={14} aria-hidden /> {course.exerciseCount}
              </dd>
            </div>
          </dl>
        </div>

        <aside className={`enter-3 ${s.panel}`} aria-label="Inscrição e progresso">
          {p.status !== 'novo' ? (
            <div className={s.progress}>
              <div className={s.progressRow}>
                <span>{p.status === 'concluido' ? 'Curso concluído' : 'O teu progresso'}</span>
                <strong>{p.pct}%</strong>
              </div>
              <ProgressBar value={p.pct} label={`Progresso em ${course.title}`} />
              <span className={s.progressSub}>
                {p.done} de {p.total} concluídas
              </span>
              {next && p.status !== 'concluido' && (
                <p className={s.next}>
                  A seguir: <strong>{next.title}</strong>
                </p>
              )}
            </div>
          ) : (
            <ul className={s.includes}>
              <li>
                <Check size={14} aria-hidden /> Gratuito, sem conta
              </li>
              {course.exerciseCount > 0 && (
                <li>
                  <Check size={14} aria-hidden /> {course.exerciseCount} exercícios com avaliação
                </li>
              )}
              <li>
                <Check size={14} aria-hidden /> Progresso guardado neste dispositivo
              </li>
              {course.external && (
                <li>
                  <Check size={14} aria-hidden /> Guia original + ligações para {author.name}
                </li>
              )}
            </ul>
          )}
          {cta}
          <div className={s.panelFoot}>
            <FavoriteButton courseId={course.id} title={course.title} />
            <span>{state.favorites.includes(course.id) ? 'Nos teus favoritos' : 'Guardar nos favoritos'}</span>
          </div>
        </aside>
      </header>

      <div className={s.body}>
        <div className={s.main}>
          <section aria-labelledby="objetivos" className={s.block}>
            <h2 id="objetivos">O que vais aprender</h2>
            <ul className={s.objectives}>
              {course.objectives.map((o) => (
                <li key={o}>
                  <Check size={16} aria-hidden />
                  {o}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="programa" className={s.block}>
            <h2 id="programa">Conteúdo programático</h2>
            <ModuleList course={course} />
          </section>

          {course.projects.length > 0 && (
            <section aria-labelledby="projeto" className={s.block}>
              <h2 id="projeto">Projeto do curso</h2>
              {course.projects.map((pr) => (
                <div key={pr.title} className={s.project}>
                  <Hammer size={18} aria-hidden />
                  <div>
                    <strong>{pr.title}</strong>
                    <p>{pr.text}</p>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        <aside className={s.side}>
          <section aria-labelledby="competencias">
            <h2 id="competencias" className="label">
              Competências
            </h2>
            <div className={s.skills}>
              {course.skills.map((k) => (
                <Tag key={k}>{k}</Tag>
              ))}
            </div>
          </section>
          <section aria-labelledby="prereq">
            <h2 id="prereq" className="label">
              Pré-requisitos
            </h2>
            <ul className={s.plain}>
              {course.prerequisites.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </section>
          {inTracks.length > 0 && (
            <section aria-labelledby="trilhas">
              <h2 id="trilhas" className="label">
                Faz parte de
              </h2>
              <ul className={s.plain}>
                {inTracks.map((t) => (
                  <li key={t.id}>
                    <Link to={`/trilhas#${t.id}`} className={s.link}>
                      {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {resources.length > 0 && (
            <section aria-labelledby="fontes" className={s.sources}>
              <h2 id="fontes" className="label">
                Materiais externos
              </h2>
              <ul>
                {resources.map((r) => (
                  <li key={r.id}>
                    <a href={r.url} target="_blank" rel="noreferrer noopener">
                      <span>{r.title}</span>
                      <small>
                        {r.authorName} · {r.kind} <ExternalLink size={11} aria-hidden />
                      </small>
                    </a>
                  </li>
                ))}
              </ul>
              {course.external && <p className={s.note}>{author.note}</p>}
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
