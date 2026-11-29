import { useState } from 'react'
import { AlertTriangle, ExternalLink, Info, Lightbulb, Play } from 'lucide-react'
import CodeBlock from '../playground/CodeBlock'
import RichText, { Inline } from '../ui/RichText'
import { resolveResource } from '../../data/sources'
import s from './lesson.module.css'

const CALLOUT = {
  tip: { icon: Lightbulb, label: 'Dica' },
  warn: { icon: AlertTriangle, label: 'Atenção' },
  note: { icon: Info, label: 'Nota' },
}

export function ResourceList({ ids }) {
  const items = ids.map(resolveResource).filter(Boolean)
  return (
    <ul className={s.resources}>
      {items.map((r) => (
        <li key={r.id}>
          <a href={r.url} target="_blank" rel="noreferrer noopener" className={s.resource}>
            <span className={s.resKind}>{r.kind}</span>
            <span className={s.resBody}>
              <strong>{r.title}</strong>
              <small>
                {r.authorName} · {new URL(r.url).hostname.replace('www.', '')}
              </small>
            </span>
            <ExternalLink size={16} aria-hidden className={s.resIcon} />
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
      <div className={s.video}>
        <iframe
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
    <button type="button" className={s.videoFacade} onClick={() => setOn(true)}>
      <span className={s.playBtn}>
        <Play size={22} fill="currentColor" aria-hidden />
      </span>
      <span className={s.videoText}>
        <strong>{r?.title}</strong>
        <small>Carregar a playlist do YouTube aqui · {r?.authorName}</small>
      </span>
    </button>
  )
}

export default function Blocks({ blocks }) {
  return blocks.map((b, i) => {
    switch (b.t) {
      case 'lead':
        return (
          <p key={i} className={s.lead}>
            <Inline text={b.text} />
          </p>
        )
      case 'p':
        return <RichText key={i} text={b.text} className={s.p} />
      case 'h':
        return (
          <h2 key={i} className={s.h}>
            {b.text}
          </h2>
        )
      case 'code':
        return (
          <div key={i} className={s.codeWrap}>
            <CodeBlock code={b.code} lang={b.lang} title={b.title} />
          </div>
        )
      case 'list':
        return (
          <ul key={i} className={s.list}>
            {b.items.map((it, j) => (
              <li key={j}>
                <Inline text={it} />
              </li>
            ))}
          </ul>
        )
      case 'steps':
        return (
          <ol key={i} className={s.steps}>
            {b.items.map((it, j) => (
              <li key={j}>
                <span className={s.stepNum}>{String(j + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{it.title}</strong>
                  <p>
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
          <aside key={i} className={s.callout} data-tone={b.tone} aria-label={C.label}>
            <C.icon size={18} aria-hidden />
            <div>
              <strong>{b.title}</strong>
              <p>
                <Inline text={b.text} />
              </p>
            </div>
          </aside>
        )
      }
      case 'compare':
        return (
          <div key={i} className={s.compare}>
            <div data-side="left">
              <span className={s.compareLabel}>{b.left.title}</span>
              <CodeBlock code={b.left.code} lang={b.lang || 'javascript'} numbers={false} copy={false} compact />
            </div>
            <div data-side="right">
              <span className={s.compareLabel}>{b.right.title}</span>
              <CodeBlock code={b.right.code} lang={b.lang || 'javascript'} numbers={false} copy={false} compact />
            </div>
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
