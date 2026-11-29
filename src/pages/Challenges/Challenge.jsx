import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, GraduationCap, Zap } from 'lucide-react'
import { exerciseById, exercises, xpFor } from '../../data/exercises'
import { courseById, lessonByExercise } from '../../data/courses'
import { useProgress, useStudyTimer } from '../../context/ProgressContext'
import Playground from '../../components/playground/Playground'
import { IconButton } from '../../components/ui'
import NotFound from '../NotFound/NotFound'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Challenge() {
  const { exerciseId } = useParams()
  const exercise = exerciseById[exerciseId]
  useDocumentTitle(exercise ? `Desafio: ${exercise.title}` : 'Desafio não encontrado')
  const { state } = useProgress()
  const navigate = useNavigate()
  useStudyTimer(Boolean(exercise))

  if (!exercise) {
    return (
      <main id="conteudo">
        <NotFound title="Desafio não encontrado" text="Este desafio não existe. Vê a lista completa de desafios." />
      </main>
    )
  }

  const idx = exercises.findIndex((e) => e.id === exercise.id)
  const prev = exercises[idx - 1]
  const nextEx = exercises[idx + 1]
  const nextUnsolved = exercises.slice(idx + 1).concat(exercises.slice(0, idx)).find((e) => state.exercises[e.id]?.status !== 'solved')
  const inCourse = lessonByExercise[exercise.id]
  const record = state.exercises[exercise.id]

  return (
    <div className="flex h-svh flex-col">
      <header className="flex h-14 flex-none items-center justify-between gap-3 border-b bg-card px-2 sm:px-3">
        <div className="flex min-w-0 items-center gap-2">
          <IconButton label="Voltar aos desafios" onClick={() => navigate('/desafios', { viewTransition: true })} side="bottom">
            <ChevronLeft className="size-[18px]" />
          </IconButton>
          <div className="flex items-baseline gap-2">
            <Link to="/desafios" className="text-sm font-medium hover:text-brand" viewTransition>
              Desafios
            </Link>
            <span className="font-mono text-xs text-faint">
              {idx + 1} de {exercises.length}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {inCourse && (
            <Link to={`/aprender/${inCourse.courseId}/${inCourse.lessonId}`} className="hidden min-h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground md:inline-flex" viewTransition>
              <GraduationCap className="size-3.5" aria-hidden />
              <span>{courseById[inCourse.courseId].title}</span>
            </Link>
          )}
          <span className="inline-flex h-9 items-center gap-1 rounded-md bg-brand-soft px-2.5 font-mono text-xs text-brand" aria-label={`${record?.xp ?? xpFor(exercise)} XP`}>
            <Zap className="size-3" aria-hidden /> {record?.status === 'solved' ? `+${record.xp}` : xpFor(exercise)} XP
          </span>
          <IconButton label="Desafio anterior" disabled={!prev} onClick={() => navigate(`/desafios/${prev.id}`)} side="bottom">
            <ChevronLeft className="size-[18px]" />
          </IconButton>
          <IconButton label="Desafio seguinte" disabled={!nextEx} onClick={() => navigate(`/desafios/${nextEx.id}`)} side="bottom">
            <ChevronRight className="size-[18px]" />
          </IconButton>
        </div>
      </header>
      <main id="conteudo" className="min-h-0 flex-1">
        <Playground exercise={exercise} next={nextUnsolved ? { label: 'Próximo desafio', onClick: () => navigate(`/desafios/${nextUnsolved.id}`) } : { label: 'Ver todos os desafios', onClick: () => navigate('/desafios') }} />
      </main>
    </div>
  )
}
