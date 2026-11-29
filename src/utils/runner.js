/*
  Ponte entre a interface e o sandbox.
  Cada execução cria um Worker novo e termina-o — estado nunca é partilhado entre execuções.
*/
const TIMEOUT_MS = 2500

export function runCode({ code, entry = null, tests = [] }) {
  return new Promise((resolve) => {
    let worker
    try {
      worker = new Worker(new URL('../workers/sandbox.worker.js', import.meta.url), { type: 'module' })
    } catch (e) {
      resolve({ ok: false, error: { name: 'Error', message: 'Este browser não permite executar código num Web Worker.' }, logs: [], results: [] })
      return
    }
    const timer = setTimeout(() => {
      worker.terminate()
      resolve({
        ok: false,
        timeout: true,
        error: { name: 'Tempo esgotado', message: `A execução passou de ${TIMEOUT_MS / 1000}s e foi interrompida. Procura um ciclo que nunca termina.` },
        logs: [],
        results: tests.map((t) => ({ label: t.label, pass: false, expected: '—', received: '—' })),
      })
    }, TIMEOUT_MS)
    worker.onmessage = ({ data }) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(data)
    }
    worker.onerror = (e) => {
      clearTimeout(timer)
      worker.terminate()
      e.preventDefault?.()
      resolve({ ok: false, error: { name: 'Error', message: e.message || 'Erro inesperado na execução.' }, logs: [], results: [] })
    }
    worker.postMessage({ code, entry, tests })
  })
}

/* Avaliação estrutural de HTML/CSS: DOMParser não executa scripts */
export function evaluateHtml(source, tests) {
  const doc = new DOMParser().parseFromString(source, 'text/html')
  const css = [...doc.querySelectorAll('style')].map((s) => s.textContent).join('\n')
  const results = tests.map((test) => {
    try {
      if (test.css) {
        const pass = test.css.test(css)
        return { label: test.label, pass, expected: 'regra presente no <style>', received: pass ? 'encontrada' : 'não encontrada' }
      }
      const nodes = [...doc.querySelectorAll(test.selector)]
      if (test.text) {
        const pass = nodes.some((n) => n.textContent.trim().length > 0)
        return { label: test.label, pass, expected: 'texto não vazio', received: nodes.length ? (pass ? 'com texto' : 'vazio') : 'elemento não existe' }
      }
      const min = test.min ?? 1
      return { label: test.label, pass: nodes.length >= min, expected: `≥ ${min} × ${test.selector}`, received: `${nodes.length} encontrado${nodes.length === 1 ? '' : 's'}` }
    } catch {
      return { label: test.label, pass: false, expected: test.selector, received: 'seletor inválido' }
    }
  })
  return { ok: true, results, logs: [] }
}
