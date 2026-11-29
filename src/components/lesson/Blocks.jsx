import { useState } from 'react'
import { AlertTriangle, ExternalLink, Info, Lightbulb, Play } from 'lucide-react'
import CodeBlock from '../playground/CodeBlock'
import RichText, { Inline } from '../ui/RichText'
import { resolveResource } from '../../data/sources'
import { cn } from '@/lib/utils'

const CALLOUT = {
  tip: { icon: Lightbulb, label: 'Dica', cls: 'border-brand-line bg-brand-soft [&>svg]:text-brand' },
  warn: { icon: AlertTriangle, label: 'Atenção', cls: 'border-warning/30 bg-warning-soft [&>svg]:text-warning' },
  note: { icon: Info, label: 'Nota', cls: 'border-border bg-card [&>svg]:text-muted-foreground' },
}

export function ResourceList({ ids }) {
  const items = ids.map(resolveResource).filter(Boolean)
  return (
    <ul className="my-6 grid gap-2">
      {items.map((r) => (
        <li key={r.id}>
          <a href={r.url} target="_blank" rel="noreferrer noopener" className="lift group grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-lg border bg-card p-4 hover:border-brand-line">
            <span className="rounded-sm border px-2 py-0.5 font-mono text-[11px] text-muted-foreground uppercase">{r.kind}</span>
            <span className="min-w-0">
              <strong className="block text-[15px] font-semibold">{r.title}</strong>
              <small className="block text-[13px] text-muted-foreground">
                {r.authorName} · {new URL(r.url).hostname.replace('www.', '')}
              </small>
            </span>
            <ExternalLink className="size-4 text-faint transition-colors group-hover:text-brand" aria-hidden />
            <span className="sr-only">(abre noutro separador)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/* Vídeo com "fachada": nada é carregado do YouTube até o estudante pedir */
function VideoFacade({ listId, resource }) {
  const [on, setOn] = useState(false)
  const r = resolveResource(resource)
  if (on) {
    return (
      <div className="my-6 aspect-video overflow-hidden rounded-lg border bg-black">
        <iframe
          className="size-full"
          src={`https://www.youtube-nocookie.com/embed/videoseries?list=${listId}`}
          title={r?.title || 'Vídeo'}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    )
  }
  return (
    <button type="button" className="group my-6 flex aspect-video w-full flex-col items-center justify-center gap-4 rounded-lg border bg-raised p-6 text-center transition-colors hover:border-brand-line" onClick={() => setOn(true)}>
      <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-(--duration-fast) ease-smooth group-hover:scale-105">
        <Play className="size-6 translate-x-px" fill="currentColor" aria-hidden />
      </span>
      <span>
        <strong className="block font-display text-lg font-medium">{r?.title}</strong>
        <small className="text-[13px] text-muted-foreground">Carregar a playlist do YouTube aqui · {r?.authorName}</small>
      </span>
    </button>
  )
}

export default function Blocks({ blocks }) {
  return blocks.map((b, i) => {
    switch (b.t) {
      case 'lead':
        return (
          <p key={i} className="mb-6 text-lg leading-relaxed text-foreground sm:text-xl">
            <Inline text={b.text} />
          </p>
        )
      case 'p':
        return <RichText key={i} text={b.text} className="my-4 text-[17px] leading-[1.75] text-foreground/85" />
      case 'h':
        return (
          <h2 key={i} className="mt-12 mb-3 text-2xl">
            {b.text}
          </h2>
        )
      case 'code':
        return (
          <div key={i} className="my-6">
            <CodeBlock code={b.code} lang={b.lang} title={b.title} />
          </div>
        )
      case 'list':
        return (
          <ul key={i} className="my-4 grid list-disc gap-2 pl-5 text-[17px] leading-[1.7] text-foreground/85 marker:text-brand">
            {b.items.map((it, j) => (
              <li key={j}>
                <Inline text={it} />
              </li>
            ))}
          </ul>
        )
      case 'steps':
        return (
          <ol key={i} className="my-6 grid gap-0 border-l">
            {b.items.map((it, j) => (
              <li key={j} className="relative grid grid-cols-[auto_1fr] gap-4 py-3 pl-5">
                <span className="absolute top-4 -left-[5px] size-[9px] rounded-full border-2 border-background bg-brand" aria-hidden />
                <span className="pt-0.5 font-mono text-xs text-faint">{String(j + 1).padStart(2, '0')}</span>
                <div>
                  <strong className="block font-semibold">{it.title}</strong>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
                    <Inline text={it.text} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )
      case 'callout': {
        const C = CALLOUT[b.tone] || CALLOUT.note
        return (
          <aside key={i} className={cn('my-6 grid grid-cols-[auto_1fr] gap-3 rounded-lg border p-4', C.cls)} aria-label={C.label}>
            <C.icon className="mt-0.5 size-[18px]" aria-hidden />
            <div>
              <strong className="block font-semibold">{b.title}</strong>
              <p className="mt-1 text-[15px] leading-relaxed text-foreground/80">
                <Inline text={b.text} />
              </p>
            </div>
          </aside>
        )
      }
      case 'compare':
        return (
          <div key={i} className="my-6 grid gap-3 sm:grid-cols-2">
            {[b.left, b.right].map((side, k) => (
              <div key={k} className="grid gap-2">
                <span className={cn('inline-flex items-center gap-1.5 font-mono text-xs', k === 0 ? 'text-destructive' : 'text-success')}>
                  <span className="size-1.5 rounded-full bg-current" aria-hidden />
                  {side.title}
                </span>
                <CodeBlock code={side.code} lang={b.lang || 'javascript'} numbers={false} copy={false} compact />
              </div>
            ))}
          </div>
        )
      case 'resources':
        return <ResourceList key={i} ids={b.ids} />
      case 'video':
        return <VideoFacade key={i} listId={b.listId} resource={b.resource} />
      default:
        return null
    }
  })
}
