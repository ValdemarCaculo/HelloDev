import { useEffect, useState } from 'react'

/* Liga a classe .is-shown das receitas do transitions.dev um frame depois de montar,
   para a transição correr a partir do estado inicial. */
export function useShown(deps = []) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    setShown(false)
    let b
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setShown(true))
    })
    return () => {
      cancelAnimationFrame(a)
      cancelAnimationFrame(b)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return shown
}
