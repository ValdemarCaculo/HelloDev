import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { Award, CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import styles from './Toast.module.css'

const ToastContext = createContext(() => {})

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info, achievement: Award }

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x)))
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 180)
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
      <div className={styles.region} role="region" aria-label="Notificações" aria-live="polite">
        {toasts.map((t) => {
          const Icon = ICONS[t.tone] || Info
          return (
            <div key={t.id} className={styles.toast} data-tone={t.tone} data-leaving={t.leaving || undefined}>
              <Icon size={18} className={styles.icon} aria-hidden />
              <div className={styles.body}>
                {t.tone === 'achievement' && <span className="label">Conquista desbloqueada</span>}
                <strong className={styles.title}>{t.title}</strong>
                {t.message && <p className={styles.message}>{t.message}</p>}
              </div>
              <button className={styles.close} onClick={() => dismiss(t.id)} aria-label="Fechar notificação">
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
