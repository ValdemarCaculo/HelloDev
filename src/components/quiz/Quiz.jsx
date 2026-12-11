import { useEffect, useState } from 'react'
import { ArrowRight, CircleCheck, CircleX, RotateCcw } from 'lucide-react'
import { Button, ProgressRing } from '../ui'
import { Inline } from '../ui/RichText'
import SuccessSpark from '../progress/SuccessSpark'
import { cn } from '@/lib/utils'
import { useProgress } from '../../context/ProgressContext'

const PASS = 0.6

export default function Quiz({ courseId, lessonId, questions, onNext, nextLabel }) {
  const { state, saveQuiz, completeLesson } = useProgress()
  const best = state.quizzes[lessonId]
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [spark, setSpark] = useState(0)

  useEffect(() => {
    setAnswers({})
    setSubmitted(false)
  }, [lessonId])

  const score = questions.filter((q, i) => answers[i] === q.answer).length
  const allAnswered = Object.keys(answers).length === questions.length
  const passed = score / questions.length >= PASS

  const submit = () => {
    setSubmitted(true)
    saveQuiz(courseId, lessonId, score, questions.length)
    if (score / questions.length >= PASS) {
      completeLesson(courseId, lessonId)
      setSpark((n) => n + 1)
    }
  }

  return (
    <div className="grid gap-8">
      {best && !submitted && (
        <p className="rounded-md border bg-card px-4 py-3 text-sm text-muted-foreground [&_strong]:text-foreground">
          Melhor resultado: <strong>{best.score}/{best.total}</strong>. Podes repetir quando quiseres.
        </p>
      )}
      <ol className="grid gap-8">
        {questions.map((q, i) => {
          const chosen = answers[i]
          return (
            <li key={i}>
              <fieldset disabled={submitted} className="grid gap-3">
                <legend className="mb-3 flex gap-3 font-display text-lg leading-snug font-medium">
                  <span className="pt-1 font-mono text-xs text-faint">{String(i + 1).padStart(2, '0')}</span>
                  <Inline text={q.q} />
                </legend>
                <div className="grid gap-2">
                  {q.options.map((o, j) => {
                    const st = submitted ? (j === q.answer ? 'right' : j === chosen ? 'wrong' : undefined) : undefined
                    return (
                      <label key={j} className={cn('lift group flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 py-3 text-[15px] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:disabled]:cursor-default has-[:disabled]:hover:translate-y-0', chosen === j && !st && 'border-brand-line bg-brand-soft', st === 'right' && 'border-success/50 bg-success-soft', st === 'wrong' && 'border-destructive/50 bg-danger-soft')}>
                        <input className="sr-only" type="radio" name={`${lessonId}-${i}`} checked={chosen === j} onChange={() => setAnswers((a) => ({ ...a, [i]: j }))} />
                        <span className={cn('grid size-[18px] flex-none place-items-center rounded-full border-2 transition-colors', chosen === j ? 'border-primary' : 'border-input')} aria-hidden>
                          <span className={cn('size-2 rounded-full bg-primary transition-transform duration-(--duration-fast) ease-(--ease-bounce)', chosen === j ? 'scale-100' : 'scale-0')} />
                        </span>
                        <span className="flex-1">
                          <Inline text={o} />
                        </span>
                        {st === 'right' && <CircleCheck className="size-4 text-success" aria-label="Resposta correta" />}
                        {st === 'wrong' && <CircleX className="size-4 text-destructive" aria-label="A tua resposta, incorreta" />}
                      </label>
                    )
                  })}
                </div>
                {submitted && (
                  <p className={cn('border-l-2 py-1 pl-3 text-sm leading-relaxed text-muted-foreground', chosen === q.answer ? 'border-success' : 'border-destructive')}>
                    <Inline text={q.explain} />
                  </p>
                )}
              </fieldset>
            </li>
          )
        })}
      </ol>

      {submitted ? (
        <div className={cn('grid items-center gap-4 rounded-lg border p-5 sm:grid-cols-[auto_1fr_auto]', passed ? 'border-success/40 bg-success-soft' : 'bg-card')} role="status">
          <ProgressRing value={(score / questions.length) * 100} size={56} stroke={5}>
            <span className="font-mono text-[13px] font-semibold">
              {score}/{questions.length}
            </span>
          </ProgressRing>
          <div className="grid gap-1">
            <strong className="font-display text-lg font-medium">{score === questions.length ? 'Tudo certo.' : passed ? 'Passaste.' : 'Ainda não chega.'}</strong>
            <p className="text-sm text-muted-foreground">{passed ? 'A aula ficou concluída. As explicações acima ajudam a fixar o que falhou.' : `Precisas de ${Math.ceil(questions.length * PASS)} respostas certas. Lê as explicações e tenta outra vez.`}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={passed ? 'ghost' : 'secondary'}
              icon={RotateCcw}
              onClick={() => {
                setAnswers({})
                setSubmitted(false)
              }}
            >
              Repetir
            </Button>
            {passed && onNext && (
              <span className="relative">
                <Button variant="primary" iconRight={ArrowRight} onClick={onNext}>
                  {nextLabel}
                </Button>
                <SuccessSpark trigger={spark} />
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4 border-t pt-5">
          <span className="font-mono text-[13px] text-muted-foreground">
            {Object.keys(answers).length} de {questions.length} respondidas
          </span>
          <Button variant="primary" onClick={submit} disabled={!allAnswered}>
            Ver resultado
          </Button>
        </div>
      )}
    </div>
  )
}
