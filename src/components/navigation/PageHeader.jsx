import { cn } from '@/lib/utils'

/*
  Cabeçalho comum às páginas de secção (Cursos, Trilhas, Desafios…).
  Mesma estrutura em todas: ícone e rótulo na cor da secção, título,
  descrição e, à direita, o conteúdo próprio da página (pesquisa, números).
*/
export default function PageHeader({ section, eyebrow, title, description, children, className }) {
  const { Icon, tone, label } = section
  return (
    <header className={cn('relative isolate overflow-hidden border-b', tone, className)}>
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <div
        className="pointer-events-none absolute -top-24 right-[-10%] -z-10 h-72 w-[38rem] rounded-full opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, color-mix(in oklab, var(--tone) 30%, transparent), transparent)' }}
        aria-hidden
      />
      <div className={cn('wrap grid gap-8 pt-10 pb-10 lg:pt-14 lg:pb-12', children && 'lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end')}>
        <div className="min-w-0">
          <p className="eyebrow flex items-center gap-2.5 text-(--tone)">
            <span className="icon-tile size-8">
              <Icon className="size-4" aria-hidden />
            </span>
            {eyebrow || label}
          </p>
          <h1 className="mt-4 text-[clamp(2rem,1.5rem+1.8vw,3rem)] leading-[1.05]">{title}</h1>
          {description && <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        {children && <div className="min-w-0">{children}</div>}
      </div>
    </header>
  )
}
