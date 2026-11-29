import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { highlightToLines } from './highlight'
import styles from './CodeBlock.module.css'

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
    <figure className={styles.block} data-compact={compact || undefined}>
      {(title || copy) && (
        <figcaption className={styles.head}>
          <span className={styles.title}>{title || LANG_LABEL[lang] || lang}</span>
          {copy && (
            <button type="button" className={styles.copy} onClick={doCopy} aria-label={copied ? 'Copiado' : 'Copiar código'}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          )}
        </figcaption>
      )}
      <pre className={styles.pre} tabIndex={0}>
        <code>
          {lines.map((segs, i) => (
            <span key={i} className={styles.line}>
              {numbers && (
                <span className={styles.ln} aria-hidden>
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
