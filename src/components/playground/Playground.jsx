import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, CircleCheck, CircleX, Eye, FlaskConical, Lightbulb, Play, RotateCcw, Terminal, TriangleAlert, Code2, FileText, MonitorPlay, ChevronDown } from 'lucide-react'
import CodeEditor from './CodeEditor'
import CodeBlock from './CodeBlock'
import { Button, Kbd, Modal, Tag, Tooltip, cx } from '../ui'
import RichText from '../ui/RichText'
import Sparks from '../reactbits/Sparks'
import { runCode, evaluateHtml } from '../../utils/runner'
import { friendlyError } from '../../utils/errors'
import { DIFFICULTY, EVALUATION, KIND, xpFor } from '../../data/exercises'
import { useProgress } from '../../context/ProgressContext'
import { useToast } from '../../context/ToastContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import s from './Playground.module.css'

const FILE = { javascript: 'solucao.js', html: 'index.html' }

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
    <section className={s.brief} aria-label="Enunciado">
      {headerSlot}
      <div className={s.briefHead}>
        <div className={s.metaRow}>
          <Tag tone={exercise.difficulty === 'avancado' ? 'warn' : undefined}>{DIFFICULTY[exercise.difficulty].label}</Tag>
          <Tag>{KIND[exercise.kind]}</Tag>
          <Tooltip text={evalInfo.detail} side="bottom">
            <Tag tone="plain" tabIndex={0}>
              <FlaskConical size={12} aria-hidden /> {evalInfo.label}
            </Tag>
          </Tooltip>
        </div>
        <h1 className={s.title}>
          {exercise.title}
          {solved && (
            <span className={s.solvedBadge}>
              <CircleCheck size={16} aria-hidden /> Resolvido
            </span>
          )}
        </h1>
      </div>
      <div className={s.prompt}>
        {exercise.prompt.map((p, i) => (
          <RichText key={i} text={p} />
        ))}
      </div>

      {exercise.examples?.length > 0 && (
        <div className={s.examples}>
          <span className="label">Exemplos</span>
          <dl>
            {exercise.examples.map((ex, i) => (
              <div key={i} className={s.example}>
                <dt>
                  <code>{ex.input}</code>
                </dt>
                <dd>
                  <span aria-hidden>→</span> <code>{ex.output}</code>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {state.prefs.hints && exercise.hints?.length > 0 && !solved && (
        <div className={s.hints}>
          <button type="button" className={s.hintToggle} aria-expanded={hintsOpen} onClick={() => setHintsOpen((o) => !o)}>
            <Lightbulb size={14} aria-hidden /> {hintsOpen ? 'Esconder dicas' : `Ver dica${exercise.hints.length > 1 ? 's' : ''}`}
            <ChevronDown size={14} aria-hidden className={s.chev} />
          </button>
          {hintsOpen && (
            <ul className={s.hintList}>
              {exercise.hints.map((h, i) => (
                <li key={i}>
                  <RichText text={h} as="span" />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {(solved || showExplain) && exercise.explanation && (
        <details className={s.explain} open={showExplain || undefined}>
          <summary>
            <FileText size={14} aria-hidden /> Solução explicada
          </summary>
          <div className={s.explainBody}>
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
      <div className={s.logic}>
        {brief}
        <section className={s.logicPanel} aria-label="Resposta">
          {exercise.code && <CodeBlock code={exercise.code} lang={lang} copy={false} />}
          <fieldset className={s.options} disabled={answered?.passed}>
            <legend className="label">Escolhe uma resposta</legend>
            {exercise.options.map((o, i) => {
              const optState =
                answered && answered.choice === i ? (answered.passed ? 'right' : 'wrong') : answered?.passed && i === exercise.answer ? 'right' : undefined
              return (
                <label key={i} className={s.option} data-state={optState} data-checked={choice === i || undefined}>
                  <input type="radio" name={`opt-${exercise.id}`} checked={choice === i} onChange={() => { setChoice(i); if (answered && !answered.passed) setAnswered(null) }} />
                  <span className={s.optKey}>{String.fromCharCode(65 + i)}</span>
                  <code>{o}</code>
                </label>
              )
            })}
          </fieldset>
          {answered && (
            <div className={s.feedback} data-tone={answered.passed ? 'pass' : 'fail'} role="status">
              {answered.passed ? <CircleCheck size={18} aria-hidden /> : <CircleX size={18} aria-hidden />}
              <div>
                <strong>{answered.passed ? 'Certo.' : 'Ainda não. Relê o código linha a linha e tenta outra opção.'}</strong>
                {answered.passed && exercise.explanation.map((p, i) => <RichText key={i} text={p} />)}
              </div>
            </div>
          )}
          <div className={s.logicActions}>
            {answered?.passed || solved ? (
              next && (
                <Button variant="primary" iconRight={ArrowRight} onClick={next.onClick} to={next.to}>
                  {next.label}
                </Button>
              )
            ) : (
              <span style={{ position: 'relative' }}>
                <Button variant="primary" icon={CircleCheck} onClick={checkAnswer} disabled={choice == null}>
                  Verificar resposta
                </Button>
                <Sparks trigger={spark} />
              </span>
            )}
          </div>
        </section>
      </div>
    )
  }

  /* ───────── Editor + resultado ───────── */
  const editorPanel = (
    <section className={s.editorPanel} aria-label="Editor">
      <div className={s.toolbar}>
        <div className={s.fileTab}>
          <Code2 size={14} aria-hidden />
          {FILE[exercise.language] || 'solucao.js'}
        </div>
        <div className={s.tools}>
          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={reset} title="Repor o código inicial">
            <span className={s.hideSm}>Reiniciar</span>
          </Button>
          <Button variant="ghost" size="sm" icon={Eye} onClick={() => (solved ? revealSolution() : setConfirmSolution(true))}>
            <span className={s.hideSm}>Solução</span>
          </Button>
          <span style={{ position: 'relative' }}>
            <Button variant="primary" size="sm" icon={Play} onClick={run} loading={running} aria-keyshortcuts="Control+Enter Meta+Enter">
              {running ? 'A executar…' : exercise.kind === 'html' ? 'Verificar' : 'Executar'}
              <span className={s.kbdHint}>
                <Kbd>⌘</Kbd>
                <Kbd>↵</Kbd>
              </span>
            </Button>
            <Sparks trigger={spark} />
          </span>
        </div>
      </div>
      <div className={s.editor}>
        <CodeEditor key={exercise.id} value={codeState} onChange={onCodeChange} viewRef={viewRef} language={exercise.language} onRun={run} ariaLabel={`Editor: ${exercise.title}`} />
      </div>
    </section>
  )

  const failed = result?.results.find((r) => !r.pass)
  const err = result?.error ? friendlyError(result.error) : null

  const outputPanel = (
    <section className={s.output} aria-label="Resultado" data-state={result ? (result.passed ? 'pass' : 'fail') : 'idle'}>
      <div className={s.outTabs} role="tablist" aria-label="Resultado">
        {exercise.kind === 'html' && (
          <button role="tab" aria-selected={outTab === 'preview'} onClick={() => setOutTab('preview')}>
            <MonitorPlay size={14} aria-hidden /> Pré-visualização
          </button>
        )}
        <button role="tab" aria-selected={outTab === 'tests'} onClick={() => setOutTab('tests')}>
          <FlaskConical size={14} aria-hidden /> Testes
          <span className={s.count} data-tone={result ? (result.passed ? 'pass' : 'fail') : undefined}>
            {result ? `${passCount}/${total}` : total}
          </span>
        </button>
        {exercise.kind !== 'html' && (
          <button role="tab" aria-selected={outTab === 'console'} onClick={() => setOutTab('console')}>
            <Terminal size={14} aria-hidden /> Consola
            {result?.logs?.length > 0 && <span className={s.count}>{result.logs.length}</span>}
          </button>
        )}
      </div>

      <div className={s.outBody}>
        {result && outTab !== 'preview' && (
          <div className={s.feedback} data-tone={result.passed ? 'pass' : 'fail'} role="status" key={result.at}>
            {result.passed ? <CircleCheck size={18} aria-hidden /> : err ? <TriangleAlert size={18} aria-hidden /> : <CircleX size={18} aria-hidden />}
            <div>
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
              <Button variant="primary" size="sm" iconRight={ArrowRight} onClick={next.onClick} to={next.to} className={s.nextBtn}>
                {next.label}
              </Button>
            )}
          </div>
        )}

        {outTab === 'preview' && <iframe title="Pré-visualização do HTML" className={s.preview} sandbox="" srcDoc={`<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:16px;line-height:1.5;color:#111;background:#fff}</style></head><body>${codeState}</body></html>`} />}

        {outTab === 'tests' && (
          <ol className={s.tests}>
            {(result?.results?.length ? result.results : exercise.tests.map((t) => ({ label: t.label }))).map((r, i) => (
              <li key={i} className={s.test} data-state={r.pass === undefined ? 'idle' : r.pass ? 'pass' : 'fail'} data-open={r === failed || undefined}>
                <span className={s.testIcon} aria-hidden>
                  {r.pass === undefined ? <span className={s.idleDot} /> : r.pass ? <CircleCheck size={15} /> : <CircleX size={15} />}
                </span>
                <span className={s.testLabel}>
                  <code>{r.label}</code>
                  <span className="sr-only">{r.pass === undefined ? 'por executar' : r.pass ? 'aprovado' : 'falhado'}</span>
                </span>
                {r.pass === false && (
                  <div className={s.diff}>
                    <div>
                      <span className="label">Esperado</span>
                      <code>{r.expected}</code>
                    </div>
                    <div>
                      <span className="label">Obtido</span>
                      <code data-bad>{r.error ? `${r.error.name}: ${r.error.message}` : r.received}</code>
                    </div>
                  </div>
                )}
              </li>
            ))}
            {!result?.results?.length && <li className={s.testHint}>Carrega em Executar para correr {total} teste{total === 1 ? '' : 's'}.</li>}
          </ol>
        )}

        {outTab === 'console' && (
          <div className={s.console} role="log">
            {result?.logs?.length ? (
              result.logs.map((l, i) => (
                <div key={i} className={s.logLine} data-level={l.level}>
                  <span aria-hidden>›</span>
                  <pre>{l.text}</pre>
                </div>
              ))
            ) : (
              <p className={s.testHint}>{result ? 'Nada foi escrito na consola. Usa console.log(valor) para inspecionar.' : 'A saída de console.log aparece aqui.'}</p>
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
          <Button variant="ghost" onClick={() => setConfirmSolution(false)} data-autofocus>
            Continuar a tentar
          </Button>
          <Button variant="primary" icon={Eye} onClick={revealSolution}>
            Mostrar solução
          </Button>
        </>
      }
    >
      <p>
        O editor vai ser substituído pela solução de referência e verás a explicação. Se resolveres depois, recebes <strong style={{ color: 'var(--text)' }}>{Math.round(xpFor(exercise) / 2)} XP</strong> em vez de {xpFor(exercise)}.
      </p>
      {result && !result.passed && <p style={{ marginTop: 8 }}>Antes disso: o teu código passa {passCount} de {total} testes. Pode faltar pouco.</p>}
    </Modal>
  )

  if (isMobile) {
    return (
      <div className={s.mobile}>
        <div className={s.mobileTabs} role="tablist" aria-label="Secções do exercício">
          {[
            ['brief', 'Enunciado', FileText],
            ['code', 'Código', Code2],
            ['output', result ? `Resultado ${passCount}/${total}` : 'Resultado', FlaskConical],
          ].map(([v, l, I]) => (
            <button key={v} role="tab" aria-selected={mobileTab === v} onClick={() => setMobileTab(v)} data-tone={v === 'output' && result ? (result.passed ? 'pass' : 'fail') : undefined}>
              <I size={14} aria-hidden /> {l}
            </button>
          ))}
        </div>
        <div className={s.mobileBody}>
          <div hidden={mobileTab !== 'brief'} className={s.mobileScroll}>
            {brief}
            <div className={s.mobileCta}>
              <Button variant="primary" block iconRight={ArrowRight} onClick={() => setMobileTab('code')}>
                Escrever código
              </Button>
            </div>
          </div>
          <div hidden={mobileTab !== 'code'} className={s.mobileFill}>
            {editorPanel}
          </div>
          <div hidden={mobileTab !== 'output'} className={s.mobileFill}>
            {outputPanel}
          </div>
        </div>
        {modal}
      </div>
    )
  }

  return (
    <div className={cx(s.split)}>
      <div className={s.briefCol}>{brief}</div>
      <div className={s.workCol}>
        {editorPanel}
        {outputPanel}
      </div>
      {modal}
    </div>
  )
}

