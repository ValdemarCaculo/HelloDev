import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { computeStats, dayKey, unlockedNow } from '../utils/stats'
import { exerciseById, xpFor } from '../data/exercises'
import { achievementById } from '../data/achievements'
import { buildDemoState } from '../data/demo'
import { useToast } from './ToastContext'

const STORAGE_KEY = 'hellodev:v1'
const XP_LESSON = 10
const XP_QUIZ_ANSWER = 5

export const initialState = {
  version: 1,
  user: { name: '', avatar: 0, createdAt: null },
  enrolled: {},
  lessons: {},
  exercises: {},
  quizzes: {},
  favorites: [],
  notes: {},
  code: {},
  last: null,
  lastByCourse: {},
  activity: [],
  days: {},
  xp: 0,
  unlocked: {},
  prefs: { editorFontSize: 14, motion: 'system', theme: 'system', hints: true, weeklyGoal: 120 },
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw)
    if (parsed.version !== 1) return initialState
    return { ...initialState, ...parsed, prefs: { ...initialState.prefs, ...parsed.prefs }, user: { ...initialState.user, ...parsed.user } }
  } catch {
    return initialState
  }
}

const log = (state, entry) => ({ ...state, activity: [{ at: Date.now(), ...entry }, ...state.activity].slice(0, 40) })
const touchDay = (state, seconds = 0) => {
  const k = dayKey()
  return { ...state, days: { ...state.days, [k]: (state.days[k] || 0) + seconds } }
}

function reducer(state, action) {
  switch (action.type) {
    case 'enroll': {
      if (state.enrolled[action.courseId]) return state
      return log({ ...state, enrolled: { ...state.enrolled, [action.courseId]: Date.now() } }, { type: 'enroll', courseId: action.courseId })
    }
    case 'visit': {
      const { courseId, lessonId } = action
      return {
        ...state,
        enrolled: state.enrolled[courseId] ? state.enrolled : { ...state.enrolled, [courseId]: Date.now() },
        last: { courseId, lessonId, at: Date.now() },
        lastByCourse: { ...state.lastByCourse, [courseId]: lessonId },
      }
    }
    case 'completeLesson': {
      if (state.lessons[action.lessonId]) return state
      const s = { ...state, lessons: { ...state.lessons, [action.lessonId]: Date.now() }, xp: state.xp + XP_LESSON }
      return touchDay(log(s, { type: 'lesson', courseId: action.courseId, lessonId: action.lessonId, xp: XP_LESSON }), 1)
    }
    case 'uncompleteLesson': {
      if (!state.lessons[action.lessonId]) return state
      const lessons = { ...state.lessons }
      delete lessons[action.lessonId]
      return { ...state, lessons, xp: Math.max(0, state.xp - XP_LESSON) }
    }
    case 'attempt': {
      const { exerciseId, passed, code } = action
      const prev = state.exercises[exerciseId] || { status: 'attempted', attempts: 0, viewedSolution: false }
      if (prev.status === 'solved') {
        return { ...state, exercises: { ...state.exercises, [exerciseId]: { ...prev, attempts: prev.attempts + 1, code } } }
      }
      if (!passed) {
        return touchDay({ ...state, exercises: { ...state.exercises, [exerciseId]: { ...prev, attempts: prev.attempts + 1, code } } }, 1)
      }
      const ex = exerciseById[exerciseId]
      const gained = prev.viewedSolution ? Math.round(xpFor(ex) / 2) : xpFor(ex)
      const next = { ...prev, status: 'solved', attempts: prev.attempts + 1, solvedAt: Date.now(), xp: gained, code }
      const s = { ...state, exercises: { ...state.exercises, [exerciseId]: next }, xp: state.xp + gained }
      return touchDay(log(s, { type: 'exercise', exerciseId, xp: gained, courseId: action.courseId }), 1)
    }
    case 'viewSolution': {
      const prev = state.exercises[action.exerciseId] || { status: 'attempted', attempts: 0 }
      return { ...state, exercises: { ...state.exercises, [action.exerciseId]: { ...prev, viewedSolution: true } } }
    }
    case 'saveCode':
      return { ...state, code: { ...state.code, [action.key]: action.code } }
    case 'clearCode': {
      const code = { ...state.code }
      delete code[action.key]
      return { ...state, code }
    }
    case 'quiz': {
      const { lessonId, score, total, courseId } = action
      const prev = state.quizzes[lessonId]
      const best = prev && prev.score >= score ? prev : { score, total, at: Date.now() }
      const gained = Math.max(0, (best.score - (prev?.score || 0)) * XP_QUIZ_ANSWER)
      const s = { ...state, quizzes: { ...state.quizzes, [lessonId]: best }, xp: state.xp + gained }
      return touchDay(log(s, { type: 'quiz', lessonId, courseId, score, total, xp: gained }), 1)
    }
    case 'toggleFavorite': {
      const has = state.favorites.includes(action.courseId)
      return { ...state, favorites: has ? state.favorites.filter((f) => f !== action.courseId) : [...state.favorites, action.courseId] }
    }
    case 'note':
      return { ...state, notes: { ...state.notes, [action.lessonId]: { text: action.text, updatedAt: Date.now(), courseId: action.courseId } } }
    case 'study':
      return touchDay(state, action.seconds)
    case 'unlock': {
      const unlocked = { ...state.unlocked }
      for (const id of action.ids) unlocked[id] = Date.now()
      return { ...state, unlocked }
    }
    case 'user':
      return { ...state, user: { ...state.user, ...action.patch, createdAt: state.user.createdAt || Date.now() } }
    case 'prefs':
      return { ...state, prefs: { ...state.prefs, ...action.patch } }
    case 'reset':
      return { ...initialState, user: action.keepUser ? state.user : initialState.user, prefs: state.prefs }
    case 'demo':
      return buildDemoState(state)
    default:
      return state
  }
}

