import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, GraduationCap, Zap } from 'lucide-react'
import { exerciseById, exercises, xpFor } from '../../data/exercises'
import { courseById, lessonByExercise } from '../../data/courses'
import { useProgress, useStudyTimer } from '../../context/ProgressContext'
import Playground from '../../components/playground/Playground'
import { IconButton } from '../../components/ui'
import NotFound from '../NotFound/NotFound'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import s from './Challenge.module.css'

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
    <div className={s.app}>
      <header className={s.top}>
        <div className={s.left}>
          <IconButton label="Voltar aos desafios" onClick={() => navigate('/desafios', { viewTransition: true })} side="bottom">
            <ChevronLeft size={18} />
          </IconButton>
          <div className={s.title}>
            <Link to="/desafios" className={s.crumb}>
              Desafios
            </Link>
            <span className={s.pos}>
              {idx + 1} de {exercises.length}
            </span>
          </div>
        </div>
        <div className={s.right}>
          {inCourse && (
            <Link to={`/aprender/${inCourse.courseId}/${inCourse.lessonId}`} className={s.course}>
              <GraduationCap size={14} aria-hidden />
              <span>{courseById[inCourse.courseId].title}</span>
            </Link>
          )}
          <span className={s.xp} aria-label={`${record?.xp ?? xpFor(exercise)} XP`}>
            <Zap size={13} aria-hidden /> {record?.status === 'solved' ? `+${record.xp}` : xpFor(exercise)} XP
          </span>
          <IconButton label="Desafio anterior" disabled={!prev} onClick={() => navigate(`/desafios/${prev.id}`)} side="bottom">
            <ChevronLeft size={18} />
          </IconButton>
          <IconButton label="Desafio seguinte" disabled={!nextEx} onClick={() => navigate(`/desafios/${nextEx.id}`)} side="bottom">
            <ChevronRight size={18} />
          </IconButton>
        </div>
      </header>
      <main id="conteudo" className={s.main}>
        <Playground exercise={exercise} next={nextUnsolved ? { label: 'Próximo desafio', onClick: () => navigate(`/desafios/${nextUnsolved.id}`) } : { label: 'Ver todos os desafios', onClick: () => navigate('/desafios') }} />
      </main>
    </div>
  )
}
