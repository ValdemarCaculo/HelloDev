import { Link } from 'react-router-dom'
import { ArrowUpRight, BookOpen, Clock, ExternalLink, Heart } from 'lucide-react'
import { LEVELS, formatDuration } from '../../data/courses'
import { authors } from '../../data/sources'
import { useProgress } from '../../context/ProgressContext'
import { courseProgress } from '../../utils/stats'
import { IconButton, ProgressBar, Tag, cx } from '../ui'
import s from './course.module.css'

const LANG_SHORT = { JavaScript: 'JS', HTML: 'HTML', Git: 'GIT', Java: 'JAVA', TypeScript: 'TS', CSS: 'CSS' }

export function LangMark({ language, size = 'md' }) {
  return (
    <span className={s.lang} data-size={size} data-lang={LANG_SHORT[language] || language} title={language}>
      {LANG_SHORT[language] || language}
    </span>
  )
}

export function LevelMeter({ level }) {
  const n = { iniciante: 1, intermedio: 2, avancado: 3 }[level] || 1
  return (
    <span className={s.level} aria-label={`Nível: ${LEVELS[level]}`}>
      <span className={s.levelBars} aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} data-on={i <= n || undefined} />
        ))}
      </span>
      {LEVELS[level]}
    </span>
  )
}

export function SourceLabel({ source, withLink }) {
  const a = authors[source]
  if (!a) return null
  if (source === 'hellodev') return <span className={s.source}>Hello Dev · original</span>
  return (
    <span className={s.source} data-external>
      <ExternalLink size={12} aria-hidden />
      {withLink ? (
        <a href={a.url} target="_blank" rel="noreferrer noopener">
          {a.name}
        </a>
      ) : (
        a.name
      )}
      <span className="sr-only"> (conteúdo externo)</span>
    </span>
  )
}

export function StatusTag({ status, pct }) {
  if (status === 'concluido') return <Tag tone="accent" dot>Concluído</Tag>
  if (status === 'em-curso') return <Tag dot>{pct}% feito</Tag>
  return null
}

export function FavoriteButton({ courseId, title }) {
  const { state, toggleFavorite } = useProgress()
  const on = state.favorites.includes(courseId)
  return (
    <IconButton
      label={on ? `Remover ${title} dos favoritos` : `Guardar ${title} nos favoritos`}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleFavorite(courseId)
      }}
    >
      <Heart size={16} fill={on ? 'currentColor' : 'none'} />
    </IconButton>
  )
}

/* Linha de curso: usada nas listas — compacta, escaneável, sem "card" */
export function CourseRow({ course }) {
  const { state } = useProgress()
  const p = courseProgress(state, course)
  return (
    <li className={s.row}>
      <Link to={`/cursos/${course.id}`} className={s.rowLink} viewTransition>
        <LangMark language={course.language} />
        <div className={s.rowMain}>
          <div className={s.rowTitle}>
            <h3>{course.title}</h3>
            <StatusTag status={p.status} pct={p.pct} />
          </div>
          <p className={s.rowDesc}>{course.tagline}</p>
          <div className={s.rowMeta}>
            <LevelMeter level={course.level} />
            <span>
              <BookOpen size={13} aria-hidden /> {course.lessonCount} {course.external ? 'guias' : 'aulas'}
            </span>
            <span>
              <Clock size={13} aria-hidden /> {formatDuration(course.duration)}
            </span>
            <SourceLabel source={course.source} />
          </div>
        </div>
        <div className={s.rowSide}>
          {p.status === 'em-curso' && <ProgressBar value={p.pct} label={`Progresso em ${course.title}`} className={s.rowBar} />}
          <ArrowUpRight size={18} className={s.rowArrow} aria-hidden />
        </div>
      </Link>
      <div className={s.rowFav}>
        <FavoriteButton courseId={course.id} title={course.title} />
      </div>
    </li>
  )
}

/* Bloco compacto para recomendações */
export function CourseMini({ course, reason, className }) {
  return (
    <Link to={`/cursos/${course.id}`} className={cx(s.mini, className)} viewTransition>
      <LangMark language={course.language} size="sm" />
      <div className={s.miniBody}>
        <strong>{course.title}</strong>
        <span>{reason || `${LEVELS[course.level]} · ${course.lessonCount} ${course.external ? 'guias' : 'aulas'}`}</span>
      </div>
      <ArrowUpRight size={16} aria-hidden className={s.rowArrow} />
    </Link>
  )
}
