import { useEffect, useRef } from 'react'
import ClickSpark from '../reactbits/ClickSpark'

/* ClickSpark do React Bits disparado só quando um exercício passa (não em cada clique) */
export default function SuccessSpark({ trigger, color = '#7cc8ff' }) {
  const ref = useRef(null)
  useEffect(() => {
    if (trigger) ref.current?.spark()
  }, [trigger])
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      <ClickSpark ref={ref} sparkColor={color} sparkCount={10} sparkRadius={34} sparkSize={12} duration={520} />
    </span>
  )
}
