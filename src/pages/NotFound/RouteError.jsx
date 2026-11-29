import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { RotateCcw, TriangleAlert } from 'lucide-react'

/* Estado de erro global: qualquer exceção numa rota cai aqui, sem ecrã branco */
export default function RouteError() {
  const error = useRouteError()
  const is404 = isRouteErrorResponse(error) && error.status === 404
  return (
    <main className="wrap grid max-w-2xl gap-4 py-24">
      <TriangleAlert className="size-7 text-destructive" aria-hidden />
      <h1 className="text-3xl">{is404 ? 'Página não encontrada' : 'Algo correu mal ao abrir esta página'}</h1>
      <p className="text-muted-foreground">O teu progresso está guardado neste dispositivo e não foi afetado. Tenta recarregar a página ou volta ao início.</p>
      {!is404 && error?.message && <pre className="rounded-md border bg-card p-3 font-mono text-xs whitespace-pre-wrap text-muted-foreground">{error.message}</pre>}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => window.location.reload()} className="press inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">
          <RotateCcw className="size-4" aria-hidden /> Recarregar
        </button>
        <Link to="/" className="inline-flex h-10 items-center px-4 text-sm text-muted-foreground hover:text-foreground">
          Voltar ao início
        </Link>
      </div>
    </main>
  )
}