const ProgressContext = createContext(null)

export function ProgressProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  const toast = useToast()
  const firstRun = useRef(true)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* armazenamento cheio ou bloqueado: a sessão continua em memória */
    }
  }, [state])

  const stats = useMemo(() => computeStats(state), [state])

  /* Desbloquear conquistas quando as estatísticas mudam */
  useEffect(() => {
    const fresh = unlockedNow(stats).filter((id) => !state.unlocked[id])
    if (!fresh.length) {
      firstRun.current = false
      return
    }
    dispatch({ type: 'unlock', ids: fresh })
    if (!firstRun.current) {
      for (const id of fresh) toast({ tone: 'achievement', title: achievementById[id].title, message: achievementById[id].description })
    }
    firstRun.current = false
  }, [stats, state.unlocked, toast])

  /* Preferência de movimento reduzido */
  useEffect(() => {
    const el = document.documentElement
    if (state.prefs.motion === 'reduced') el.dataset.motion = 'reduced'
    else delete el.dataset.motion
    el.style.setProperty('--editor-fs', `${state.prefs.editorFontSize}px`)
  }, [state.prefs.motion, state.prefs.editorFontSize])

  /* Tema: 'system' segue o sistema operativo e reage a mudanças em tempo real */
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const apply = () => {
      const t = state.prefs.theme === 'system' ? (mq.matches ? 'light' : 'dark') : state.prefs.theme
      document.documentElement.dataset.theme = t
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#f5f9ff' : '#071426')
    }
    apply()
    if (state.prefs.theme !== 'system') return
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [state.prefs.theme])

  const actions = useMemo(
    () => ({
      enroll: (courseId) => dispatch({ type: 'enroll', courseId }),
      visit: (courseId, lessonId) => dispatch({ type: 'visit', courseId, lessonId }),
      completeLesson: (courseId, lessonId) => dispatch({ type: 'completeLesson', courseId, lessonId }),
      uncompleteLesson: (lessonId) => dispatch({ type: 'uncompleteLesson', lessonId }),
      attempt: (exerciseId, passed, code, courseId) => dispatch({ type: 'attempt', exerciseId, passed, code, courseId }),
      viewSolution: (exerciseId) => dispatch({ type: 'viewSolution', exerciseId }),
      saveCode: (key, code) => dispatch({ type: 'saveCode', key, code }),
      clearCode: (key) => dispatch({ type: 'clearCode', key }),
      saveQuiz: (courseId, lessonId, score, total) => dispatch({ type: 'quiz', courseId, lessonId, score, total }),
      toggleFavorite: (courseId) => dispatch({ type: 'toggleFavorite', courseId }),
      saveNote: (courseId, lessonId, text) => dispatch({ type: 'note', courseId, lessonId, text }),
      addStudy: (seconds) => dispatch({ type: 'study', seconds }),
      updateUser: (patch) => dispatch({ type: 'user', patch }),
      updatePrefs: (patch) => dispatch({ type: 'prefs', patch }),
      reset: (keepUser = true) => dispatch({ type: 'reset', keepUser }),
      loadDemo: () => dispatch({ type: 'demo' }),
    }),
    [],
  )

  const value = useMemo(() => ({ state, stats, ...actions }), [state, stats, actions])
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress fora do ProgressProvider')
  return ctx
}

/* Conta tempo de estudo enquanto a página está visível */
export function useStudyTimer(active = true) {
  const { addStudy } = useProgress()
  const ref = useRef(addStudy)
  ref.current = addStudy
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') ref.current(30)
    }, 30000)
    return () => clearInterval(id)
  }, [active])
}

