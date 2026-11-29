/*
  Adaptado do componente "Spotlight Card" do React Bits (reactbits.dev):
  um foco de luz radial que segue o cursor. Usado com parcimónia — só no
  curso em destaque — e com a cor de acento a baixa opacidade.
*/
import { useRef } from 'react'
import styles from './reactbits.module.css'

export default function SpotlightCard({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null)
  const onMove = (e) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <Tag ref={ref} className={`${styles.spotlight} ${className}`} onMouseMove={onMove} {...rest}>
      {children}
    </Tag>
  )
}
