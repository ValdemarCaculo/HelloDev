/*
  Notificações com a receita "Toast open / close" do transitions.dev:
  sobem com fade + desfoque cruzado; entram no relógio lento e saem no rápido.
*/
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Award, CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const ToastContext = createContext(() => {})

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info, achievement: Award }
const TONE = { success: 'text-success', error: 'text-destructive', info: 'text-brand', achievement: 'text-warning' }

function ToastItem({ t, onDismiss }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)))
    return () => cancelAnimationFrame(id)
  }, [])
  const Icon = ICONS[t.tone] || Info
  return (
    <div className={cn('t-toast pointer-events-auto flex w-full items-start gap-3 rounded-lg border bg-popover p-3.5 pr-2 shadow-xl shadow-black/20', open && !t.leaving && 'is-open')}>
      <Icon className={cn('mt-0.5 size-[18px] flex-none', TONE[t.tone])} aria-hidden />
      <div className="min-w-0 flex-1">
        {t.tone === 'achievement' && <span className="eyebrow block">Conquista desbloqueada</span>}
        <strong className="block text-sm font-semibold">{t.title}</strong>
        {t.message && <p className="mt-0.5 text-[13px] text-muted-foreground">{t.message}</p>}
      </div>
      <button className="grid size-8 flex-none place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground" onClick={() => onDismiss(t.id)} aria-label="Fechar notificação">
        <X className="size-4" />
      </button>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x)))
    const close = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--toast-close')) || 250
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), close)
  }, [])

  const toast = useCallback(
    ({ title, message, tone = 'info', duration = 4200 }) => {
      const id = ++idRef.current
      setToasts((t) => [...t.slice(-3), { id, title, message, tone }])
      setTimeout(() => dismiss(id), duration)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 left-4 z-[100] ml-auto flex max-w-sm flex-col gap-2" role="region" aria-label="Notificações" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem key={t.id} t={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
