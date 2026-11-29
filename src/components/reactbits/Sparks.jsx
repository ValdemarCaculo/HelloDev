/*
  Adaptado da ideia do componente "Click Spark" do React Bits (reactbits.dev):
  uma explosão curta de traços a partir do botão. Reescrito sem canvas nem
  dependências, disparado por um contador e desativado com movimento reduzido.
*/
import { useEffect, useState } from 'react'
import styles from './reactbits.module.css'

export default function Sparks({ trigger, count = 10 }) {
  const [burst, setBurst] = useState(0)
  useEffect(() => {
    if (!trigger) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduced') return
    setBurst(trigger)
    const t = setTimeout(() => setBurst(0), 700)
    return () => clearTimeout(t)
  }, [trigger])
  if (!burst) return null
  return (
    <span className={styles.sparks} aria-hidden key={burst}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ '--a': `${(360 / count) * i}deg` }} />
      ))}
    </span>
  )
}
