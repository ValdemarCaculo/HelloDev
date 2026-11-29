import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { highlightToLines } from './highlight'
import { cn } from '@/lib/utils'

const LANG_LABEL = { javascript: 'JavaScript', html: 'HTML', css: 'CSS', java: 'Java', shell: 'Terminal' }

export default function CodeBlock({ code, lang = 'javascript', title, numbers = true, compact = false, copy = true }) {
  const lines = useMemo(() => highlightToLines(code, lang), [code, lang])
  const [copied, setCopied] = useState(false)

  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard indisponível */
    }
  }

  return (
    <figure className={cn('overflow-hidden rounded-lg border bg-raised', compact && 'rounded-md')}>
      {(title || copy) && (
        <figcaption className="flex h-10 items-center justify-between gap-3 border-b bg-card px-3.5">
          <span className="font-mono text-xs text-muted-foreground">{title || LANG_LABEL[lang] || lang}</span>
          {copy && (
            <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground" onClick={doCopy} aria-label={copied ? 'Copiado' : 'Copiar código'}>
              {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          )}
        </figcaption>
      )}
      <pre className={cn('overflow-x-auto font-mono text-[13.5px] leading-[1.7]', compact ? 'p-3 text-[13px]' : 'py-3.5')} tabIndex={0}>
        <code>
          {lines.map((segs, i) => (
            <span key={i} className={cn('block whitespace-pre', compact ? '' : 'pr-4 pl-2')}>
              {numbers && (
                <span className="inline-block w-9 pr-3 text-right text-faint select-none" aria-hidden>
                  {i + 1}
                </span>
              )}
              <span>
                {segs.map((sg, j) =>
                  sg.cls ? (
                    <span key={j} className={sg.cls}>
                      {sg.text}
                    </span>
                  ) : (
                    sg.text
                  ),
                )}
                {segs.length === 0 && ' '}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
