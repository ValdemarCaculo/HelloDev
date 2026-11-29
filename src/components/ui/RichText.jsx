/* Markdown mínimo e seguro: `código`, **negrito** e listas "- item". Sem HTML injetado. */
function inline(text, keyBase = '') {
  const parts = []
  const re = /(`[^`]+`|\*\*[^*]+\*\*)/g
  let last = 0
  let m
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('`')) parts.push(<code key={keyBase + i++} className="inline-code">{tok.slice(1, -1)}</code>)
    else parts.push(<strong key={keyBase + i++}>{tok.slice(2, -2)}</strong>)
    last = m.index + tok.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export function Inline({ text }) {
  return <>{inline(text)}</>
}

export default function RichText({ text, className, as: Tag = 'p' }) {
  const lines = text.split('\n')
  if (lines.every((l) => l.startsWith('- '))) {
    return (
      <ul className={className} style={{ paddingLeft: '1.1em', display: 'grid', gap: 4, listStyle: 'disc' }}>
        {lines.map((l, i) => (
          <li key={i}>{inline(l.slice(2), `l${i}-`)}</li>
        ))}
      </ul>
    )
  }
  return <Tag className={className}>{inline(text)}</Tag>
}
