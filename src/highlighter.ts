// Thot highlighter — one walk of the syntax tree, one flat decoration set.
// Replaces the styleTags overrides, the sidecar marker plugin and the
// cascade-ordered HighlightStyle for markdown. Embedded languages (fenced
// code, HTML, front matter YAML) are still colored by theme.ts's token style.
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate } from '@codemirror/view'
import { EditorState, Range } from '@codemirror/state'
import { syntaxTree, languageDataProp } from '@codemirror/language'
import type { Tree } from '@lezer/common'
import { Scope, scopeFor, fold, css, lineScopes } from './scopes'
import { md, language } from './language'

// Content owned by another language is skipped and left to theme.ts's token
// colors over the line-level fallback. Two checks, because embedded parses
// surface two ways: as a markdown node whose text is handed off (CodeText,
// HTMLBlock), or as a mounted tree whose top node belongs to another
// language (the YAML inside front matter).
const handedOff = new Set(['CodeText', 'HTMLBlock'])
const ours = new Set([md.language.data, language.language.data])

export interface Span { from: number; to: number; css: string; cls: string }

const resolved = new Map<string, { css: string; cls: string } | null>()
function resolve(stack: Scope[]) {
  const key = stack.map((s) => s.name).join(' ')
  if (!resolved.has(key)) {
    const style = fold(stack)
    resolved.set(key, style && { css: css(style), cls: stack.map((s) => s.className ?? '').join(' ').trim() })
  }
  return resolved.get(key)!
}

/**
 * Walk [from, to) and report flat, sorted, non-overlapping styled spans plus
 * the start of every line that needs a line-level color. Pure: shared by the
 * view plugin (visible ranges) and export (whole document).
 */
export function collect(state: EditorState, tree: Tree, from: number, to: number,
                        spans: Span[], lines: { pos: number; css: string }[]) {
  const ancestors: string[] = []
  const stack: Scope[] = []
  const pushed: boolean[] = []
  let pos = from
  const flush = (end: number) => {
    end = Math.min(end, to)
    if (end <= pos) return
    const r = stack.length ? resolve(stack) : null
    if (r) spans.push({ from: pos, to: end, ...r })
    pos = end
  }
  tree.iterate({
    from, to,
    enter(n) {
      const lang = n.type.prop(languageDataProp)
      if (handedOff.has(n.name) || (lang && !ours.has(lang))) { flush(n.from); pos = Math.max(pos, Math.min(n.to, to)); return false }
      const scope = scopeFor(n.name, ancestors, () => state.sliceDoc(n.from, n.to))
      ancestors.push(n.name)
      pushed.push(!!scope)
      if (!scope) return
      flush(n.from)
      stack.push(scope)
      if (lineScopes.has(n.name)) {
        const lineCss = css(scope.style)
        for (let p = Math.max(n.from, from); p <= Math.min(n.to, to);) {
          const line = state.doc.lineAt(p)
          lines.push({ pos: line.from, css: lineCss })
          p = line.to + 1
        }
      }
    },
    leave(n) {
      ancestors.pop()
      if (pushed.pop()) { flush(n.to); stack.pop() }
    },
  })
  flush(to)
}

const markCache = new Map<string, Decoration>()
const lineCache = new Map<string, Decoration>()
const mark = (s: Span) => {
  const key = s.css + '|' + s.cls
  let d = markCache.get(key)
  if (!d) markCache.set(key, d = Decoration.mark({ attributes: { style: s.css, ...(s.cls && { class: s.cls }) } }))
  return d
}
const line = (style: string) => {
  let d = lineCache.get(style)
  if (!d) lineCache.set(style, d = Decoration.line({ attributes: { style } }))
  return d
}

function build(view: EditorView): DecorationSet {
  const tree = syntaxTree(view.state)
  const out: Range<Decoration>[] = []
  for (const { from, to } of view.visibleRanges) {
    const spans: Span[] = [], lines: { pos: number; css: string }[] = []
    collect(view.state, tree, from, to, spans, lines)
    for (const s of spans) out.push(mark(s).range(s.from, s.to))
    for (const l of lines) out.push(line(l.css).range(l.pos))
  }
  return Decoration.set(out, true)
}

export const highlighter = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet
    constructor(view: EditorView) { this.decorations = build(view) }
    update(u: ViewUpdate) {
      // The tree check matters: a long document finishes parsing in the
      // background after the edit, and the new tree must repaint.
      if (u.docChanged || u.viewportChanged || syntaxTree(u.startState) !== syntaxTree(u.state))
        this.decorations = build(u.view)
    }
  },
  { decorations: (v) => v.decorations },
)
