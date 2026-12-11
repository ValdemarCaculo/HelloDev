import { Link } from 'react-router-dom'
import { ArrowUpRight, BookOpen, Clock, ExternalLink, Heart } from 'lucide-react'
import { SiGit, SiHtml5, SiJavascript, SiOpenjdk, SiTypescript } from 'react-icons/si'
import { LEVELS, formatDuration } from '../../data/courses'
import { authors } from '../../data/sources'
import { useProgress } from '../../context/ProgressContext'
import { courseProgress } from '../../utils/stats'
import { IconButton, ProgressBar, Tag } from '../ui'
import { cn } from '@/lib/utils'

// Ícone de cada tecnologia, na cor da marca
export const LANGS = {
  JavaScript: { Icon: SiJavascript, color: '#F7DF1E' },
  HTML: { Icon: SiHtml5, color: '#E34F26' },
  Git: { Icon: SiGit, color: '#F05032' },
  Java: { Icon: SiOpenjdk, color: 'var(--foreground)' },
  TypeScript: { Icon: SiTypescript, color: '#3178C6' },
}
const SIZES = { sm: ['size-7', 'size-3.5'], md: ['size-10', 'size-5'], lg: ['size-12', 'size-6'] }

export function LangMark({ language, size = 'md', className }) {
  const l = LANGS[language]
  const [box, icon] = SIZES[size] || SIZES.md
  return (
    <span
      className={cn('inline-grid flex-none place-items-center rounded-lg border', box, className)}
      style={l ? { background: `color-mix(in oklab, ${l.color} 12%, var(--card))`, borderColor: `color-mix(in oklab, ${l.color} 30%, var(--border))` } : undefined}
      title={language}
    >
      {l ? <l.Icon className={icon} style={{ color: l.color }} aria-hidden /> : <span className="font-mono text-[10px]">{language}</span>}
      <span className="sr-only">{language}</span>
    </span>
  )
}

export function LevelMeter({ level }) {
  const n = { iniciante: 1, intermedio: 2, avancado: 3 }[level] || 1
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground" aria-label={`Nível: ${LEVELS[level]}`}>
      <span className="inline-flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={cn('w-[3px] rounded-[1px]', i <= n ? 'bg-brand' : 'bg-surface-3')} style={{ height: 4 + i * 3 }} />
        ))}
      </span>
      {LEVELS[level]}
    </span>
  )
}

export function SourceLabel({ source, withLink }) {
  const a = authors[source]
  if (!a) return null
  if (source === 'hellodev') return <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">Hello Dev · original</span>
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-warning">
      <ExternalLink className="size-3" aria-hidden />
      {withLink ? (
        <a href={a.url} target="_blank" rel="noreferrer noopener" className="text-link font-normal text-warning">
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
  if (status === 'concluido') return <Tag tone="success" dot>Concluído</Tag>
  if (status === 'em-curso') return <Tag tone="accent" dot>{pct}% feito</Tag>
  return null
}

export function FavoriteButton({ courseId, title }) {
  const { state, toggleFavorite } = useProgress()
  const on = state.favorites.includes(courseId)
  return (
    <IconButton
      label={on ? `Remover ${title} dos favoritos` : `Guardar ${title} nos favoritos`}
      aria-pressed={on}
      className={on ? 'text-destructive hover:text-destructive' : ''}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleFavorite(courseId)
      }}
    >
      <Heart className="size-4" fill={on ? 'currentColor' : 'none'} />
    </IconButton>
  )
}

/* Linha de curso: compacta e fácil de percorrer */
export function CourseRow({ course }) {
  const { state } = useProgress()
  const p = courseProgress(state, course)
  return (
    <li className="relative">
      <Link to={`/cursos/${course.id}`} className="group grid grid-cols-[auto_1fr] items-start gap-4 border-b py-5 pr-14 transition-colors hover:bg-card/60 sm:grid-cols-[auto_1fr_auto] sm:px-3" viewTransition>
        <LangMark language={course.language} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[17px] leading-snug">{course.title}</h3>
            <StatusTag status={p.status} pct={p.pct} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{course.tagline}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground">
            <LevelMeter level={course.level} />
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5" aria-hidden /> {course.lessonCount} {course.external ? 'guias' : 'aulas'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden /> {formatDuration(course.duration)}
            </span>
            <SourceLabel source={course.source} />
          </div>
        </div>
        <div className="hidden items-center gap-4 self-center sm:flex">
          {p.status === 'em-curso' && <ProgressBar value={p.pct} label={`Progresso em ${course.title}`} className="w-24" />}
          <ArrowUpRight className="size-[18px] text-faint transition-[color,translate] duration-(--duration-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" aria-hidden />
        </div>
      </Link>
      <div className="absolute top-4 right-0 sm:right-12">
        <FavoriteButton courseId={course.id} title={course.title} />
      </div>
    </li>
  )
}

/* Bloco compacto para recomendações */
export function CourseMini({ course, reason, className }) {
  return (
    <Link to={`/cursos/${course.id}`} className={cn('lift group flex items-center gap-3 rounded-xl border bg-card p-3 hover:border-brand-line', className)} viewTransition>
      <LangMark language={course.language} size="sm" />
      <div className="min-w-0 flex-1">
        <strong className="block truncate text-sm font-semibold">{course.title}</strong>
        <span className="block truncate text-[13px] text-muted-foreground">{reason || `${LEVELS[course.level]} · ${course.lessonCount} ${course.external ? 'guias' : 'aulas'}`}</span>
      </div>
      <ArrowUpRight className="size-4 text-faint transition-colors group-hover:text-brand" aria-hidden />
    </Link>
  )
}
