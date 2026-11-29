import { useState } from 'react'
import { CircleCheck, CircleX, Play, RotateCcw } from 'lucide-react'
import CodeEditor from '../../components/playground/CodeEditor'
import { Button, ProgressBar } from '../../components/ui'
import SuccessSpark from '../../components/progress/SuccessSpark'
import { runCode } from '../../utils/runner'
import { exerciseById } from '../../data/exercises'
import { cn } from '@/lib/utils'

const ex = exerciseById.saudacao
/* Começa com um erro de propósito: falta a vírgula. O visitante executa, vê o diff e corrige. */
const START = "function saudacao(nome) {\n  return 'Olá ' + nome + '!'\n}\n"

/* O produto a sério, numa janela: editor, testes e diff (Taste Skill: o herói mostra a UI real) */
export default function HeroDemo() {
  const [code, setCode] = useState(START)
  const [res, setRes] = useState(null)
  const [running, setRunning] = useState(false)
  const [spark, setSpark] = useState(0)

  const run = async () => {
    setRunning(true)
    const r = await runCode({ code, entry: ex.entry, tests: ex.tests })
    const passed = r.results.length && r.results.every((t) => t.pass)
    setRes({ ...r, passed, at: Date.now() })
    setRunning(false)
    if (passed) setSpark((n) => n + 1)
  }

  const passCount = res?.results.filter((r) => r.pass).length ?? 0
  const firstFail = res?.results.find((r) => !r.pass)

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-2xl shadow-black/40" aria-label="Demonstração interativa do playground">
      <div className="flex h-10 items-center gap-3 border-b bg-raised px-3.5">
        <span className="flex gap-1.5" aria-hidden>
          <i className="size-2.5 rounded-full bg-surface-3" />
          <i className="size-2.5 rounded-full bg-surface-3" />
          <i className="size-2.5 rounded-full bg-surface-3" />
        </span>
        <span className="truncate font-mono text-xs text-muted-foreground">
          JavaScript Essencial <span className="text-faint">/</span> A primeira função
        </span>
        <ProgressBar value={res?.passed ? 18 : 12} label="Progresso no curso" className="ml-auto w-20" />
      </div>

      <div className="border-b px-4 py-3">
        <span className="eyebrow">Exercício 02</span>
        <p className="mt-1 text-sm">
          Escreve <code className="inline-code">saudacao(nome)</code> que devolve <code className="inline-code">Olá, nome!</code>
        </p>
      </div>

      <div className="bg-raised">
        <div className="flex h-11 items-center justify-between border-b pr-2 pl-4">
          <span className="font-mono text-xs text-muted-foreground">saudacao.js</span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              onClick={() => {
                setCode(START)
                setRes(null)
              }}
              aria-label="Repor código"
            />
            <span className="relative">
              <Button variant="primary" size="sm" icon={Play} onClick={run} loading={running}>
                Executar
              </Button>
              <SuccessSpark trigger={spark} />
            </span>
          </div>
        </div>
        <div className="h-[118px]">
          <CodeEditor value={code} onChange={setCode} onRun={run} ariaLabel="Editor da demonstração" />
        </div>
      </div>

      <div className="border-t p-3" aria-live="polite">
        <div className="mb-2 flex items-center justify-between px-1 font-mono text-xs">
          <span className="text-muted-foreground">Testes</span>
          <span className={cn(res ? (res.passed ? 'text-success' : 'text-destructive') : 'text-faint')}>{res ? `${passCount}/${ex.tests.length}` : `${ex.tests.length} por executar`}</span>
        </div>
        <ul className="grid gap-1">
          {(res?.results || ex.tests).map((t, i) => (
            <li key={i} className={cn('flex items-center gap-2 rounded-md px-2.5 py-1.5 font-mono text-[12.5px]', t.pass === undefined ? 'bg-muted' : t.pass ? 'bg-success-soft' : 'bg-danger-soft')}>
              {t.pass === undefined ? <span className="size-1.5 rounded-full bg-faint" /> : t.pass ? <CircleCheck className="size-3.5 text-success" /> : <CircleX className="size-3.5 text-destructive" />}
              <code>{t.label}</code>
            </li>
          ))}
        </ul>
        {firstFail && !res.error && (
          <div key={res.at} className="t-input is-shaking mt-2 grid grid-cols-2 gap-2">
            <div className="grid gap-0.5 rounded-md border bg-background px-3 py-2">
              <span className="eyebrow">Esperado</span>
              <code className="font-mono text-[12.5px] text-success">{firstFail.expected}</code>
            </div>
            <div className="grid gap-0.5 rounded-md border bg-background px-3 py-2">
              <span className="eyebrow">Obtido</span>
              <code className="font-mono text-[12.5px] text-destructive">{firstFail.received}</code>
            </div>
          </div>
        )}
        {res?.error && (
          <p className="mt-2 font-mono text-xs text-destructive">
            {res.error.name}: {res.error.message}
          </p>
        )}
        <p className="mt-2.5 px-1 text-[13px] text-muted-foreground">{res?.passed ? 'Feito. É assim em todas as aulas.' : res ? 'Compara o esperado com o obtido e corrige a linha 2.' : 'Há um erro escondido. Executa para o encontrares.'}</p>
      </div>
    </div>
  )
}
