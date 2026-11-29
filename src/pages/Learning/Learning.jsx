import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, CircleCheck, ExternalLink, ListTree, NotebookPen, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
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
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '../../components/ui/sheet'
import StatusMark from '../../components/reactbits/StatusMark'
import { cn } from '@/lib/utils'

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
    <nav className="px-2.5 pt-4 pb-8" aria-label="Aulas do curso">
      <div className="mb-3 flex items-center justify-between px-2">
        <span className="eyebrow">Conteúdo</span>
        <span className="font-mono text-xs text-muted-foreground">
          {p.done}/{p.total}
        </span>
      </div>
      {course.modules.map((m, mi) => (
        <div key={m.id} className="mb-4">
          <p className="flex items-baseline gap-2 px-2 py-1.5 text-[13px] font-semibold">
            <span className="font-mono text-[11px] font-normal text-faint">{String(mi + 1).padStart(2, '0')}</span>
            {m.title}
          </p>
          <ul>
            {m.lessons.map((l) => {
              const d = isLessonDone(state, l)
              const LT = LESSON_TYPES[l.type]
              const current = l.id === lesson.id
              return (
                <li key={l.id}>
                  <Link to={`/aprender/${course.id}/${l.id}`} className={cn('relative grid min-h-10 grid-cols-[auto_1fr_auto] items-center gap-2.5 rounded-md px-2 py-2 text-[13px] transition-colors hover:bg-accent/60', current ? 'bg-accent font-medium text-foreground before:absolute before:top-2 before:bottom-2 before:-left-2.5 before:w-0.5 before:rounded-full before:bg-brand' : d ? 'text-muted-foreground' : 'text-foreground/85')} aria-current={current ? 'page' : undefined} viewTransition>
                    <StatusMark status={d ? 'done' : current ? 'running' : 'pending'} progress={current && !d ? 0.3 : undefined} size={15} color="var(--faint)" doneColor="var(--success)" strike={false} />
                    <span className="truncate">{l.title}</span>
                    <LT.icon className="size-3.5 text-faint" aria-label={LT.label} />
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
    <div className="grid h-svh grid-rows-[56px_minmax(0,1fr)_64px] overflow-hidden bg-background">
      {/* ───────── Barra superior ───────── */}
      <header className="flex items-center justify-between gap-3 border-b bg-card px-2 sm:px-3">
        <div className="flex min-w-0 items-center gap-1">
          <IconButton label="Voltar ao curso" onClick={() => navigate(`/cursos/${course.id}`, { viewTransition: true })} side="bottom">
            <ChevronLeft className="size-[18px]" />
          </IconButton>
          {isNarrow ? (
            <IconButton label="Aulas do curso" onClick={() => setDrawer(true)} side="bottom" aria-expanded={drawer}>
              <ListTree className="size-[18px]" />
            </IconButton>
          ) : (
            <IconButton label={sidebar ? 'Esconder aulas' : 'Mostrar aulas'} onClick={() => setSidebar((v) => !v)} side="bottom">
              {sidebar ? <PanelLeftClose className="size-[18px]" /> : <PanelLeftOpen className="size-[18px]" />}
            </IconButton>
          )}
          <div className="ml-1 grid min-w-0 leading-tight">
            <Link to={`/cursos/${course.id}`} className="truncate text-sm font-medium hover:text-brand" viewTransition>
              {course.title}
            </Link>
            <span className="truncate font-mono text-[11px] text-faint">
              {module.title} · {index + 1} de {course.lessonCount}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <div className="mr-2 hidden items-center gap-2.5 sm:flex">
            <ProgressBar value={p.pct} label={`Progresso no curso: ${p.pct}%`} className="w-28" />
            <span className="w-9 font-mono text-xs text-muted-foreground">{p.pct}%</span>
          </div>
          <IconButton label={notesOpen ? 'Fechar apontamentos' : 'Apontamentos'} onClick={() => setNotesOpen((v) => !v)} aria-pressed={notesOpen} side="bottom">
            <NotebookPen className="size-[18px]" />
          </IconButton>
          <IconButton label="Sair para o painel" onClick={() => navigate('/painel', { viewTransition: true })} side="bottom">
            <X className="size-[18px]" />
          </IconButton>
        </div>
      </header>

      <div className={cn('grid min-h-0', showSidebar && notesOpen ? 'grid-cols-[288px_minmax(0,1fr)_320px]' : showSidebar ? 'grid-cols-[288px_minmax(0,1fr)]' : notesOpen ? 'grid-cols-[minmax(0,1fr)_320px] max-md:grid-cols-1' : 'grid-cols-1')}>
        {showSidebar && <aside className="td-reveal td-from-left overflow-y-auto border-r bg-raised">{outline}</aside>}

        <main id="conteudo" ref={contentRef} className={cn('min-h-0 overflow-y-auto outline-none', notesOpen && 'max-md:hidden')} tabIndex={-1}>
          {isPractice ? (
            <Playground
              exercise={lesson.exercise}
              courseId={course.id}
              next={{ label: nextLabel, onClick: goNext }}
              headerSlot={
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                  <T.icon className="size-3.5" aria-hidden /> {T.label} · {module.title}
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
      <footer className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-t bg-card px-2 sm:px-3">
        <Button variant="ghost" icon={ArrowLeft} onClick={() => prev && go(prev)} disabled={!prev} className="max-w-full justify-self-start">
          <span className="hidden truncate sm:inline">{prev ? prev.title : 'Início do curso'}</span>
        </Button>

        <div className="flex justify-center">
          {isPractice ? (
            <span className={cn('inline-flex items-center gap-2 text-[13px]', done ? 'text-success' : 'text-muted-foreground')}>
              {done ? (
                <>
                  <CircleCheck className="size-4" aria-hidden /> Exercício resolvido
                </>
              ) : (
                'Passa todos os testes para concluir'
              )}
            </span>
          ) : lesson.type === 'quiz' ? (
            <span className={cn('inline-flex items-center gap-2 text-[13px]', done ? 'text-success' : 'text-muted-foreground')}>
              {done ? (
                <>
                  <CircleCheck className="size-4" aria-hidden /> Quiz concluído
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

        <Button variant={done ? 'primary' : 'ghost'} iconRight={ArrowRight} onClick={goNext} className="max-w-full justify-self-end">
          <span className="hidden truncate sm:inline">{next ? next.title : 'Voltar ao curso'}</span>
        </Button>
      </footer>

      {/* ───────── Gaveta mobile ───────── */}
      {isNarrow && (
        <Sheet open={drawer} onOpenChange={setDrawer}>
          <SheetContent side="left" className="w-[88vw] gap-0 overflow-y-auto bg-raised p-0 sm:max-w-sm">
            <div className="flex h-14 items-center border-b px-4 pr-12">
              <SheetTitle className="truncate text-sm font-semibold">{course.title}</SheetTitle>
              <SheetDescription className="sr-only">Aulas do curso</SheetDescription>
            </div>
            {outline}
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}

/* ───────── Corpo da aula por tipo ───────── */
function LessonBody({ course, lesson, onNext, nextLabel }) {
  const T = LESSON_TYPES[lesson.type]
  const related = course.lessonList.filter((l) => l.moduleId === lesson.moduleId && l.type === 'pratica' && l.id !== lesson.id)
  const header = (
    <header className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
        <Tag>
          <T.icon className="size-3" aria-hidden /> {T.label}
        </Tag>
        {lesson.duration && <span className="font-mono text-xs">{formatDuration(lesson.duration)}</span>}
        {lesson.source && lesson.source !== 'hellodev' && (
          <Tag tone="warn">
            <ExternalLink className="size-3" aria-hidden /> {authors[lesson.source].name}
          </Tag>
        )}
      </div>
      <h1 className="text-[clamp(2rem,1.5rem+2vw,2.9rem)] leading-[1.08] tracking-[-0.025em]">{lesson.title}</h1>
    </header>
  )

  const footer = related.length > 0 && (
    <section className="mt-4 border-t pt-8" aria-labelledby="praticar">
      <h2 id="praticar" className="eyebrow mb-3 font-mono tracking-[0.08em]">
        Praticar este tema
      </h2>
      <ul className="grid gap-2">
        {related.map((l) => (
          <li key={l.id}>
            <Link to={`/aprender/${course.id}/${l.id}`} className="lift group grid grid-cols-[1fr_auto_auto] items-center gap-4 rounded-lg border bg-card px-4 py-3 hover:border-brand-line" viewTransition>
              <span className="font-medium">{l.title}</span>
              <small className="font-mono text-xs text-muted-foreground">{l.exercise ? `${l.exercise.difficulty === 'avancado' ? 'Avançado' : l.exercise.difficulty === 'intermedio' ? 'Intermédio' : 'Iniciante'} · ${l.duration} min` : ''}</small>
              <ArrowRight className="size-4 text-faint transition-colors group-hover:text-brand" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )

  if (lesson.type === 'conceito') {
    return (
      <div key={lesson.id} className="td-reveal td-from-bottom grid min-h-full lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.9fr)]">
        <article className="grid w-full max-w-[680px] content-start gap-8 justify-self-end px-5 pt-10 pb-24 sm:px-10">
          {header}
          <div>
            <Blocks blocks={lesson.blocks} />
          </div>
          {footer}
        </article>
        <div className="border-t bg-background p-4 sm:p-5 lg:sticky lg:top-0 lg:h-[calc(100svh-120px)] lg:overflow-y-auto lg:border-t-0 lg:border-l [&>section]:my-0">
          <TrySandbox lessonId={lesson.id} initial={lesson.sandbox} />
        </div>
      </div>
    )
  }

  if (lesson.type === 'quiz') {
    return (
      <article key={lesson.id} className="td-reveal td-from-bottom mx-auto grid max-w-[720px] gap-8 px-5 pt-10 pb-24 sm:px-10">
        {header}
        <p className="-mt-4 text-muted-foreground">Verificação rápida. Responde a todas e vê as explicações — erra à vontade, o objetivo é perceber.</p>
        <Quiz courseId={course.id} lessonId={lesson.id} questions={lesson.quiz} onNext={onNext} nextLabel={nextLabel} />
      </article>
    )
  }

  if (lesson.type === 'externa') {
    const a = authors[lesson.source]
    return (
      <article key={lesson.id} className="td-reveal td-from-bottom mx-auto grid max-w-[720px] gap-8 px-5 pt-10 pb-24 sm:px-10">
        {header}
        <aside className="grid gap-2 rounded-xl border border-warning/30 bg-warning-soft p-5" aria-label="Sobre a fonte">
          <span className="eyebrow text-warning!">Conteúdo externo</span>
          <p>
            <strong className="font-semibold">{a.name}</strong>
            {a.person !== a.name && <> · {a.person}</>}
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">{a.note} O Hello Dev escreveu este guia e aponta para o material original; não reproduz as aulas.</p>
          <a href={a.url} target="_blank" rel="noreferrer noopener" className="text-link w-fit text-sm">
            Página do autor <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </aside>
        <div>
          <Blocks blocks={lesson.blocks} />
        </div>
        {footer}
      </article>
    )
  }

  return (
    <article key={lesson.id} className="td-reveal td-from-bottom mx-auto grid max-w-[720px] gap-8 px-5 pt-10 pb-24 sm:px-10">
      {header}
      <div>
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
    <aside className="td-reveal td-from-right flex min-h-0 flex-col border-l bg-raised" aria-label="Apontamentos">
      <div className="flex items-start justify-between gap-2 border-b p-4 pr-2">
        <div className="grid min-w-0">
          <strong className="text-sm font-semibold">Apontamentos</strong>
          <span className="truncate text-xs text-muted-foreground">{lesson.title}</span>
        </div>
        <IconButton label="Fechar apontamentos" onClick={onClose} tooltip={false}>
          <X className="size-4" />
        </IconButton>
      </div>
      <label htmlFor="notes" className="sr-only">
        Apontamentos desta aula
      </label>
      <textarea id="notes" className="min-h-0 flex-1 resize-none bg-transparent p-4 text-sm leading-relaxed outline-none placeholder:text-faint" value={text} onChange={(e) => onChange(e.target.value)} placeholder="Escreve o que queres lembrar desta aula. Guardado automaticamente neste dispositivo." maxLength={4000} />
      <div className="flex justify-between border-t px-4 py-2.5 font-mono text-[11px] text-faint">
        <span aria-live="polite">{saved ? (text ? 'Guardado' : '') : 'A guardar…'}</span>
        <span>{text.length}/4000</span>
      </div>
    </aside>
  )
}

