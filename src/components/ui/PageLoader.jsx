import { Skeleton } from '.'

export default function PageLoader() {
  return (
    <div className="wrap" style={{ paddingBlock: 56, display: 'grid', gap: 16 }} role="status" aria-label="A carregar">
      <Skeleton h={14} w={120} />
      <Skeleton h={44} w="min(560px, 90%)" />
      <Skeleton h={16} w="min(420px, 70%)" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginTop: 24 }}>
        <Skeleton h={160} />
        <Skeleton h={160} />
        <Skeleton h={160} />
      </div>
    </div>
  )
}
