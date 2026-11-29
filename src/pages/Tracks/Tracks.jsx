import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, CircleCheck, ExternalLink } from 'lucide-react'
import { tracks, courseById, formatDuration, LEVELS } from '../../data/courses'
import { useProgress } from '../../context/ProgressContext'
import { courseProgress } from '../../utils/stats'
import { Button, ProgressBar } from '../../components/ui'
import { LangMark } from '../../components/course/CourseBits'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useShown } from '../../hooks/useShown'
import { cn } from '@/lib/utils'

export default function Tracks() {
  useDocumentTitle('Trilhas')
  const { state } = useProgress()
  const { hash } = useLocation()
  const shown = useShown()

  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }))
  }, [hash])

  return (
    <div className="wrap pt-12 pb-24">
      <header className={cn('t-stagger grid gap-4 border-b pb-10', shown && 'is-shown')}>
        <h1 className="t-stagger-line text-[clamp(2.2rem,1.6rem+2.4vw,3.4rem)] leading-none">Trilhas de aprendizagem</h1>
        <p className="t-stagger-line t-stagger-line--2 max-w-[60ch] text-lg text-muted-foreground">Uma trilha diz-te por onde começar e o que vem a seguir. Os cursos podem aparecer em mais do que uma trilha — o progresso é partilhado.</p>
        <nav aria-label="Saltar para trilha" className="t-stagger-line mt-3 flex! flex-wrap gap-2" style={{ transitionDelay: 'calc(var(--stagger-stagger) * 2)' }}>
          {tracks.map((t) => (
            <a key={t.id} href={`#${t.id}`} className="press inline-flex min-h-10 items-center rounded-md border bg-card px-3 text-[13px] text-muted-foreground transition-colors hover:border-brand-line hover:text-foreground">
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
          <section key={t.id} id={t.id} className="grid scroll-mt-[calc(var(--nav-h)+24px)] gap-10 border-b py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16" aria-labelledby={`${t.id}-t`}>
            <div className="grid content-start gap-4 lg:sticky lg:top-[calc(var(--nav-h)+32px)] lg:self-start">
              <span className="eyebrow">Trilha {String(ti + 1).padStart(2, '0')}</span>
              <h2 id={`${t.id}-t`} className="text-[clamp(1.7rem,1.3rem+1.4vw,2.4rem)] leading-tight">{t.title}</h2>
              <p className="text-muted-foreground">{t.summary}</p>
              <div className="rounded-lg border border-brand-line bg-brand-soft p-4">
                <span className="eyebrow text-brand!">No fim vais saber</span>
                <p className="mt-1 font-medium">{t.outcome}</p>
              </div>
              <div className="grid gap-2">
                <div className="flex justify-between font-mono text-xs text-muted-foreground">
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
            <ol className="relative grid gap-3 before:absolute before:top-5 before:bottom-5 before:left-[15px] before:w-px before:bg-border">
              {items.map(({ c, p }, i) => (
                <li key={c.id + i} className="relative grid grid-cols-[32px_1fr] items-start gap-4">
                  <span className={cn('relative z-[1] mt-4 grid size-8 place-items-center rounded-full border bg-background font-mono text-xs', p.status === 'concluido' ? 'border-success/50 bg-success-soft text-success' : nextItem?.c.id === c.id ? 'border-brand bg-brand-soft text-brand' : 'text-muted-foreground')} aria-hidden>
                    {p.status === 'concluido' ? <CircleCheck className="size-4" /> : i + 1}
                  </span>
                  <Link to={`/cursos/${c.id}`} className={cn('lift grid gap-3 rounded-xl border bg-card p-4 hover:border-brand-line', nextItem?.c.id === c.id && 'border-brand-line')} viewTransition>
                    <div className="flex items-center gap-3">
                      <LangMark language={c.language} size="sm" />
                      <div className="min-w-0">
                        <strong className="block font-medium">{c.title}</strong>
                        <span className="block text-[13px] text-muted-foreground">
                          {LEVELS[c.level]} · {c.lessonCount} {c.external ? 'guias' : 'aulas'} · {formatDuration(c.duration)}
                          {c.external && (
                            <>
                              {' '}
                              · <ExternalLink className="inline size-3 align-[-1px] text-warning" aria-hidden /> fonte externa
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                    {p.status !== 'novo' && <ProgressBar value={p.pct} label={`Progresso em ${c.title}`} className="h-1" />}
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
