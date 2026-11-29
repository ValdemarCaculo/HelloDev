/*
  Perfil de demonstração: preenche o progresso com dados coerentes
  (duas semanas de estudo, cursos iniciados, exercícios resolvidos).
*/
import { courseById } from './courses'
import { exerciseById, xpFor } from './exercises'
import { dayKey, addDays } from '../utils/stats'

export function buildDemoState(prev) {
  const now = Date.now()
  const day = 86400000
  const lessons = {}
  const exercises = {}
  const activity = []
  let xp = 0

  const doneLessons = [
    ['logica-programacao', ['lp-algoritmo', 'lp-problema-codigo', 'lp-quiz-algoritmos', 'lp-variaveis', 'lp-condicoes', 'lp-pratica-par', 'lp-pratica-nota', 'lp-ciclos', 'lp-pratica-soma', 'lp-pratica-fizz', 'lp-externa-cev']],
    ['javascript-essencial', ['js-funcoes', 'js-pratica-saudacao', 'js-pratica-dobro', 'js-quiz-funcoes', 'js-strings', 'js-pratica-vogais']],
    ['html-css', ['hc-browser', 'hc-pratica-pagina']],
  ]

  let t = now - 12 * day
  for (const [courseId, ids] of doneLessons) {
    const course = courseById[courseId]
    for (const id of ids) {
      const lesson = course.lessonList.find((l) => l.id === id)
      t += Math.round(day * 0.9)
      if (lesson.exerciseId) {
        const ex = exerciseById[lesson.exerciseId]
        const gained = xpFor(ex)
        exercises[ex.id] = { status: 'solved', attempts: 2, viewedSolution: false, solvedAt: Math.min(t, now - 3600e3), xp: gained, code: ex.solution }
        xp += gained
        activity.push({ type: 'exercise', exerciseId: ex.id, courseId, xp: gained, at: Math.min(t, now - 3600e3) })
      } else {
        lessons[id] = Math.min(t, now - 3600e3)
        xp += 10
        activity.push({ type: 'lesson', courseId, lessonId: id, xp: 10, at: Math.min(t, now - 3600e3) })
      }
    }
  }
  exercises['contar-vogais'] = exercises['contar-vogais'] || { status: 'attempted', attempts: 1, viewedSolution: false }
  exercises['inverter-string'] = { status: 'attempted', attempts: 3, viewedSolution: false }

  const quizzes = {
    'lp-quiz-algoritmos': { score: 3, total: 3, at: now - 10 * day },
    'js-quiz-funcoes': { score: 2, total: 3, at: now - 4 * day },
  }
  xp += 25

  const days = {}
  const pattern = [0, 32, 25, 0, 41, 18, 0, 22, 35, 28, 15, 40, 26, 19]
  pattern.forEach((m, i) => {
    if (m) days[dayKey(addDays(new Date(), i - 13))] = m * 60
  })

  activity.sort((a, b) => b.at - a.at)

  return {
    ...prev,
    user: { ...prev.user, name: prev.user.name || 'Marta', createdAt: prev.user.createdAt || now - 14 * day },
    enrolled: { 'logica-programacao': now - 13 * day, 'javascript-essencial': now - 6 * day, 'html-css': now - 2 * day },
    lessons,
    exercises,
    quizzes,
    favorites: ['algoritmos-estruturas', 'javascript-essencial'],
    notes: { 'js-strings': { text: 'Strings são imutáveis → nome = nome.trim()\nsplit + reverse + join para inverter.', updatedAt: now - 2 * day, courseId: 'javascript-essencial' } },
    last: { courseId: 'javascript-essencial', lessonId: 'js-pratica-inverter', at: now - 5 * 3600e3 },
    lastByCourse: { 'javascript-essencial': 'js-pratica-inverter', 'logica-programacao': 'lp-externa-cev', 'html-css': 'hc-pratica-lista' },
    activity: activity.slice(0, 40),
    days,
    xp,
    unlocked: prev.unlocked,
  }
}
