import { useState } from 'react'
import { CircleCheck, CircleX, Play, RotateCcw } from 'lucide-react'
import CodeEditor from '../../components/playground/CodeEditor'
import { Button, ProgressBar } from '../../components/ui'
import Sparks from '../../components/reactbits/Sparks'
import { runCode } from '../../utils/runner'
import { exerciseById } from '../../data/exercises'
import styles from './Home.module.css'

const ex = exerciseById.saudacao
/* Começa com um erro intencional: falta a vírgula. O visitante executa, vê o diff e corrige. */
const START = "function saudacao(nome) {\n  return 'Olá ' + nome + '!'\n}\n"

export default function HeroDemo() {
  const [code, setCode] = useState(START)
  const [res, setRes] = useState(null)
  const [running, setRunning] = useState(false)
  const [spark, setSpark] = useState(0)

  const run = async () => {
    setRunning(true)
    const r = await runCode({ code, entry: ex.entry, tests: ex.tests })
    const passed = r.results.length && r.results.every((t) => t.pass)
    setRes({ ...r, passed })
    setRunning(false)
    if (passed) setSpark((n) => n + 1)
  }

  const passCount = res?.results.filter((r) => r.pass).length ?? 0
  const firstFail = res?.results.find((r) => !r.pass)

  return (
    <div className={styles.demo} aria-label="Demonstração interativa do playground">
      <div className={styles.demoBar}>
        <span className={styles.dots} aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.demoCrumb}>
          JavaScript Essencial <span>/</span> A primeira função
        </span>
        <ProgressBar value={res?.passed ? 18 : 12} label="Progresso no curso" className={styles.demoProgress} />
      </div>

      <div className={styles.demoGrid}>
        <div className={styles.demoBrief}>
          <span className="label">Exercício 02</span>
          <p>
            Escreve <code className="inline-code">saudacao(nome)</code> que devolve <code className="inline-code">Olá, nome!</code>
          </p>
          <p className={styles.demoNudge}>{res?.passed ? 'Feito. É assim em todas as aulas.' : res ? 'Compara o esperado com o obtido e corrige.' : 'Há um erro escondido. Executa para o encontrares.'}</p>
        </div>

        <div className={styles.demoEditor}>
          <div className={styles.demoTabs}>
            <span>saudacao.js</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => { setCode(START); setRes(null) }} aria-label="Repor código">
                <span className="sr-only">Repor</span>
              </Button>
              <span style={{ position: 'relative' }}>
                <Button variant="primary" size="sm" icon={Play} onClick={run} loading={running}>
                  Executar
                </Button>
                <Sparks trigger={spark} />
              </span>
            </div>
          </div>
          <div className={styles.demoCode}>
            <CodeEditor value={code} onChange={setCode} onRun={run} ariaLabel="Editor da demonstração" />
          </div>
        </div>

        <div className={styles.demoOut} data-state={res ? (res.passed ? 'pass' : 'fail') : 'idle'} aria-live="polite">
          <div className={styles.demoOutHead}>
            <span>Testes</span>
            <span className={styles.demoCount}>{res ? `${passCount}/${ex.tests.length}` : `${ex.tests.length} por executar`}</span>
          </div>
          <ul>
            {(res?.results || ex.tests).map((t, i) => (
              <li key={i} data-state={t.pass === undefined ? 'idle' : t.pass ? 'pass' : 'fail'}>
                {t.pass === undefined ? <span className={styles.idleDot} /> : t.pass ? <CircleCheck size={14} /> : <CircleX size={14} />}
                <code>{t.label}</code>
              </li>
            ))}
          </ul>
          {firstFail && !res.error && (
            <div className={styles.demoDiff}>
              <div>
                <span className="label">Esperado</span>
                <code>{firstFail.expected}</code>
              </div>
              <div>
                <span className="label">Obtido</span>
                <code data-bad>{firstFail.received}</code>
              </div>
            </div>
          )}
          {res?.error && <p className={styles.demoErr}>{res.error.name}: {res.error.message}</p>}
        </div>
      </div>
    </div>
  )
}
