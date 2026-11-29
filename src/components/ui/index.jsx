/*
  Primitivas da app, montadas sobre shadcn/ui (Radix + Tailwind).
  Movimento: transitions.dev (tabs deslizantes, erro com abanão, modal, tooltip).
  Interruptor: SquishSwitch do React Bits.
*/
import { useEffect, useId, useRef, useState } from 'react'
import { useSlidingPill } from '@/hooks/useSlidingPill'
import { Link } from 'react-router-dom'
import { ChevronRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button as UIButton } from './button'
import { Badge } from './badge'
import { Progress } from './progress'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './dialog'
import { Tooltip as UITooltip, TooltipContent, TooltipTrigger } from './tooltip'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'
import { Input } from './input'
import { Label } from './label'
import { Kbd as UIKbd } from './kbd'
import { Skeleton as UISkeleton } from './skeleton'
import SquishSwitch from '../reactbits/SquishSwitch'

export const cx = cn

/* ───────── Button ───────── */
const VARIANT = { primary: 'default', secondary: 'outline', outline: 'outline', ghost: 'ghost', danger: 'destructive', brand: 'brand' }

export function Button({ variant = 'secondary', size, block, to, href, loading, icon: Icon, iconRight: IconRight, children, className, ...rest }) {
  const props = {
    variant: VARIANT[variant] || 'outline',
    size: size || 'default',
    className: cn(block && 'w-full', className),
  }
  const content = (
    <>
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : Icon && <Icon aria-hidden />}
      {children}
      {IconRight && <IconRight aria-hidden />}
    </>
  )
  if (to)
    return (
      <UIButton asChild {...props}>
        <Link to={to} viewTransition {...rest}>
          {content}
        </Link>
      </UIButton>
    )
  if (href)
    return (
      <UIButton asChild {...props}>
        <a href={href} target="_blank" rel="noreferrer noopener" {...rest}>
          {content}
        </a>
      </UIButton>
    )
  return (
    <UIButton type="button" {...props} disabled={loading || rest.disabled} {...rest}>
      {content}
    </UIButton>
  )
}

export function IconButton({ label, children, className, tooltip = true, side, ...rest }) {
  const btn = (
    <UIButton type="button" variant="ghost" size="icon" className={cn('text-muted-foreground hover:text-foreground', className)} aria-label={label} {...rest}>
      {children}
    </UIButton>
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
const TONES = {
  accent: 'border-brand-line bg-brand-soft text-brand',
  success: 'border-transparent bg-success-soft text-success',
  warn: 'border-transparent bg-warning-soft text-warning',
  danger: 'border-transparent bg-danger-soft text-destructive',
  plain: 'border-border bg-transparent text-muted-foreground',
}

export function Tag({ tone, dot, children, className, ...rest }) {
  return (
    <Badge variant="outline" className={cn('rounded-sm font-mono text-[11px] font-medium tracking-wide', TONES[tone] || 'border-border bg-muted text-muted-foreground', className)} {...rest}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </Badge>
  )
}

/* ───────── Progress ───────── */
export function ProgressBar({ value = 0, label, className, height }) {
  const v = Math.max(0, Math.min(100, value))
  return <Progress value={v} aria-label={label} className={cn('h-1.5 bg-surface-3 [&>*]:bg-primary [&>*]:duration-500 [&>*]:ease-smooth', className)} style={height ? { height } : undefined} />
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
    <div className="relative flex-none" style={{ width: size, height: size }} role="img" aria-label={label || `${Math.round(value)}% concluído`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle className="stroke-surface-3" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle
          className="stroke-primary transition-[stroke-dashoffset] duration-700 ease-smooth"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * Math.min(100, shown)) / 100}
        />
      </svg>
      {children && <div className="absolute inset-0 grid place-items-center">{children}</div>}
    </div>
  )
}

