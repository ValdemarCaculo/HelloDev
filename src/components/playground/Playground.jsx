import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, CircleCheck, CircleX, Eye, FlaskConical, Lightbulb, Play, RotateCcw, Terminal, TriangleAlert, Code2, FileText, MonitorPlay, ChevronDown } from 'lucide-react'
import CodeEditor from './CodeEditor'
import CodeBlock from './CodeBlock'
import { Button, Kbd, Modal, Tag, Tooltip } from '../ui'
import RichText from '../ui/RichText'
import SuccessSpark from '../progress/SuccessSpark'
import { useSlidingPill } from '../../hooks/useSlidingPill'
import { cn } from '@/lib/utils'
import { runCode, evaluateHtml } from '../../utils/runner'
import { friendlyError } from '../../utils/errors'
import { DIFFICULTY, EVALUATION, KIND, xpFor } from '../../data/exercises'
import { useProgress } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'

const FILE = { javascript: 'solucao.js', html: 'index.html' }
const TAB = 't-tab inline-flex items-center gap-1.5 rounded-[5px]! text-[13px] font-medium whitespace-nowrap'

/* "Success check" do transitions.dev: o visto desenha-se quando todos os testes passam */
function SuccessCheck() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const path = el.querySelector('path')
    const len = Math.ceil(path.getTotalLength())
    path.style.strokeDasharray = String(len)
    path.style.strokeDashoffset = String(len)
    el.setAttribute('data-state', 'out')
    void el.offsetWidth
    el.setAttribute('data-state', 'in')
  }, [])
  return (
    <span ref={ref} className="t-success-check grid size-[18px] place-items-center rounded-full bg-success text-background" data-state="out" aria-hidden>
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
    </span>
  )
}

