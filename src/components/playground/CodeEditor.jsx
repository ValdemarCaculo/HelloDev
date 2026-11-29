import { useEffect, useRef } from 'react'
import { EditorState, Compartment } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, placeholder as cmPlaceholder } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { javascript } from '@codemirror/lang-javascript'
import { html } from '@codemirror/lang-html'
import { highlighter } from './highlight'

const theme = EditorView.theme(
  {
    '&': { backgroundColor: 'transparent', color: 'var(--text)', height: '100%' },
    '.cm-content': { padding: '14px 0', caretColor: 'var(--accent)' },
    '.cm-line': { padding: '0 16px 0 8px' },
    '.cm-gutters': { backgroundColor: 'transparent', border: 'none', color: 'var(--text-3)', paddingLeft: '8px' },
    '.cm-lineNumbers .cm-gutterElement': { minWidth: '28px', padding: '0 8px 0 0' },
    '.cm-activeLine': { backgroundColor: 'rgba(255,255,255,0.025)' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--text-2)' },
    '.cm-cursor': { borderLeftColor: 'var(--accent)', borderLeftWidth: '2px' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(200,242,90,0.18) !important' },
    '.cm-matchingBracket': { backgroundColor: 'rgba(200,242,90,0.14)', outline: '1px solid rgba(200,242,90,0.4)' },
    '.cm-placeholder': { color: 'var(--text-3)' },
    '.cm-scroller': { overflow: 'auto' },
  },
  { dark: true },
)

const langFor = (l) => (l === 'html' ? html() : javascript())

export default function CodeEditor({ value, onChange, language = 'javascript', readOnly = false, onRun, ariaLabel = 'Editor de código', placeholder, viewRef }) {
  const host = useRef(null)
  const view = useRef(null)
  const onChangeRef = useRef(onChange)
  const onRunRef = useRef(onRun)
  const readOnlyComp = useRef(new Compartment())
  onChangeRef.current = onChange
  onRunRef.current = onRun

  useEffect(() => {
    const runKey = {
      key: 'Mod-Enter',
      preventDefault: true,
      run: () => {
        onRunRef.current?.()
        return true
      },
    }
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        syntaxHighlighting(highlighter),
        langFor(language),
        keymap.of([runKey, ...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorState.tabSize.of(2),
        readOnlyComp.current.of([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
        placeholder ? cmPlaceholder(placeholder) : [],
        theme,
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel, spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChangeRef.current?.(u.state.doc.toString())
        }),
      ],
    })
    view.current = new EditorView({ state, parent: host.current })
    if (viewRef) viewRef.current = view.current
    return () => {
      view.current?.destroy()
      if (viewRef) viewRef.current = null
    }
    // a linguagem é fixa durante a vida do editor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language])

  /* Sincronizar quando o valor muda por fora (reiniciar, mostrar solução) */
  useEffect(() => {
    const v = view.current
    if (v && value !== v.state.doc.toString()) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
    }
  }, [value])

  useEffect(() => {
    view.current?.dispatch({ effects: readOnlyComp.current.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]) })
  }, [readOnly])

  return <div ref={host} style={{ height: '100%', minHeight: 0 }} />
}
