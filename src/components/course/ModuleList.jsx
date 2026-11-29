import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LESSON_TYPES } from '../lesson/lessonMeta'
import { isLessonDone } from '../../utils/stats'
import { formatDuration } from '../../data/courses'
import { useProgress } from '../../context/ProgressContext'
import StatusMark from '../reactbits/StatusMark'
import { cn } from '@/lib/utils'

/* Módulos com a receita "Accordion expand" do transitions.dev e o StatusMark do React Bits em cada aula */
export default function ModuleList({ course }) {
  const { state } = useProgress()
  const [open, setOpen] = useState(() => {
    const firstOpen = course.modules.find((m) => m.lessons.some((l) => !isLessonDone(state, l))) || course.modules[0]
    return new Set([firstOpen.id])
  })
  const allOpen = open.size === course.modules.length
  const nextLesson = course.lessonList?.find((l) => !isLessonDone(state, l))
  const toggle = (id) =>
    setOpen((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="eyebrow">
          {course.modules.length} {course.modules.length === 1 ? 'módulo' : 'módulos'} · {course.lessonCount} {course.external ? 'guias' : 'aulas'}
        </span>
        {course.modules.length > 1 && (
          <button type="button" className="text-link min-h-11 text-[13px]" onClick={() => setOpen(allOpen ? new Set() : new Set(course.modules.map((m) => m.id)))}>
            {allOpen ? 'Recolher todos' : 'Expandir todos'}
          </button>
        )}
      </div>
      <ol className="overflow-hidden rounded-lg border bg-card">
        {course.modules.map((m, i) => {
          const done = m.lessons.filter((l) => isLessonDone(state, l)).length
          const isOpen = open.has(m.id)
          const complete = done === m.lessons.length
          return (
            <li key={m.id} className="t-acc border-b last:border-b-0" data-open={String(isOpen)}>
              <h3 className="font-sans text-base tracking-normal">
                <button type="button" className="t-acc-head grid w-full grid-cols-[auto_1fr_auto_auto] items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-accent/40 sm:px-5" aria-expanded={isOpen} aria-controls={`mod-${m.id}`} onClick={() => toggle(m.id)}>
                  <span className={cn('grid size-8 place-items-center rounded-md border font-mono text-xs', complete ? 'border-success/40 bg-success-soft text-success' : 'text-muted-foreground')}>
                    {complete ? <StatusMark status="done" size={16} doneColor="var(--success)" strike={false} /> : String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium">{m.title}</span>
                    <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{m.description}</span>
                  </span>
                  <span className="flex flex-col items-end font-mono text-xs text-muted-foreground">
                    <span>
                      {done}/{m.lessons.length}
                    </span>
                    {m.duration > 0 && <span className="hidden sm:block">{formatDuration(m.duration)}</span>}
                  </span>
                  <span className="t-acc-chevron text-muted-foreground" aria-hidden>
                    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 6.5L8 10.5L12 6.5" />
                    </svg>
                  </span>
                </button>
              </h3>
              <div id={`mod-${m.id}`} className="t-acc-panel" inert={!isOpen ? true : undefined}>
                <div className="t-acc-panel-inner">
                  <ul className="border-t bg-raised/50 py-1.5">
                    {m.lessons.map((l) => {
                      const T = LESSON_TYPES[l.type]
                      const d = isLessonDone(state, l)
                      const isNext = nextLesson?.id === l.id
                      return (
                        <li key={l.id}>
                          <Link to={`/aprender/${course.id}/${l.id}`} className="group grid min-h-12 grid-cols-[auto_1fr_auto_auto] items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-accent/50 sm:px-5 sm:pl-[68px]" viewTransition>
                            <StatusMark status={d ? 'done' : isNext ? 'running' : 'pending'} progress={isNext ? 0.25 : undefined} size={16} color="var(--faint)" doneColor="var(--success)" strike={false} label={undefined} />
                            <span className={cn('truncate', d ? 'text-muted-foreground' : 'text-foreground')}>
                              {l.title}
                              <span className="sr-only">{d ? ' (concluída)' : ' (por fazer)'}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                              <T.icon className="size-3.5" aria-hidden />
                              <span className="hidden sm:inline">{T.label}</span>
                            </span>
                            <span className="w-12 text-right font-mono text-xs text-faint">{l.duration ? `${l.duration} min` : '—'}</span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