export default function Playground({ exercise, courseId, next, headerSlot }) {
  const { state, attempt, viewSolution, saveCode, clearCode } = useProgress()
  const toast = useToast()
  const isMobile = useMediaQuery('(max-width: 900px)')
  const record = state.exercises[exercise.id]
  const solved = record?.status === 'solved'
  const codeKey = `ex:${exercise.id}`

  const [codeState, setCode] = useState(() => state.code[codeKey] ?? record?.code ?? exercise.starter ?? '')
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [outTab, setOutTab] = useState(exercise.kind === 'html' ? 'preview' : 'tests')
  const [mobileTab, setMobileTab] = useState('brief')
  const [confirmSolution, setConfirmSolution] = useState(false)
  const [showExplain, setShowExplain] = useState(false)
  const [spark, setSpark] = useState(0)
  const [choice, setChoice] = useState(null)
  const [answered, setAnswered] = useState(null)
  const [hintsOpen, setHintsOpen] = useState(false)
  const saveTimer = useRef()
  const viewRef = useRef(null)
  const { bar: outBar, pill: outPill } = useSlidingPill('[aria-selected="true"]', [outTab, exercise.id, isMobile])
  const { bar: mBar, pill: mPill } = useSlidingPill('[aria-selected="true"]', [mobileTab, isMobile, Boolean(result)])

  /* Repor o estado quando muda de exercício */
  useEffect(() => {
    setCode(state.code[codeKey] ?? state.exercises[exercise.id]?.code ?? exercise.starter ?? '')
    setResult(null)
    setOutTab(exercise.kind === 'html' ? 'preview' : 'tests')
    setMobileTab('brief')
    setChoice(null)
    setAnswered(null)
    setShowExplain(false)
    setHintsOpen(false)
    // só ao trocar de exercício
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id])

  const onCodeChange = useCallback(
    (v) => {
      setCode(v)
      clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => saveCode(codeKey, v), 400)
    },
    [codeKey, saveCode],
  )

  const celebrate = (wasSolved) => {
    if (wasSolved) return
    setSpark((n) => n + 1)
    const gained = record?.viewedSolution ? Math.round(xpFor(exercise) / 2) : xpFor(exercise)
    toast({ tone: 'success', title: 'Exercício concluído', message: `+${gained} XP · ${exercise.title}` })
  }

  const run = useCallback(async () => {
    if (running) return
    setRunning(true)
    /* Em ecrãs táteis o CodeMirror aplica o texto escrito no frame seguinte: ler do editor depois disso */
    await new Promise((r) => requestAnimationFrame(r))
    const code = viewRef.current ? viewRef.current.state.doc.toString() : codeState
    let res
    if (exercise.kind === 'html') {
      res = evaluateHtml(code, exercise.tests)
    } else {
      if (code.includes('___')) {
        res = { ok: false, error: { name: 'Espaço por preencher', message: 'Ainda há um ___ no código. Substitui-o pela expressão certa.' }, logs: [], results: exercise.tests.map((t) => ({ label: t.label, pass: false, expected: '—', received: '—' })) }
      } else {
        res = await runCode({ code, entry: exercise.entry, tests: exercise.tests })
      }
    }
    const passed = res.results.length > 0 && res.results.every((r) => r.pass)
    setResult({ ...res, passed, at: Date.now() })
    setRunning(false)
    if (exercise.kind !== 'html' || passed) setOutTab(res.logs?.length && !res.results.length ? 'console' : 'tests')
    if (isMobile) setMobileTab('output')
    attempt(exercise.id, passed, code, courseId)
    if (passed) celebrate(solved)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeState, exercise, running, isMobile, solved, courseId])

  const reset = () => {
    setCode(exercise.starter)
    clearCode(codeKey)
    setResult(null)
    toast({ tone: 'info', title: 'Código reposto', message: 'O editor voltou ao código inicial.' })
  }

  const revealSolution = () => {
    viewSolution(exercise.id)
    setCode(exercise.solution)
    saveCode(codeKey, exercise.solution)
    setConfirmSolution(false)
    setShowExplain(true)
    if (isMobile) setMobileTab('code')
  }

  const checkAnswer = () => {
    if (choice == null) return
    const passed = choice === exercise.answer
    setAnswered({ choice, passed })
    attempt(exercise.id, passed, String(choice), courseId)
    if (passed) celebrate(solved)
  }

  const evalInfo = EVALUATION[exercise.evaluation]
  const passCount = result?.results.filter((r) => r.pass).length ?? 0
  const total = exercise.tests?.length ?? 0

  /* ───────── Enunciado ───────── */
  const brief = (
    <section className="flex max-w-[64ch] flex-col gap-6 px-5 pt-7 pb-10 sm:px-8" aria-label="Enunciado">
      {headerSlot}
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Tag tone={exercise.difficulty === 'avancado' ? 'warn' : undefined}>{DIFFICULTY[exercise.difficulty].label}</Tag>
          <Tag>{KIND[exercise.kind]}</Tag>
          <Tooltip text={evalInfo.detail} side="bottom">
            <Tag tone="plain" tabIndex={0}>
              <FlaskConical className="size-3" aria-hidden /> {evalInfo.label}
            </Tag>
          </Tooltip>
        </div>
        <h1 className="flex flex-wrap items-center gap-3 text-[28px] leading-tight sm:text-[32px]">
          {exercise.title}
          {solved && (
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-success-soft px-2 py-1 font-sans text-xs font-medium tracking-normal text-success">
              <CircleCheck className="size-3.5" aria-hidden /> Resolvido
            </span>
          )}
        </h1>
      </div>
      <div className="grid gap-3 text-base leading-relaxed text-foreground/85">
        {exercise.prompt.map((p, i) => (
          <RichText key={i} text={p} />
        ))}
      </div>

      {exercise.examples?.length > 0 && (
        <div className="grid gap-2">
          <span className="eyebrow">Exemplos</span>
          <dl className="overflow-hidden rounded-lg border bg-raised">
            {exercise.examples.map((ex, i) => (
              <div key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-3.5 py-2.5 font-mono text-[13px] last:border-b-0">
                <dt>
                  <code>{ex.input}</code>
                </dt>
                <dd>
                  <span aria-hidden className="text-faint">→</span> <code className="text-brand">{ex.output}</code>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {state.prefs.hints && exercise.hints?.length > 0 && !solved && (
        <div className="t-acc rounded-lg border" data-open={String(hintsOpen)}>
          <button type="button" className="t-acc-head flex min-h-11 w-full items-center gap-2 px-3.5 text-sm font-medium text-warning" aria-expanded={hintsOpen} onClick={() => setHintsOpen((o) => !o)}>
            <Lightbulb className="size-3.5" aria-hidden /> {hintsOpen ? 'Esconder dicas' : `Ver dica${exercise.hints.length > 1 ? 's' : ''}`}
            <span className="t-acc-chevron ml-auto" aria-hidden><ChevronDown className="size-3.5" /></span>
          </button>
          <div className="t-acc-panel" inert={!hintsOpen ? true : undefined}>
            <div className="t-acc-panel-inner">
              <ul className="grid list-decimal gap-2 border-t px-3.5 py-3 pl-8 text-sm text-muted-foreground marker:font-mono marker:text-faint">
                {exercise.hints.map((h, i) => (
                  <li key={i}>
                    <RichText text={h} as="span" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {(solved || showExplain) && exercise.explanation && (
        <details className="group rounded-lg border bg-card" open={showExplain || undefined}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3.5 text-sm font-medium">
            <FileText className="size-3.5 text-brand" aria-hidden /> Solução explicada
          </summary>
          <div className="grid gap-3 border-t px-3.5 py-4 text-sm leading-relaxed text-muted-foreground">
            {exercise.explanation.map((p, i) => (
              <RichText key={i} text={p} />
            ))}
            {exercise.solution && <CodeBlock code={exercise.solution} lang={exercise.language === 'html' ? 'html' : 'javascript'} title="Solução de referência" compact />}
          </div>
        </details>
      )}
    </section>
  )

  /* ───────── Exercício de resposta fechada ───────── */
  if (exercise.kind === 'logic') {
    const lang = exercise.language === 'git' ? 'shell' : exercise.language
    return (
      <div className="grid h-full min-h-0 lg:grid-cols-[minmax(300px,0.9fr)_minmax(0,1.1fr)] [&>section:first-child]:max-w-none [&>section:first-child]:overflow-y-auto lg:[&>section:first-child]:border-r">
        {brief}
        <section className="flex flex-col gap-4 overflow-y-auto px-5 py-7 sm:px-8" aria-label="Resposta">
          {exercise.code && <CodeBlock code={exercise.code} lang={lang} copy={false} />}
          <fieldset className="grid gap-2" disabled={answered?.passed}>
            <legend className="eyebrow mb-2">Escolhe uma resposta</legend>
            {exercise.options.map((o, i) => {
              const optState =
                answered && answered.choice === i ? (answered.passed ? 'right' : 'wrong') : answered?.passed && i === exercise.answer ? 'right' : undefined
              return (
                <label key={i} className={cn('lift flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border bg-card px-3.5 py-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring', choice === i && 'border-brand-line bg-brand-soft', optState === 'right' && 'border-success/50 bg-success-soft', optState === 'wrong' && 't-input is-shaking border-destructive/50 bg-danger-soft')}>
                  <input className="sr-only" type="radio" name={`opt-${exercise.id}`} checked={choice === i} onChange={() => { setChoice(i); if (answered && !answered.passed) setAnswered(null) }} />
                  <span className="grid size-7 flex-none place-items-center rounded-md border font-mono text-xs text-muted-foreground">{String.fromCharCode(65 + i)}</span>
                  <code className="font-mono text-[13.5px]">{o}</code>
                </label>
              )
            })}
          </fieldset>
          {answered && (
            <div className={cn('grid grid-cols-[auto_1fr] gap-3 rounded-lg border p-4 text-sm', answered.passed ? 'border-success/40 bg-success-soft [&>svg]:text-success' : 'border-destructive/40 bg-danger-soft [&>svg]:text-destructive')} role="status">
              {answered.passed ? <CircleCheck className="size-[18px]" aria-hidden /> : <CircleX className="size-[18px]" aria-hidden />}
              <div className="grid gap-2 text-foreground/85">
                <strong>{answered.passed ? 'Certo.' : 'Ainda não. Relê o código linha a linha e tenta outra opção.'}</strong>
                {answered.passed && exercise.explanation.map((p, i) => <RichText key={i} text={p} />)}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            {answered?.passed || solved ? (
              next && (
                <Button variant="primary" iconRight={ArrowRight} onClick={next.onClick} to={next.to}>
                  {next.label}
                </Button>
              )
            ) : (
              <span className="relative">
                <Button variant="primary" icon={CircleCheck} onClick={checkAnswer} disabled={choice == null}>
                  Verificar resposta
                </Button>
                <SuccessSpark trigger={spark} />
              </span>
            )}
          </div>
        </section>
      </div>
    )
  }

  /* ───────── Editor + resultado ───────── */
  const editorPanel = (
    <section className="flex min-h-0 flex-col bg-raised" aria-label="Editor">
      <div className="flex h-12 flex-none items-center justify-between gap-2 border-b bg-card pr-2 pl-3.5">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <Code2 className="size-3.5 text-brand" aria-hidden />
          {FILE[exercise.language] || 'solucao.js'}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={reset} title="Repor o código inicial">
            <span className="hidden sm:inline">Reiniciar</span>
          </Button>
          <Button variant="ghost" size="sm" icon={Eye} onClick={() => (solved ? revealSolution() : setConfirmSolution(true))}>
            <span className="hidden sm:inline">Solução</span>
          </Button>
          <span className="relative">
            <Button variant="primary" size="sm" icon={Play} onClick={run} loading={running} aria-keyshortcuts="Control+Enter Meta+Enter">
              {running ? <span className="t-shimmer" data-text="A executar…">A executar…</span> : exercise.kind === 'html' ? 'Verificar' : 'Executar'}
              <span className="hidden items-center gap-0.5 opacity-70 lg:inline-flex">
                <Kbd className="h-4 min-w-4 bg-black/10 px-1 text-[10px] text-current">⌘</Kbd>
                <Kbd className="h-4 min-w-4 bg-black/10 px-1 text-[10px] text-current">↵</Kbd>
              </span>
            </Button>
            <SuccessSpark trigger={spark} />
          </span>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">
        <CodeEditor key={exercise.id} value={codeState} onChange={onCodeChange} viewRef={viewRef} language={exercise.language} onRun={run} ariaLabel={`Editor: ${exercise.title}`} />
      </div>
    </section>
  )

  const failed = result?.results.find((r) => !r.pass)
  const err = result?.error ? friendlyError(result.error) : null

  const outputPanel = (
    <section className="flex min-h-0 flex-col border-t bg-background" aria-label="Resultado">
      <div ref={outBar} className="t-tabs m-2 mb-0 self-start rounded-md!" role="tablist" aria-label="Resultado">
        <span ref={outPill} className="t-tabs-pill rounded-[5px]! shadow-sm" aria-hidden />
        {exercise.kind === 'html' && (
          <button role="tab" className={TAB} aria-selected={outTab === 'preview'} onClick={() => setOutTab('preview')}>
            <MonitorPlay className="size-3.5" aria-hidden /> Pré-visualização
          </button>
        )}
        <button role="tab" className={TAB} aria-selected={outTab === 'tests'} onClick={() => setOutTab('tests')}>
          <FlaskConical className="size-3.5" aria-hidden /> Testes
          <span className={cn('font-mono text-[11px]', result ? (result.passed ? 'text-success' : 'text-destructive') : 'opacity-60')}>
            {result ? `${passCount}/${total}` : total}
          </span>
        </button>
        {exercise.kind !== 'html' && (
          <button role="tab" className={TAB} aria-selected={outTab === 'console'} onClick={() => setOutTab('console')}>
            <Terminal className="size-3.5" aria-hidden /> Consola
            {result?.logs?.length > 0 && <span className="font-mono text-[11px] opacity-60">{result.logs.length}</span>}
          </button>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3">
        {result && outTab !== 'preview' && (
          <div className={cn('grid grid-cols-[auto_1fr] items-start gap-3 rounded-lg border p-3.5 text-sm sm:grid-cols-[auto_1fr_auto]', result.passed ? 'border-success/40 bg-success-soft' : 't-input is-shaking border-destructive/40 bg-danger-soft')} role="status" key={result.at}>
            {result.passed ? <SuccessCheck /> : err ? <TriangleAlert className="size-[18px] text-warning" aria-hidden /> : <CircleX className="size-[18px] text-destructive" aria-hidden />}
            <div className="grid gap-0.5 [&_p]:text-[13px] [&_p]:text-muted-foreground">
              {result.passed ? (
                <>
                  <strong>Todos os testes passaram.</strong>
                  <p>{solved && record?.solvedAt && Date.now() - record.solvedAt > 4000 ? 'Já tinhas resolvido este exercício — boa revisão.' : 'Exercício concluído e progresso atualizado.'}</p>
                </>
              ) : err ? (
                <>
                  <strong>{err.title}</strong>
                  <p>{err.detail}</p>
                </>
              ) : (
                <>
                  <strong>
                    {passCount} de {total} testes passaram.
                  </strong>
                  <p>Começa pelo primeiro teste falhado: compara o resultado esperado com o obtido.</p>
                </>
              )}
            </div>
            {result.passed && next && (
              <Button variant="primary" size="sm" iconRight={ArrowRight} onClick={next.onClick} to={next.to} className="col-span-2 sm:col-span-1">
                {next.label}
              </Button>
            )}
          </div>
        )}

        {outTab === 'preview' && <iframe title="Pré-visualização do HTML" className="min-h-[200px] w-full flex-1 rounded-md border bg-white" sandbox="" srcDoc={`<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;line-height:1.5;color:#111;background:#fff}</style></head><body>${codeState}</body></html>`} />}

        {outTab === 'tests' && (
          <ol className="grid gap-1.5">
            {(result?.results?.length ? result.results : exercise.tests.map((t) => ({ label: t.label }))).map((r, i) => (
              <li key={i} className={cn('grid grid-cols-[auto_1fr] items-center gap-x-2.5 gap-y-2 rounded-md border px-3 py-2', r.pass === false ? 'border-destructive/30 bg-danger-soft/50' : r.pass ? 'border-transparent bg-success-soft/60' : 'border-transparent bg-card')}>
                <span className="grid size-4 place-items-center" aria-hidden>
                  {r.pass === undefined ? <span className="size-1.5 rounded-full bg-faint" /> : r.pass ? <CircleCheck className="size-[15px] text-success" /> : <CircleX className="size-[15px] text-destructive" />}
                </span>
                <span className="min-w-0 truncate">
                  <code className="font-mono text-[13px]">{r.label}</code>
                  <span className="sr-only">{r.pass === undefined ? 'por executar' : r.pass ? 'aprovado' : 'falhado'}</span>
                </span>
                {r.pass === false && (
                  <div className="col-span-2 grid gap-2 sm:grid-cols-2">
                    <div className="grid gap-1 rounded-md border bg-background px-3 py-2">
                      <span className="eyebrow">Esperado</span>
                      <code className="font-mono text-[13px] break-all text-success">{r.expected}</code>
                    </div>
                    <div className="grid gap-1 rounded-md border bg-background px-3 py-2">
                      <span className="eyebrow">Obtido</span>
                      <code className="font-mono text-[13px] break-all text-destructive">{r.error ? `${r.error.name}: ${r.error.message}` : r.received}</code>
                    </div>
                  </div>
                )}
              </li>
            ))}
            {!result?.results?.length && <li className="px-1 py-2 text-[13px] text-faint">Carrega em Executar para correr {total} teste{total === 1 ? '' : 's'}.</li>}
          </ol>
        )}

        {outTab === 'console' && (
          <div className="grid gap-0.5 font-mono text-[13px]" role="log">
            {result?.logs?.length ? (
              result.logs.map((l, i) => (
                <div key={i} className={cn('flex gap-2 border-b border-border/50 py-1', l.level === 'error' ? 'text-destructive' : l.level === 'warn' ? 'text-warning' : 'text-foreground')}>
                  <span aria-hidden className="text-faint">›</span>
                  <pre className="whitespace-pre-wrap">{l.text}</pre>
                </div>
              ))
            ) : (
              <p className="px-1 py-2 font-sans text-[13px] text-faint">{result ? 'Nada foi escrito na consola. Usa console.log(valor) para inspecionar.' : 'A saída de console.log aparece aqui.'}</p>
            )}
          </div>
        )}
      </div>
    </section>
  )

  const modal = (
    <Modal
      open={confirmSolution}
      onClose={() => setConfirmSolution(false)}
      title="Ver a solução?"
      footer={
        <>
          <Button variant="ghost" onClick={() => setConfirmSolution(false)}>
            Continuar a tentar
          </Button>
          <Button variant="primary" icon={Eye} onClick={revealSolution}>
            Mostrar solução
          </Button>
        </>
      }
    >
      <p>
        O editor vai ser substituído pela solução de referência e verás a explicação. Se resolveres depois, recebes <strong className="text-foreground">{Math.round(xpFor(exercise) / 2)} XP</strong> em vez de {xpFor(exercise)}.
      </p>
      {result && !result.passed && <p>Antes disso: o teu código passa {passCount} de {total} testes. Pode faltar pouco.</p>}
    </Modal>
  )

  if (isMobile) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div ref={mBar} className="t-tabs m-2 flex! rounded-md! [&>button]:flex-1 [&>button]:justify-center" role="tablist" aria-label="Secções do exercício">
          <span ref={mPill} className="t-tabs-pill rounded-[5px]! shadow-sm" aria-hidden />
          {[
            ['brief', 'Enunciado', FileText],
            ['code', 'Código', Code2],
            ['output', result ? `Resultado ${passCount}/${total}` : 'Resultado', FlaskConical],
          ].map(([v, l, I]) => (
            <button key={v} role="tab" className={cn(TAB, v === 'output' && result && (result.passed ? 'text-success!' : 'text-destructive!'))} aria-selected={mobileTab === v} onClick={() => setMobileTab(v)}>
              <I className="size-3.5" aria-hidden /> {l}
            </button>
          ))}
        </div>
        <div className="relative min-h-0 flex-1">
          <div hidden={mobileTab !== 'brief'} className="h-full overflow-y-auto">
            {brief}
            <div className="px-5 pb-6">
              <Button variant="primary" block iconRight={ArrowRight} onClick={() => setMobileTab('code')}>
                Escrever código
              </Button>
            </div>
          </div>
          <div hidden={mobileTab !== 'code'} className="h-full flex-col [&:not([hidden])]:flex [&>section]:flex-1">
            {editorPanel}
          </div>
          <div hidden={mobileTab !== 'output'} className="h-full flex-col [&:not([hidden])]:flex [&>section]:flex-1 [&>section]:border-t-0">
            {outputPanel}
          </div>
        </div>
        {modal}
      </div>
    )
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-[minmax(320px,0.82fr)_minmax(0,1.18fr)]">
      <div className="min-h-0 overflow-y-auto border-r">{brief}</div>
      <div className="grid min-h-0 min-w-0 grid-rows-[minmax(220px,1fr)_minmax(200px,40%)]">
        {editorPanel}
        {outputPanel}
      </div>
      {modal}
    </div>
  )
}

