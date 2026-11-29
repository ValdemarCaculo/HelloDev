import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, CircleCheck, Circle } from 'lucide-react'
import { LESSON_TYPES } from '../lesson/lessonMeta'
import { isLessonDone } from '../../utils/stats'
import { formatDuration } from '../../data/courses'
import { useProgress } from '../../context/ProgressContext'
import s from './ModuleList.module.css'

export default function ModuleList({ course }) {
  const { state } = useProgress()
  const [open, setOpen] = useState(() => {
    const firstOpen = course.modules.find((m) => m.lessons.some((l) => !isLessonDone(state, l))) || course.modules[0]
    return new Set([firstOpen.id])
  })
  const allOpen = open.size === course.modules.length
  const toggle = (id) =>
    setOpen((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })

  return (
    <div className={s.wrap}>
      <div className={s.head}>
        <span className="label">
          {course.modules.length} {course.modules.length === 1 ? 'módulo' : 'módulos'} · {course.lessonCount} {course.external ? 'guias' : 'aulas'}
        </span>
        {course.modules.length > 1 && (
          <button type="button" className={s.toggleAll} onClick={() => setOpen(allOpen ? new Set() : new Set(course.modules.map((m) => m.id)))}>
            {allOpen ? 'Recolher todos' : 'Expandir todos'}
          </button>
        )}
      </div>
      <ol className={s.modules}>
        {course.modules.map((m, i) => {
          const done = m.lessons.filter((l) => isLessonDone(state, l)).length
          const isOpen = open.has(m.id)
          const complete = done === m.lessons.length
          return (
            <li key={m.id} className={s.module} data-open={isOpen || undefined}>
              <h3>
                <button type="button" className={s.modHead} aria-expanded={isOpen} aria-controls={`mod-${m.id}`} onClick={() => toggle(m.id)}>
                  <span className={s.modIdx} data-done={complete || undefined}>
                    {complete ? <CircleCheck size={16} aria-hidden /> : String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={s.modText}>
                    <span className={s.modTitle}>{m.title}</span>
                    <span className={s.modDesc}>{m.description}</span>
                  </span>
                  <span className={s.modMeta}>
                    <span>
                      {done}/{m.lessons.length}
                    </span>
                    {m.duration > 0 && <span className={s.hideSm}>{formatDuration(m.duration)}</span>}
                  </span>
                  <ChevronDown size={18} className={s.chev} aria-hidden />
                </button>
              </h3>
              <div id={`mod-${m.id}`} className={s.panel} hidden={!isOpen}>
                <ul className={s.lessons}>
                  {m.lessons.map((l) => {
                    const T = LESSON_TYPES[l.type]
                    const d = isLessonDone(state, l)
                    return (
                      <li key={l.id}>
                        <Link to={`/aprender/${course.id}/${l.id}`} className={s.lesson} data-done={d || undefined} viewTransition>
                          {d ? <CircleCheck size={16} className={s.lDone} aria-label="Concluída" /> : <Circle size={16} className={s.lTodo} aria-label="Por fazer" />}
                          <span className={s.lTitle}>{l.title}</span>
                          <span className={s.lType}>
                            <T.icon size={13} aria-hidden />
                            <span className={s.hideSm}>{T.label}</span>
                          </span>
                          <span className={s.lDur}>{l.duration ? `${l.duration} min` : '—'}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
