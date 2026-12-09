import { useEffect, useState } from 'react'

// Fica true um frame depois de montar, para a transição de entrada
// partir do estado inicial.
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
