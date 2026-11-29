import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { RotateCcw, TriangleAlert } from 'lucide-react'

/* Estado de erro global: qualquer exceção numa rota cai aqui, sem ecrã branco */
export default function RouteError() {
  const error = useRouteError()
  const is404 = isRouteErrorResponse(error) && error.status === 404
  return (
    <main className="wrap" style={{ paddingBlock: 96, display: 'grid', gap: 16, maxWidth: 640 }}>
      <TriangleAlert size={28} color="var(--danger)" aria-hidden />
      <h1 style={{ fontSize: 'var(--fs-h2)' }}>{is404 ? 'Página não encontrada' : 'Algo correu mal ao abrir esta página'}</h1>
      <p className="muted">O teu progresso está guardado neste dispositivo e não foi afetado. Tenta recarregar a página ou volta ao início.</p>
      {!is404 && error?.message && (
        <pre style={{ padding: 12, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 6, fontSize: 12, color: 'var(--text-2)', whiteSpace: 'pre-wrap' }}>{error.message}</pre>
      )}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button type="button" onClick={() => window.location.reload()} style={{ display: 'inline-flex', gap: 8, alignItems: 'center', height: 40, padding: '0 16px', borderRadius: 6, background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 540 }}>
          <RotateCcw size={16} aria-hidden /> Recarregar
        </button>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', height: 40, padding: '0 16px', color: 'var(--text-2)' }}>
          Voltar ao início
        </Link>
      </div>
    </main>
  )
}
