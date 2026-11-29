import { useEffect, useRef, useState } from 'react'
import { Play, RotateCcw, Terminal } from 'lucide-react'
import CodeEditor from '../playground/CodeEditor'
import { Button, Kbd } from '../ui'
import { runCode } from '../../utils/runner'
import { friendlyError } from '../../utils/errors'
import { useProgress } from '../../context/ProgressContext'
import { cn } from '@/lib/utils'

/* Editor "Experimenta": executa livremente, sem testes, e guarda as alterações */
export default function TrySandbox({ lessonId, initial }) {
  const { state, saveCode, clearCode } = useProgress()
  const key = `try:${lessonId}`
  const [code, setCode] = useState(() => state.code[key] ?? initial)
  const [out, setOut] = useState(null)
  const [running, setRunning] = useState(false)
  const saveTimer = useRef()

  useEffect(() => {
    setCode(state.code[key] ?? initial)
    setOut(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId])

  const run = async () => {
    setRunning(true)
    const r = await runCode({ code })
    setOut(r)
    setRunning(false)
  }

  const err = out?.error ? friendlyError(out.error) : null

  return (
    <section className="my-8 overflow-hidden rounded-lg border bg-raised" aria-label="Experimenta">
      <div className="flex h-12 items-center justify-between gap-3 border-b bg-card px-3.5">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-medium">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden /> Experimenta
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            onClick={() => {
              setCode(initial)
              clearCode(key)
              setOut(null)
            }}
          >
            Repor
          </Button>
          <Button variant="primary" size="sm" icon={Play} onClick={run} loading={running}>
            Executar
          </Button>
        </div>
      </div>
      <div className="h-56 border-b">
        <CodeEditor
          value={code}
          onChange={(v) => {
            setCode(v)
            clearTimeout(saveTimer.current)
            saveTimer.current = setTimeout(() => saveCode(key, v), 400)
          }}
          onRun={run}
          ariaLabel="Editor de experimentação"
        />
      </div>
      <div className="max-h-52 overflow-auto bg-background/60 px-4 py-3 font-mono text-[13px]" role="log" aria-live="polite">
        <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Terminal className="size-3.5" aria-hidden /> Consola
          <span className="ml-auto hidden items-center gap-1 sm:inline-flex">
            <Kbd>⌘</Kbd>
            <Kbd>↵</Kbd> para executar
          </span>
        </div>
        {!out && <p className="font-sans text-[13px] text-faint">Altera o código e executa. Nada do que fizeres aqui afeta o teu progresso.</p>}
        {out?.logs?.map((l, i) => (
          <pre key={i} className={cn('whitespace-pre-wrap py-0.5', l.level === 'error' ? 'text-destructive' : l.level === 'warn' ? 'text-warning' : 'text-foreground')}>
            {l.text}
          </pre>
        ))}
        {out && !out.logs?.length && !err && <p className="font-sans text-[13px] text-faint">Executado sem saída. Usa console.log(…) para ver valores.</p>}
        {err && (
          <pre className="whitespace-pre-wrap text-destructive">
            {err.title} — {err.detail}
          </pre>
        )}
      </div>
    </section>
  )
}
