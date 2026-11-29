import { useLayoutEffect, useRef } from 'react'

/*
  Orquestração da receita "Tabs sliding" do transitions.dev:
  escreve offsetLeft/offsetWidth do separador ativo na pílula. No primeiro
  frame e ao redimensionar, posiciona sem transição.
*/
export function useSlidingPill(selector = '[aria-selected="true"]', deps = []) {
  const bar = useRef(null)
  const pill = useRef(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    const move = (animate) => {
      const p = pill.current
      const tab = bar.current?.querySelector(selector)
      if (!p) return
      if (!tab) {
        p.style.opacity = '0'
        return
      }
      const place = () => {
        p.style.transform = `translateX(${tab.offsetLeft}px)`
        p.style.width = `${tab.offsetWidth}px`
      }
      if (!animate || p.style.opacity === '0') {
        const prev = p.style.transition
        p.style.transition = 'none'
        place()
        void p.offsetWidth
        p.style.transition = prev
      } else place()
      p.style.opacity = '1'
    }
    move(!first.current)
    first.current = false
    const onResize = () => move(false)
    window.addEventListener('resize', onResize)
    document.fonts?.ready.then(() => move(false))
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { bar, pill }
}
