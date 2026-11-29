import { useEffect } from 'react'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Hello Dev` : 'Hello Dev — aprende a programar a escrever código'
  }, [title])
}
