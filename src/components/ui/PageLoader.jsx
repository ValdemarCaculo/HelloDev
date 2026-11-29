import { Skeleton } from '.'

export default function PageLoader() {
  return (
    <div className="wrap grid gap-4 py-14" role="status" aria-label="A carregar">
      <Skeleton h={14} w={120} />
      <Skeleton h={44} w="min(560px, 90%)" />
      <Skeleton h={16} w="min(420px, 70%)" />
      <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
        <Skeleton h={160} />
        <Skeleton h={160} />
        <Skeleton h={160} />
      </div>
    </div>
  )
}
