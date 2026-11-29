import { createPortal } from 'react-dom'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronDown, ChevronRight, X } from 'lucide-react'
import s from './ui.module.css'

const cx = (...a) => a.filter(Boolean).join(' ')

/* ───────── Button ───────── */
export function Button({ variant = 'secondary', size, block, to, href, loading, icon: Icon, iconRight: IconRight, children, className, ...rest }) {
  const cls = cx(s.btn, s[variant], size && s[size], block && s.block, className)
  const content = (
    <>
      {loading ? <span className={s.spinner} aria-hidden /> : Icon && <Icon size={size === 'sm' ? 14 : 16} aria-hidden />}
      {children}
      {IconRight && <IconRight size={size === 'sm' ? 14 : 16} aria-hidden />}
    </>
  )
  if (to)
    return (
      <Link to={to} className={cls} viewTransition {...rest}>
        {content}
      </Link>
    )
  if (href)
    return (
      <a href={href} className={cls} target="_blank" rel="noreferrer noopener" {...rest}>
        {content}
      </a>
    )
  return (
    <button type="button" className={cls} disabled={loading || rest.disabled} {...rest}>
      {content}
    </button>
  )
}

export function IconButton({ label, children, className, tooltip = true, side, ...rest }) {
  const btn = (
    <button type="button" className={cx(s.iconBtn, className)} aria-label={label} {...rest}>
      {children}
    </button>
  )
  return tooltip ? (
    <Tooltip text={label} side={side}>
      {btn}
    </Tooltip>
  ) : (
    btn
  )
}

/* ───────── Tag ───────── */
export function Tag({ tone, dot, children, className, ...rest }) {
  return (
    <span className={cx(s.tag, className)} data-tone={tone} {...rest}>
      {dot && <span className={s.dot} aria-hidden />}
      {children}
    </span>
  )
}

/* ───────── Progress ───────── */
export function ProgressBar({ value = 0, label, className, height }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className={cx(s.bar, className)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} aria-label={label} style={height ? { height } : undefined}>
      <div className={s.barFill} style={{ width: `${v}%` }} />
    </div>
  )
}

export function ProgressRing({ value = 0, size = 44, stroke = 4, children, label }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(id)
  }, [value])
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }} role="img" aria-label={label || `${Math.round(value)}% concluído`}>
      <svg width={size} height={size} className={s.ring}>
        <circle className={s.ringTrack} cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle className={s.ringFill} cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c - (c * Math.min(100, shown)) / 100} />
      </svg>
      {children && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>}
    </div>
  )
}

/* ───────── Modal ───────── */
export function Modal({ open, onClose, title, children, footer, labelledBy }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => ref.current?.querySelector('[data-autofocus], button, input')?.focus())
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus?.()
    }
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className={s.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={s.modal} role="dialog" aria-modal="true" aria-labelledby={labelledBy || titleId}>
        <div className={s.modalHead}>
          <h2 id={titleId} className={s.modalTitle}>
            {title}
          </h2>
          <IconButton label="Fechar" onClick={onClose} tooltip={false}>
            <X size={18} />
          </IconButton>
        </div>
        <div className={s.modalBody}>{children}</div>
        {footer && <div className={s.modalFoot}>{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/* ───────── Tooltip ───────── */
/* Tooltip visual: o controlo envolvido já tem nome acessível (aria-label) */
export function Tooltip({ text, children, side = 'top' }) {
  return (
    <span className={s.tipWrap}>
      {children}
      <span className={s.tip} data-side={side} aria-hidden>
        {text}
      </span>
    </span>
  )
}

/* ───────── Dropdown (select acessível) ───────── */
export function Dropdown({ label, value, options, onChange, icon: Icon }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const ref = useRef(null)
  const listId = useId()
  const current = options.find((o) => o.value === value)

  useEffect(() => {
    if (!open) return
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const onKey = (e) => {
    if (!open && ['ArrowDown', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      setOpen(true)
      setActive(Math.max(0, options.findIndex((o) => o.value === value)))
      return
    }
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % options.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + options.length) % options.length)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onChange(options[active].value)
      setOpen(false)
    } else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div className={s.dd} ref={ref}>
      <button type="button" className={s.ddTrigger} aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((o) => !o)} onKeyDown={onKey}>
        {Icon && <Icon size={14} aria-hidden />}
        <span className="sr-only">{label}: </span>
        {current?.label}
        <ChevronDown size={14} aria-hidden />
      </button>
      {open && (
        <div className={s.ddMenu} role="listbox" id={listId} aria-label={label}>
          {options.map((o, i) => (
            <button
              type="button"
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              data-active={i === active}
              className={s.ddItem}
              onMouseEnter={() => setActive(i)}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
            >
              {o.label}
              {o.value === value && <Check size={14} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ───────── Segmented tabs ───────── */
export function Segmented({ value, onChange, options, label }) {
  return (
    <div className={s.seg} role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} className={s.segBtn} onClick={() => onChange(o.value)}>
          {o.icon && <o.icon size={14} aria-hidden />}
          {o.label}
          {o.count != null && <span className={s.segCount}>{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

/* ───────── Empty state ───────── */
export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className={s.empty}>
      {Icon && (
        <div className={s.emptyIcon}>
          <Icon size={20} aria-hidden />
        </div>
      )}
      <h3 className={s.emptyTitle}>{title}</h3>
      {text && <p className={s.emptyText}>{text}</p>}
      {action}
    </div>
  )
}

export function Skeleton({ h = 16, w = '100%', style }) {
  return <div className={s.skel} style={{ height: h, width: w, ...style }} aria-hidden />
}

/* ───────── Breadcrumbs ───────── */
export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Caminho">
      <ol className={s.crumbs} style={{ listStyle: 'none' }}>
        {items.map((it, i) => (
          <li key={i} style={{ display: 'contents' }}>
            {i > 0 && <ChevronRight size={14} aria-hidden />}
            {it.to ? (
              <Link to={it.to} viewTransition>
                {it.label}
              </Link>
            ) : (
              <span aria-current="page">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ───────── Switch ───────── */
export function Switch({ checked, onChange, label, id }) {
  return <button type="button" role="switch" id={id} aria-checked={checked} aria-label={label} className={s.switch} onClick={() => onChange(!checked)} />
}

/* ───────── Field ───────── */
export function Field({ label, hint, error, id, ...input }) {
  const autoId = useId()
  const fid = id || autoId
  return (
    <div className={s.field}>
      <label htmlFor={fid} className={s.fieldLabel}>
        {label}
      </label>
      <input id={fid} className={s.input} aria-invalid={Boolean(error)} aria-describedby={`${fid}-msg`} {...input} />
      <span id={`${fid}-msg`} className={error ? s.fieldError : s.fieldHint} role={error ? 'alert' : undefined}>
        {error || hint}
      </span>
    </div>
  )
}

/* ───────── Avatar ───────── */
export const AVATAR_COLORS = ['#c8f25a', '#9fd3c7', '#e6d7a3', '#f0a868', '#b6c2ad', '#edefe8']

export function Avatar({ name = '', color = 0, size = 32 }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || '?'
  return (
    <span className={s.avatar} style={{ width: size, height: size, background: AVATAR_COLORS[color % AVATAR_COLORS.length], fontSize: size * 0.38 }} aria-hidden>
      {initials}
    </span>
  )
}

export function Kbd({ children }) {
  return <kbd className={s.kbd}>{children}</kbd>
}

export { cx }
