import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, CircleCheck, ExternalLink } from 'lucide-react'
import { tracks, courseById, formatDuration, LEVELS } from '../../data/courses'
import { useProgress } from '../../context/ProgressContext'
import { courseProgress } from '../../utils/stats'
import { Button, ProgressBar } from '../../components/ui'
import { LangMark } from '../../components/course/CourseBits'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import s from './Tracks.module.css'

export default function Tracks() {
  useDocumentTitle('Trilhas')
  const { state } = useProgress()
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }))
  }, [hash])

  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.head}>
        <h1 className="enter">Trilhas de aprendizagem</h1>
        <p className="muted enter-2">Uma trilha diz-te por onde começar e o que vem a seguir. Os cursos podem aparecer em mais do que uma trilha — o progresso é partilhado.</p>
        <nav aria-label="Saltar para trilha" className={`enter-2 ${s.jump}`}>
          {tracks.map((t) => (
            <a key={t.id} href={`#${t.id}`}>
              {t.title}
            </a>
          ))}
        </nav>
      </header>

      {tracks.map((t, ti) => {
        const items = t.courses.map((id) => ({ c: courseById[id], p: courseProgress(state, id) }))
        const done = items.filter((x) => x.p.status === 'concluido').length
        const nextItem = items.find((x) => x.p.status !== 'concluido')
        const totalLessons = items.reduce((sum, x) => sum + x.p.done, 0)
        const allLessons = items.reduce((sum, x) => sum + x.p.total, 0)
        const pct = allLessons ? Math.round((totalLessons / allLessons) * 100) : 0
        return (
          <section key={t.id} id={t.id} className={s.track} aria-labelledby={`${t.id}-t`}>
            <div className={s.trackInfo}>
              <span className="label">Trilha {String(ti + 1).padStart(2, '0')}</span>
              <h2 id={`${t.id}-t`}>{t.title}</h2>
              <p className="muted">{t.summary}</p>
              <div className={s.outcome}>
                <span className="label">No fim vais saber</span>
                <p>{t.outcome}</p>
              </div>
              <div className={s.trackProgress}>
                <div>
                  <span>
                    {done}/{items.length} cursos
                  </span>
                  <span>{pct}%</span>
                </div>
                <ProgressBar value={pct} label={`Progresso na trilha ${t.title}`} />
              </div>
              {nextItem && (
                <Button to={`/cursos/${nextItem.c.id}`} variant={pct > 0 ? 'primary' : 'secondary'} iconRight={ArrowRight}>
                  {pct > 0 ? 'Continuar' : 'Começar'}: {nextItem.c.title}
                </Button>
              )}
            </div>
            <ol className={s.steps}>
              {items.map(({ c, p }, i) => (
                <li key={c.id + i} className={s.step} data-status={p.status} data-next={nextItem?.c.id === c.id || undefined}>
                  <span className={s.node} aria-hidden>
                    {p.status === 'concluido' ? <CircleCheck size={16} /> : i + 1}
                  </span>
                  <Link to={`/cursos/${c.id}`} className={s.stepCard} viewTransition>
                    <div className={s.stepTop}>
                      <LangMark language={c.language} size="sm" />
                      <div>
                        <strong>{c.title}</strong>
                        <span>
                          {LEVELS[c.level]} · {c.lessonCount} {c.external ? 'guias' : 'aulas'} · {formatDuration(c.duration)}
                          {c.external && (
                            <>
                              {' '}
                              · <ExternalLink size={11} aria-hidden style={{ display: 'inline', verticalAlign: '-1px' }} /> fonte externa
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                    {p.status !== 'novo' && <ProgressBar value={p.pct} label={`Progresso em ${c.title}`} className={s.stepBar} />}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
