// Export — the document as the editor shows it: every line, every color,
// the hanging indent, in the current theme. One renderer feeds both the
// standalone HTML file (⌘⇧E) and printing / PDF (⌘P or the browser's own
// Print menu, via beforeprint).
import { EditorState } from '@codemirror/state'
import { ensureSyntaxTree, syntaxTree } from '@codemirror/language'
import { highlightTree } from '@lezer/highlight'
import { collect, Span } from './highlighter'
import { tokenHighlighter, tokenStyle, paletteCss, currentTheme } from './theme'
import { indentWidth } from './hanging-indent'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&${({ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' } as any)[c]};`)

/** Highlighted lines as HTML: one <div> per line, spans carry the same styles as the editor. */
export function renderLines(state: EditorState): string {
  const tree = ensureSyntaxTree(state, state.doc.length, 5000) ?? syntaxTree(state)
  const spans: Span[] = [], lineStyles: { pos: number; css: string }[] = []
  collect(state, tree, 0, state.doc.length, spans, lineStyles)
  const tokens: { from: number; to: number; cls: string }[] = []
  highlightTree(tree, tokenHighlighter, (from, to, cls) => tokens.push({ from, to, cls }))
  const lineCss = new Map(lineStyles.map((l) => [l.pos, l.css]))

  let si = 0, ti = 0, html = ''
  for (let n = 1; n <= state.doc.lines; n++) {
    const line = state.doc.line(n)
    const indent = indentWidth(line.text)
    const style = [indent && `padding-left:${indent}ch;text-indent:-${indent}ch`, lineCss.get(line.from)].filter(Boolean).join(';')
    let body = ''
    for (let p = line.from; p < line.to;) {
      while (si < spans.length && spans[si].to <= p) si++
      while (ti < tokens.length && tokens[ti].to <= p) ti++
      const s = spans[si]?.from <= p ? spans[si] : undefined
      const k = tokens[ti]?.from <= p ? tokens[ti] : undefined
      const end = Math.min(line.to, s?.to ?? Infinity, k?.to ?? Infinity,
        spans[si] && spans[si].from > p ? spans[si].from : Infinity,
        tokens[ti] && tokens[ti].from > p ? tokens[ti].from : Infinity)
      const text = esc(state.sliceDoc(p, end))
      body += s || k ? `<span${k ? ` class="${k.cls}"` : ''}${s ? ` style="${s.css}"` : ''}>${text}</span>` : text
      p = end
    }
    html += `<div${style ? ` style="${style}"` : ''}>${body || '<br>'}</div>`
  }
  return html
}

const docCss = `body{margin:0;background:var(--thot-bg);color:var(--thot-fg);-webkit-print-color-adjust:exact;print-color-adjust:exact}
main{padding:32px;font:500 12px/1.5 "JetBrains Mono NL","JetBrains Mono",ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}`

/** A standalone .html file of the document, in the current theme. */
export function exportHTML(state: EditorState, name: string) {
  const title = name.replace(/\.(md|markdown|txt)$/i, '')
  const html = `<!doctype html><html lang="en" data-theme="${currentTheme()}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>${paletteCss}\n${tokenStyle.module!.getRules()}\n${docCss}</style></head>
<body><main>${renderLines(state)}</main></body></html>`
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  a.download = `${title}.html`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 0)
}

/** Fill #print-root before any print (⌘P, File › Print, Save as PDF); empty it after. */
export function installPrint(getState: () => EditorState) {
  const root = document.getElementById('print-root')!
  window.addEventListener('beforeprint', () => { root.innerHTML = renderLines(getState()) })
  window.addEventListener('afterprint', () => { root.innerHTML = '' })
}
