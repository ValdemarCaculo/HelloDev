import { courses, courseById } from '../data/courses'
import { exerciseById } from '../data/exercises'
import { achievements } from '../data/achievements'

export const dayKey = (d = new Date()) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

export function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

/* Uma aula está concluída se foi marcada, ou se o exercício dela foi resolvido */
export function isLessonDone(state, lesson) {
  if (state.lessons[lesson.id]) return true
  if (lesson.exerciseId && state.exercises[lesson.exerciseId]?.status === 'solved') return true
  return false
}

export function courseProgress(state, courseOrId) {
  const course = typeof courseOrId === 'string' ? courseById[courseOrId] : courseOrId
  if (!course) return { done: 0, total: 0, pct: 0, status: 'novo' }
  const done = course.lessonList.filter((l) => isLessonDone(state, l)).length
  const total = course.lessonCount
  const pct = total ? Math.round((done / total) * 100) : 0
  const started = Boolean(state.enrolled[course.id]) || done > 0
  const status = total && done === total ? 'concluido' : started ? 'em-curso' : 'novo'
  return { done, total, pct, status }
}

export function nextLesson(state, course) {
  return course.lessonList.find((l) => !isLessonDone(state, l)) || null
}

export function streaks(days) {
  const keys = Object.keys(days).filter((k) => days[k] > 0)
  const set = new Set(keys)
  let current = 0
  let cursor = new Date()
  if (!set.has(dayKey(cursor))) cursor = addDays(cursor, -1)
  while (set.has(dayKey(cursor))) {
    current++
    cursor = addDays(cursor, -1)
  }
  let best = 0
  for (const k of keys) {
    const prev = dayKey(addDays(new Date(k + 'T12:00:00'), -1))
    if (set.has(prev)) continue
    let len = 0
    let c = new Date(k + 'T12:00:00')
    while (set.has(dayKey(c))) {
      len++
      c = addDays(c, 1)
    }
    best = Math.max(best, len)
  }
  return { current, best: Math.max(best, current) }
}

/* Últimos 7 dias, de mais antigo para hoje, em minutos */
export function weekActivity(days) {
  const labels = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i - 6)
    const k = dayKey(d)
    return { key: k, label: labels[d.getDay()], minutes: Math.round((days[k] || 0) / 60), today: i === 6 }
  })
}

export function computeStats(state) {
  const solved = Object.entries(state.exercises).filter(([, e]) => e.status === 'solved')
  const perCourse = courses.map((c) => ({ course: c, ...courseProgress(state, c) }))
  const { current, best } = streaks(state.days)
  const week = weekActivity(state.days)
  const totalSeconds = Object.values(state.days).reduce((s, v) => s + v, 0)
  return {
    xp: state.xp,
    level: Math.floor(state.xp / 250) + 1,
    levelProgress: (state.xp % 250) / 250,
    lessonsDone: courses.reduce((s, c) => s + c.lessonList.filter((l) => isLessonDone(state, l)).length, 0),
    exercisesSolved: solved.length,
    solvedWithoutSolution: solved.filter(([, e]) => !e.viewedSolution).length,
    advancedSolved: solved.filter(([id]) => exerciseById[id]?.difficulty === 'avancado').length,
    perfectQuizzes: Object.values(state.quizzes).filter((q) => q.score === q.total).length,
    streak: current,
    bestStreak: best,
    coursesStarted: perCourse.filter((p) => p.status === 'em-curso'),
    coursesDone: perCourse.filter((p) => p.status === 'concluido'),
    coursesCompleted: perCourse.filter((p) => p.status === 'concluido').length,
    notesCount: Object.values(state.notes).filter((n) => n.text.trim()).length,
    week,
    weekMinutes: week.reduce((s, d) => s + d.minutes, 0),
    totalMinutes: Math.round(totalSeconds / 60),
  }
}

export function unlockedNow(stats) {
  return achievements.filter((a) => a.test(stats)).map((a) => a.id)
}

export function relativeTime(ts) {
  if (!ts) return ''
  const diff = Date.now() - ts
  const min = Math.round(diff / 60000)
  if (min < 1) return 'agora mesmo'
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.round(h / 24)
  if (d === 1) return 'ontem'
  if (d < 30) return `há ${d} dias`
  return new Date(ts).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })
}
