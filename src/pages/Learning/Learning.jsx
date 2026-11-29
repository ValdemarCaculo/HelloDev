import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, CircleCheck, Circle, ExternalLink, ListTree, NotebookPen, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { findLesson, formatDuration } from '../../data/courses'
import { authors } from '../../data/sources'
import { useProgress, useStudyTimer } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { courseProgress, isLessonDone } from '../../utils/stats'
import { Button, IconButton, ProgressBar, Tag } from '../../components/ui'
import Blocks from '../../components/lesson/Blocks'
import TrySandbox from '../../components/lesson/TrySandbox'
import Quiz from '../../components/quiz/Quiz'
import Playground from '../../components/playground/Playground'
import { LESSON_TYPES } from '../../components/lesson/lessonMeta'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import NotFound from '../NotFound/NotFound'
import s from './Learning.module.css'

export default function Learning() {
  const { courseId, lessonId } = useParams()
  const { course, lesson, index } = findLesson(courseId, lessonId)
  useDocumentTitle(lesson ? `${lesson.title} — ${course.title}` : 'Aula não encontrada')
  const { state, visit, completeLesson, uncompleteLesson } = useProgress()
  const toast = useToast()
  const navigate = useNavigate()
  const isNarrow = useMediaQuery('(max-width: 1024px)')
  const [sidebar, setSidebar] = useState(true)
  const [drawer, setDrawer] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)
  const contentRef = useRef(null)
  useStudyTimer(Boolean(lesson))

  useEffect(() => {
    if (!lesson) return
    visit(courseId, lessonId)
    setDrawer(false)
    contentRef.current?.scrollTo?.(0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, lessonId])

  useEffect(() => {
    if (!drawer) return
    const onKey = (e) => e.key === 'Escape' && setDrawer(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawer])

  if (!course || !lesson) {
    return (
      <main id="conteudo">
        <NotFound title="Aula não encontrada" text="Esta aula não existe neste curso. Volta à lista de cursos para escolheres outra." />
      </main>
    )
  }

  const prev = course.lessonList[index - 1]
  const next = course.lessonList[index + 1]
  const done = isLessonDone(state, lesson)
  const p = courseProgress(state, course)
  const module = course.modules.find((m) => m.id === lesson.moduleId)
  const T = LESSON_TYPES[lesson.type]
  const isPractice = lesson.type === 'pratica'

  const go = (l) => navigate(`/aprender/${course.id}/${l.id}`, { viewTransition: true })
  const goNext = () => (next ? go(next) : navigate(`/cursos/${course.id}`, { viewTransition: true }))
  const nextLabel = next ? 'Próxima aula' : 'Voltar ao curso'

  const toggleDone = () => {
    if (done) {
      uncompleteLesson(lesson.id)
      return
    }
    completeLesson(course.id, lesson.id)
    const willFinish = p.done + 1 === p.total
    toast({
      tone: 'success',
      title: willFinish ? 'Curso concluído' : 'Aula concluída',
      message: willFinish ? `Terminaste ${course.title}. +10 XP` : next ? `+10 XP · A seguir: ${next.title}` : '+10 XP',
    })
  }

  const outline = (
    <nav className={s.outline} aria-label="Aulas do curso">
      <div className={s.outlineHead}>
        <span className="label">Conteúdo</span>
        <span className={s.outlineCount}>
          {p.done}/{p.total}
        </span>
      </div>
      {course.modules.map((m, mi) => (
        <div key={m.id} className={s.outlineModule}>
          <p className={s.outlineModTitle}>
            <span>{String(mi + 1).padStart(2, '0')}</span>
            {m.title}
          </p>
          <ul>
            {m.lessons.map((l) => {
              const d = isLessonDone(state, l)
              const LT = LESSON_TYPES[l.type]
              const current = l.id === lesson.id
              return (
                <li key={l.id}>
                  <Link to={`/aprender/${course.id}/${l.id}`} className={s.outlineItem} aria-current={current ? 'page' : undefined} data-done={d || undefined} viewTransition>
                    {d ? <CircleCheck size={15} className={s.oDone} aria-label="Concluída" /> : <Circle size={15} className={s.oTodo} aria-label="Por fazer" />}
                    <span className={s.oTitle}>{l.title}</span>
                    <LT.icon size={13} className={s.oType} aria-label={LT.label} />
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )

  const showSidebar = !isNarrow && sidebar

  return (
    <div className={s.app} data-practice={isPractice || undefined}>
      {/* ───────── Barra superior ───────── */}
      <header className={s.top}>
        <div className={s.topLeft}>
          <IconButton label="Voltar ao curso" onClick={() => navigate(`/cursos/${course.id}`, { viewTransition: true })} side="bottom">
            <ChevronLeft size={18} />
          </IconButton>
          {isNarrow ? (
            <IconButton label="Aulas do curso" onClick={() => setDrawer(true)} side="bottom" aria-expanded={drawer}>
              <ListTree size={18} />
            </IconButton>
          ) : (
            <IconButton label={sidebar ? 'Esconder aulas' : 'Mostrar aulas'} onClick={() => setSidebar((v) => !v)} side="bottom">
              {sidebar ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
            </IconButton>
          )}
          <div className={s.topTitle}>
            <Link to={`/cursos/${course.id}`} className={s.courseName}>
              {course.title}
            </Link>
            <span className={s.position}>
              {module.title} · {index + 1} de {course.lessonCount}
            </span>
          </div>
        </div>
        <div className={s.topRight}>
          <div className={s.topProgress}>
            <ProgressBar value={p.pct} label={`Progresso no curso: ${p.pct}%`} />
            <span>{p.pct}%</span>
          </div>
          <IconButton label={notesOpen ? 'Fechar apontamentos' : 'Apontamentos'} onClick={() => setNotesOpen((v) => !v)} aria-pressed={notesOpen} side="bottom">
            <NotebookPen size={18} />
          </IconButton>
          <IconButton label="Sair para o painel" onClick={() => navigate('/painel', { viewTransition: true })} side="bottom">
            <X size={18} />
          </IconButton>
        </div>
      </header>

      <div className={s.body} data-sidebar={showSidebar || undefined} data-notes={notesOpen || undefined}>
        {showSidebar && <aside className={s.sidebar}>{outline}</aside>}

        <main id="conteudo" ref={contentRef} className={s.content} tabIndex={-1} data-type={lesson.type}>
          {isPractice ? (
            <Playground
              exercise={lesson.exercise}
              courseId={course.id}
              next={{ label: nextLabel, onClick: goNext }}
              headerSlot={
                <span className={s.practiceKicker}>
                  <T.icon size={14} aria-hidden /> {T.label} · {module.title}
                </span>
              }
            />
          ) : (
            <LessonBody course={course} lesson={lesson} onNext={goNext} nextLabel={nextLabel} />
          )}
        </main>

        {notesOpen && <NotesPanel course={course} lesson={lesson} onClose={() => setNotesOpen(false)} />}
      </div>

      {/* ───────── Barra inferior ───────── */}
      <footer className={s.bottom}>
        <Button variant="ghost" icon={ArrowLeft} onClick={() => prev && go(prev)} disabled={!prev} className={s.navBtn}>
          <span className={s.navText}>{prev ? prev.title : 'Início do curso'}</span>
        </Button>

        <div className={s.center}>
          {isPractice ? (
            <span className={s.practiceState} data-done={done || undefined}>
              {done ? (
                <>
                  <CircleCheck size={16} aria-hidden /> Exercício resolvido
                </>
              ) : (
                'Passa todos os testes para concluir'
              )}
            </span>
          ) : lesson.type === 'quiz' ? (
            <span className={s.practiceState} data-done={done || undefined}>
              {done ? (
                <>
                  <CircleCheck size={16} aria-hidden /> Quiz concluído
                </>
              ) : (
                'Acerta 60% para concluir'
              )}
            </span>
          ) : (
            <Button variant={done ? 'secondary' : 'primary'} icon={done ? CircleCheck : Check} onClick={toggleDone} aria-pressed={done}>
              {done ? 'Concluída' : 'Marcar como concluída'}
            </Button>
          )}
        </div>

        <Button variant={done ? 'primary' : 'ghost'} iconRight={ArrowRight} onClick={goNext} className={s.navBtn}>
          <span className={s.navText}>{next ? next.title : 'Voltar ao curso'}</span>
        </Button>
      </footer>

      {/* ───────── Gaveta mobile ───────── */}
      {isNarrow && drawer && (
        <div className={s.drawerBackdrop} onMouseDown={(e) => e.target === e.currentTarget && setDrawer(false)}>
          <div className={s.drawer} role="dialog" aria-modal="true" aria-label="Aulas do curso">
            <div className={s.drawerHead}>
              <strong>{course.title}</strong>
              <IconButton label="Fechar" onClick={() => setDrawer(false)} tooltip={false}>
                <X size={18} />
              </IconButton>
            </div>
            {outline}
          </div>
        </div>
      )}
    </div>
  )
}

/* ───────── Corpo da aula por tipo ───────── */
function LessonBody({ course, lesson, onNext, nextLabel }) {
  const T = LESSON_TYPES[lesson.type]
  const related = course.lessonList.filter((l) => l.moduleId === lesson.moduleId && l.type === 'pratica' && l.id !== lesson.id)
  const header = (
    <header className={s.lessonHead}>
      <div className={s.lessonKicker}>
        <Tag>
          <T.icon size={12} aria-hidden /> {T.label}
        </Tag>
        {lesson.duration && <span>{formatDuration(lesson.duration)}</span>}
        {lesson.source && lesson.source !== 'hellodev' && (
          <Tag tone="warn">
            <ExternalLink size={12} aria-hidden /> {authors[lesson.source].name}
          </Tag>
        )}
      </div>
      <h1>{lesson.title}</h1>
    </header>
  )

  const footer = related.length > 0 && (
    <section className={s.related} aria-labelledby="praticar">
      <h2 id="praticar" className="label">
        Praticar este tema
      </h2>
      <ul>
        {related.map((l) => (
          <li key={l.id}>
            <Link to={`/aprender/${course.id}/${l.id}`} className={s.relatedItem} viewTransition>
              <span>{l.title}</span>
              <small>{l.exercise ? `${l.exercise.difficulty === 'avancado' ? 'Avançado' : l.exercise.difficulty === 'intermedio' ? 'Intermédio' : 'Iniciante'} · ${l.duration} min` : ''}</small>
              <ArrowRight size={16} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )

  if (lesson.type === 'conceito') {
    return (
      <div className={s.concept}>
        <article className={s.conceptText}>
          {header}
          <div className={s.flow}>
            <Blocks blocks={lesson.blocks} />
          </div>
          {footer}
        </article>
        <div className={s.conceptTry}>
          <TrySandbox lessonId={lesson.id} initial={lesson.sandbox} />
        </div>
      </div>
    )
  }

  if (lesson.type === 'quiz') {
    return (
      <article className={s.reading}>
        {header}
        <p className={s.quizIntro}>Verificação rápida. Responde a todas e vê as explicações — erra à vontade, o objetivo é perceber.</p>
        <Quiz courseId={course.id} lessonId={lesson.id} questions={lesson.quiz} onNext={onNext} nextLabel={nextLabel} />
      </article>
    )
  }

  if (lesson.type === 'externa') {
    const a = authors[lesson.source]
    return (
      <article className={s.reading}>
        {header}
        <aside className={s.sourceCard} aria-label="Sobre a fonte">
          <span className="label">Conteúdo externo</span>
          <p>
            <strong>{a.name}</strong>
            {a.person !== a.name && <> · {a.person}</>}
          </p>
          <p className={s.sourceNote}>{a.note} O Hello Dev escreveu este guia e aponta para o material original; não reproduz as aulas.</p>
          <a href={a.url} target="_blank" rel="noreferrer noopener" className={s.sourceLink}>
            Página do autor <ExternalLink size={13} aria-hidden />
          </a>
        </aside>
        <div className={s.flow}>
          <Blocks blocks={lesson.blocks} />
        </div>
        {footer}
      </article>
    )
  }

  return (
    <article className={s.reading}>
      {header}
      <div className={s.flow}>
        <Blocks blocks={lesson.blocks} />
      </div>
      {footer}
    </article>
  )
}

/* ───────── Apontamentos ───────── */
function NotesPanel({ course, lesson, onClose }) {
  const { state, saveNote } = useProgress()
  const [text, setText] = useState(state.notes[lesson.id]?.text || '')
  const [saved, setSaved] = useState(true)
  const timer = useRef()

  useEffect(() => {
    setText(state.notes[lesson.id]?.text || '')
    setSaved(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id])

  const onChange = (v) => {
    setText(v)
    setSaved(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      saveNote(course.id, lesson.id, v)
      setSaved(true)
    }, 500)
  }

  return (
    <aside className={s.notes} aria-label="Apontamentos">
      <div className={s.notesHead}>
        <div>
          <strong>Apontamentos</strong>
          <span className={s.notesSub}>{lesson.title}</span>
        </div>
        <IconButton label="Fechar apontamentos" onClick={onClose} tooltip={false}>
          <X size={16} />
        </IconButton>
      </div>
      <label htmlFor="notes" className="sr-only">
        Apontamentos desta aula
      </label>
      <textarea id="notes" className={s.notesArea} value={text} onChange={(e) => onChange(e.target.value)} placeholder="Escreve o que queres lembrar desta aula. Guardado automaticamente neste dispositivo." maxLength={4000} />
      <div className={s.notesFoot}>
        <span aria-live="polite">{saved ? (text ? 'Guardado' : '') : 'A guardar…'}</span>
        <span>{text.length}/4000</span>
      </div>
    </aside>
  )
}

