import { tagHighlighter, tags as t, highlightCode } from '@lezer/highlight'
import { javascriptLanguage } from '@codemirror/lang-javascript'
import { htmlLanguage } from '@codemirror/lang-html'
import { cssLanguage } from '@codemirror/lang-css'
import { javaLanguage } from '@codemirror/lang-java'

/* Um único mapa de tokens → classes, usado pelo editor e pelos blocos estáticos */
export const highlighter = tagHighlighter([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword, t.modifier], class: 'tok-kw' },
  { tag: [t.string, t.special(t.string), t.regexp, t.attributeValue], class: 'tok-str' },
  { tag: [t.number, t.bool, t.null, t.atom], class: 'tok-num' },
  { tag: [t.comment, t.lineComment, t.blockComment], class: 'tok-com' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.className, t.typeName], class: 'tok-fn' },
  { tag: [t.propertyName, t.attributeName], class: 'tok-prop' },
  { tag: [t.tagName, t.angleBracket], class: 'tok-tag' },
  { tag: [t.punctuation, t.bracket, t.operator, t.separator], class: 'tok-punct' },
  { tag: [t.variableName, t.definition(t.variableName)], class: 'tok-var' },
])

const parsers = {
  javascript: javascriptLanguage.parser,
  js: javascriptLanguage.parser,
  html: htmlLanguage.parser,
  css: cssLanguage.parser,
  java: javaLanguage.parser,
}

/* Devolve linhas com segmentos { text, cls } para renderizar em React */
export function highlightToLines(code, lang) {
  const parser = parsers[lang]
  const lines = [[]]
  if (!parser) {
    code.split('\n').forEach((l, i) => {
      if (i) lines.push([])
      lines[lines.length - 1].push({ text: l, cls: '' })
    })
    return lines
  }
  highlightCode(
    code,
    parser.parse(code),
    highlighter,
    (text, cls) => lines[lines.length - 1].push({ text, cls }),
    () => lines.push([]),
  )
  return lines
}
