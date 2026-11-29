/*
  Adaptado do componente "Count Up" do React Bits (reactbits.dev):
  anima um número até ao valor final quando entra no ecrã. Versão sem
  dependências (requestAnimationFrame) que respeita movimento reduzido.
*/
import { useEffect, useRef, useState } from 'react'

export default function CountUp({ to, duration = 900, format = (n) => n.toLocaleString('pt-PT') }) {
  const [value, setValue] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)
  const from = useRef(0)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduced'
    if (reduced) {
      setValue(to)
      return
    }
    let raf
    const animate = () => {
      const start = performance.now()
      const origin = from.current
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration)
        const eased = 1 - Math.pow(1 - p, 3)
        setValue(Math.round(origin + (to - origin) * eased))
        if (p < 1) raf = requestAnimationFrame(tick)
        else from.current = to
      }
      raf = requestAnimationFrame(tick)
    }
    if (started.current) {
      animate()
      return () => cancelAnimationFrame(raf)
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        started.current = true
        animate()
        io.disconnect()
      }
    })
    if (ref.current) io.observe(ref.current)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to, duration])

  return (
    <span ref={ref} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {format(value)}
    </span>
  )
}
