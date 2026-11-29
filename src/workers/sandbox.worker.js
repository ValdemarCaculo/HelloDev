/*
  Sandbox de execução do código do estudante.
  - Corre num Web Worker dedicado, criado por execução e terminado no fim (ou ao fim do tempo limite).
  - Um Worker não tem acesso ao DOM, ao localStorage nem ao estado da aplicação.
  - APIs de rede/armazenamento disponíveis em Workers são removidas antes de executar.
*/

const reply = self.postMessage.bind(self)

for (const key of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'indexedDB', 'caches', 'BroadcastChannel', 'Worker', 'SharedWorker', 'navigator', 'postMessage', 'close']) {
  try {
    Object.defineProperty(self, key, { value: undefined, configurable: false, writable: false })
  } catch {
    /* propriedade não configurável neste browser */
  }
}

/* ── Formatação de valores para mostrar ao estudante ── */
function format(value, depth = 0, seen = new WeakSet()) {
  if (value === null) return 'null'
  if (value === undefined) return 'undefined'
  const t = typeof value
  if (t === 'string') return depth === 0 ? value : `'${value}'`
  if (t === 'number') return Object.is(value, -0) ? '-0' : String(value)
  if (t === 'boolean' || t === 'bigint') return String(value)
  if (t === 'symbol') return value.toString()
  if (t === 'function') {
    const isClass = /^class\b/.test(Function.prototype.toString.call(value))
    return isClass ? `[class ${value.name || 'anónima'}]` : `[Function ${value.name || 'anónima'}]`
  }
  if (seen.has(value)) return '[Circular]'
  if (depth > 4) return Array.isArray(value) ? '[…]' : '{…}'
  seen.add(value)
  if (Array.isArray(value)) {
    const items = value.slice(0, 50).map((v) => format(v, depth + 1, seen))
    if (value.length > 50) items.push(`… +${value.length - 50}`)
    return `[${items.join(', ')}]`
  }
  if (value instanceof Error) return `${value.name}: ${value.message}`
  if (value instanceof Map) return `Map(${value.size}) {${[...value].map(([k, v]) => `${format(k, depth + 1, seen)} => ${format(v, depth + 1, seen)}`).join(', ')}}`
  if (value instanceof Set) return `Set(${value.size}) {${[...value].map((v) => format(v, depth + 1, seen)).join(', ')}}`
  const name = value.constructor && value.constructor !== Object ? value.constructor.name + ' ' : ''
  const entries = Object.keys(value).map((k) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`}: ${format(value[k], depth + 1, seen)}`)
  return entries.length ? `${name}{ ${entries.join(', ')} }` : `${name}{}`
}

function formatResult(value) {
  return typeof value === 'string' ? `'${value}'` : format(value, 1)
}

/* ── Igualdade estrutural ── */
function deepEqual(a, b) {
  if (Object.is(a, b)) return true
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const ka = Object.keys(a)
  const kb = Object.keys(b)
  if (ka.length !== kb.length) return false
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]))
}

/* ── Linha do erro no código do estudante ── */
const LINE_RE = /(?:<anonymous>|Function|eval)[^:\n]*:(\d+):(\d+)/
const lineOffset = (() => {
  try {
    new Function('console', '"use strict";\nthrow new Error("probe")')()
  } catch (e) {
    const m = LINE_RE.exec(e.stack || '')
    return m ? Number(m[1]) - 1 : null
  }
  return null
})()

function describeError(e) {
  const out = { name: e?.name || 'Error', message: e?.message || String(e) }
  if (lineOffset != null && e?.stack) {
    const m = LINE_RE.exec(e.stack)
    if (m) {
      const line = Number(m[1]) - lineOffset
      if (line > 0) out.line = line
    }
  }
  return out
}

self.onmessage = ({ data }) => {
  const { code, entry, tests = [] } = data
  const logs = []
  const push = (level) => (...args) => {
    if (logs.length < 200) logs.push({ level, text: args.map((a) => format(a)).join(' ') })
  }
  const sandboxConsole = { log: push('log'), info: push('log'), debug: push('log'), warn: push('warn'), error: push('error'), table: push('log') }

  const started = performance.now()
  let api
  try {
    const getter = entry ? `typeof ${entry} !== 'undefined' ? ${entry} : undefined` : 'undefined'
    const factory = new Function('console', `"use strict";\n${code}\n;return { entry: ${getter}, evaluate: (src) => eval(src) };`)
    api = factory(sandboxConsole)
  } catch (e) {
    reply({ ok: false, error: describeError(e), logs, results: [], duration: performance.now() - started })
    return
  }

  const results = tests.map((test) => {
    const expected = formatResult(test.expected)
    try {
      let received
      if (test.expr) {
        received = api.evaluate(test.expr)
      } else {
        if (typeof api.entry !== 'function') {
          return { label: test.label, pass: false, expected, received: '—', error: { name: 'ReferenceError', message: `Não encontrei a função \`${entry}\`. Confirma o nome.` } }
        }
        received = api.entry(...structuredClone(test.args || []))
      }
      return { label: test.label, pass: deepEqual(received, test.expected), expected, received: formatResult(received) }
    } catch (e) {
      return { label: test.label, pass: false, expected, received: '—', error: describeError(e) }
    }
  })

  reply({ ok: true, logs, results, duration: performance.now() - started })
}
