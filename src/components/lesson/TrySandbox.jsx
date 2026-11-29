import { useEffect, useRef, useState } from 'react'
import { Play, RotateCcw, Terminal } from 'lucide-react'
import CodeEditor from '../playground/CodeEditor'
import { Button, Kbd } from '../ui'
import { runCode } from '../../utils/runner'
import { friendlyError } from '../../utils/errors'
import { useProgress } from '../../context/ProgressContext'
import s from './lesson.module.css'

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
    <section className={s.try} aria-label="Experimenta">
      <div className={s.tryHead}>
        <span className={s.tryTitle}>
          <span className={s.tryDot} aria-hidden /> Experimenta
        </span>
        <div className={s.tryTools}>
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
      <div className={s.tryEditor}>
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
      <div className={s.tryOut} role="log" aria-live="polite">
        <div className={s.tryOutHead}>
          <Terminal size={13} aria-hidden /> Consola
          <span className={s.tryHint}>
            <Kbd>⌘</Kbd>
            <Kbd>↵</Kbd> para executar
          </span>
        </div>
        {!out && <p className={s.tryEmpty}>Altera o código e executa. Nada do que fizeres aqui afeta o teu progresso.</p>}
        {out?.logs?.map((l, i) => (
          <pre key={i} data-level={l.level}>
            {l.text}
          </pre>
        ))}
        {out && !out.logs?.length && !err && <p className={s.tryEmpty}>Executado sem saída. Usa console.log(…) para ver valores.</p>}
        {err && (
          <pre data-level="error">
            {err.title} — {err.detail}
          </pre>
        )}
      </div>
    </section>
  )
}
