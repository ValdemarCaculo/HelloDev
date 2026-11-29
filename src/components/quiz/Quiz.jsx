import { useEffect, useState } from 'react'
import { ArrowRight, CircleCheck, CircleX, RotateCcw } from 'lucide-react'
import { Button, ProgressRing } from '../ui'
import { Inline } from '../ui/RichText'
import Sparks from '../reactbits/Sparks'
import { useProgress } from '../../context/ProgressContext'
import s from './Quiz.module.css'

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
    <div className={s.quiz}>
      {best && !submitted && (
        <p className={s.best}>
          Melhor resultado: <strong>{best.score}/{best.total}</strong>. Podes repetir quando quiseres.
        </p>
      )}
      <ol className={s.questions}>
        {questions.map((q, i) => {
          const chosen = answers[i]
          return (
            <li key={i} className={s.q}>
              <fieldset disabled={submitted}>
                <legend>
                  <span className={s.qNum}>{String(i + 1).padStart(2, '0')}</span>
                  <Inline text={q.q} />
                </legend>
                <div className={s.opts}>
                  {q.options.map((o, j) => {
                    const st = submitted ? (j === q.answer ? 'right' : j === chosen ? 'wrong' : undefined) : undefined
                    return (
                      <label key={j} className={s.opt} data-checked={chosen === j || undefined} data-state={st}>
                        <input type="radio" name={`${lessonId}-${i}`} checked={chosen === j} onChange={() => setAnswers((a) => ({ ...a, [i]: j }))} />
                        <span className={s.radio} aria-hidden />
                        <span>
                          <Inline text={o} />
                        </span>
                        {st === 'right' && <CircleCheck size={16} className={s.mark} aria-label="Resposta correta" />}
                        {st === 'wrong' && <CircleX size={16} className={s.mark} aria-label="A tua resposta, incorreta" />}
                      </label>
                    )
                  })}
                </div>
                {submitted && (
                  <p className={s.explain} data-ok={chosen === q.answer || undefined}>
                    <Inline text={q.explain} />
                  </p>
                )}
              </fieldset>
            </li>
          )
        })}
      </ol>

      {submitted ? (
        <div className={s.result} data-pass={passed || undefined} role="status">
          <ProgressRing value={(score / questions.length) * 100} size={56} stroke={5}>
            <span className={s.ringText}>
              {score}/{questions.length}
            </span>
          </ProgressRing>
          <div>
            <strong>{score === questions.length ? 'Tudo certo.' : passed ? 'Passaste.' : 'Ainda não chega.'}</strong>
            <p>{passed ? 'A aula ficou concluída. As explicações acima ajudam a fixar o que falhou.' : `Precisas de ${Math.ceil(questions.length * PASS)} respostas certas. Lê as explicações e tenta outra vez.`}</p>
          </div>
          <div className={s.resultActions}>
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
              <span style={{ position: 'relative' }}>
                <Button variant="primary" iconRight={ArrowRight} onClick={onNext}>
                  {nextLabel}
                </Button>
                <Sparks trigger={spark} />
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className={s.submitRow}>
          <span>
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