/* ───────── Modal (Dialog do shadcn + "Modal open / close" do transitions.dev) ───────── */
export function Modal({ open, onClose, title, description, children, footer }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="gap-5 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-medium">{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
        </DialogHeader>
        <div className="text-sm text-muted-foreground [&_p+p]:mt-2">{children}</div>
        {footer && <DialogFooter className="gap-2">{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}

/* ───────── Tooltip ───────── */
export function Tooltip({ text, children, side = 'top' }) {
  return (
    <UITooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side}>{text}</TooltipContent>
    </UITooltip>
  )
}

/* ───────── Dropdown (Select do shadcn) ───────── */
export function Dropdown({ label, value, options, onChange, icon: Icon }) {
  return (
    <Select value={String(value)} onValueChange={(v) => onChange(options.find((o) => String(o.value) === v)?.value ?? v)}>
      <SelectTrigger size="sm" aria-label={label} className="h-9 gap-2 bg-card text-[13px]">
        {Icon && <Icon className="size-3.5 text-muted-foreground" aria-hidden />}
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="start">
        {options.map((o) => (
          <SelectItem key={o.value} value={String(o.value)}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/* ───────── Segmented ("Tabs sliding" do transitions.dev) ───────── */
export function Segmented({ value, onChange, options, label, className }) {
  const { bar, pill } = useSlidingPill('[aria-selected="true"]', [value, options.length])
  return (
    <div ref={bar} className={cn('t-tabs max-w-full overflow-x-auto rounded-md! [scrollbar-width:none]', className)} role="tablist" aria-label={label}>
      <span ref={pill} className="t-tabs-pill rounded-[5px]! shadow-sm" aria-hidden />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          className="t-tab inline-flex shrink-0 items-center gap-1.5 rounded-[5px]! text-[13px] font-medium whitespace-nowrap"
          onClick={() => onChange(o.value)}
        >
          {o.icon && <o.icon className="size-3.5" aria-hidden />}
          {o.label}
          {o.count != null && <span className="font-mono text-[11px] opacity-60">{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

/* ───────── Empty state ───────── */
export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-14 text-center">
      {Icon && (
        <div className="grid size-11 place-items-center rounded-md border bg-card text-muted-foreground">
          <Icon className="size-5" aria-hidden />
        </div>
      )}
      <h3 className="text-lg">{title}</h3>
      {text && <p className="max-w-sm text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export function Skeleton({ h = 16, w = '100%', style, className }) {
  return <UISkeleton className={cn('bg-surface-2', className)} style={{ height: h, width: w, ...style }} aria-hidden />
}

/* ───────── Breadcrumbs ───────── */
export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Caminho">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
        {items.map((it, i) => (
          <li key={i} className="inline-flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 text-faint" aria-hidden />}
            {it.to ? (
              <Link to={it.to} viewTransition className="transition-colors hover:text-foreground">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ───────── Switch (SquishSwitch do React Bits) ───────── */
export function Switch({ checked, onChange, label, id }) {
  return (
    <SquishSwitch
      id={id}
      checked={checked}
      onChange={onChange}
      ariaLabel={label}
      width={46}
      height={26}
      radius={13}
      stretch={14}
      trackColor="var(--input)"
      trackOnColor="var(--primary)"
      thumbColor="#ffffff"
      thumbOnColor="var(--primary-foreground)"
    />
  )
}

/* ───────── Field (Input do shadcn + "Error state shake" do transitions.dev) ───────── */
export function Field({ label, hint, error, id, ...input }) {
  const autoId = useId()
  const fid = id || autoId
  const box = useRef(null)
  const prev = useRef(error)
  useEffect(() => {
    if (error && error !== prev.current && box.current) {
      const el = box.current
      el.classList.remove('is-shaking')
      void el.offsetWidth
      el.classList.add('is-shaking')
      const t = setTimeout(() => el.classList.remove('is-shaking'), 300)
      prev.current = error
      return () => clearTimeout(t)
    }
    prev.current = error
  }, [error])
  return (
    <div className={cn('t-input-wrap grid gap-1.5', error && 'is-error')}>
      <Label htmlFor={fid} className="text-[13px] font-medium">
        {label}
      </Label>
      <div ref={box} className={cn('t-input', error && 'is-error')}>
        <Input id={fid} className="h-10 bg-card" aria-invalid={Boolean(error)} aria-describedby={`${fid}-msg`} {...input} />
      </div>
      <span id={`${fid}-msg`} className={cn('text-xs', error ? 't-error-msg text-destructive' : 'text-muted-foreground')} role={error ? 'alert' : undefined}>
        {error || hint}
      </span>
    </div>
  )
}

/* ───────── Avatar ───────── */
export const AVATAR_COLORS = ['#7cc8ff', '#a6dbff', '#4fa8e8', '#cfe8ff', '#8fb8e8', '#ffffff']

export function Avatar({ name = '', color = 0, size = 32 }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || '?'
  return (
    <span
      className="inline-grid flex-none place-items-center rounded-full font-display font-semibold text-[#04111f] ring-1 ring-border"
      style={{ width: size, height: size, background: AVATAR_COLORS[color % AVATAR_COLORS.length], fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials}
    </span>
  )
}

export function Kbd({ children, className }) {
  return <UIKbd className={cn('font-mono', className)}>{children}</UIKbd>
}
