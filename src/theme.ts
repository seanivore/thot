// Thot themes — light and dark, system-aware, one CSS-variable swap apart.
// palette.ts holds the colors; this file writes them as --thot-* variables,
// styles the editor chrome with them, and colors embedded-language tokens
// (fenced code, HTML, front matter YAML). Markdown itself is highlighter.ts.
import { EditorView } from '@codemirror/view'
import { Compartment } from '@codemirror/state'
import { HighlightStyle, syntaxHighlighting, languageDataProp } from '@codemirror/language'
import { Highlighter, tags as t, Tag } from '@lezer/highlight'
import { palette, chrome, ThemeName, Hue } from './palette'
import { md } from './language'

// ── CSS variables ────────────────────────────────────────────────────────
const vars = (name: ThemeName) =>
  Object.entries({ ...palette[name], ...chrome[name] }).map(([k, v]) => `--thot-${k}:${v}`).join(';')
const sheet = document.createElement('style')
sheet.textContent = `:root[data-theme=dark]{${vars('dark')};color-scheme:dark}:root[data-theme=light]{${vars('light')};color-scheme:light}`
document.head.append(sheet)
export const paletteCss = sheet.textContent

// ── Editor chrome ────────────────────────────────────────────────────────
const editorTheme = EditorView.theme({
  '&': { backgroundColor: 'var(--thot-bg)', color: 'var(--thot-fg)', height: '100%', fontSize: '12px' },
  '.cm-scroller': { fontFamily: '"JetBrains Mono NL", monospace', lineHeight: '1.5', padding: '16px' },
  '.cm-content': { caretColor: 'var(--thot-cursor)', fontWeight: '500', paddingBottom: '30vh !important' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--thot-cursor)', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': { backgroundColor: 'var(--thot-selection)' },
  '.cm-activeLine': { backgroundColor: 'var(--thot-activeLine)' },
  '.cm-gutters': { backgroundColor: 'var(--thot-bg)', color: 'var(--thot-gutter)', border: 'none', paddingRight: '8px' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--thot-fg)' },
  '.cm-gutter.cm-lineNumbers': {
    display: 'flex !important', flexDirection: 'column', flexShrink: '0', boxSizing: 'border-box', minHeight: '100%',
    overflow: 'hidden', alignItems: 'flex-end', alignContent: 'flex-end', flexWrap: 'wrap',
  },
  // flex-start keeps a wrapped row's number on its first visual line; 25px
  // holds three digits without a shift at 99→100; zero padding stops the
  // third digit clipping under text-align: right.
  '.cm-lineNumbers .cm-gutterElement': { width: 'var(--thot-line-number-width, 16px)', alignContent: 'flex-start', minWidth: '25px', padding: '0' },
  '.cm-line': { padding: '0 2px' },
  '.thot-url-link': { cursor: 'pointer' },
})

// ── Embedded-language tokens ─────────────────────────────────────────────
type Token = [Tag | Tag[], Hue | 'fg', object?]
const thin = { fontWeight: '100', fontStyle: 'italic' }
const tokens: Token[] = [
  [[t.punctuation, t.separator, t.bracket, t.brace, t.name, t.variableName, t.local(t.variableName),
    t.constant(t.variableName), t.standard(t.variableName), t.namespace, t.macroName, t.literal, t.regexp,
    t.color, t.unit, t.operatorKeyword, t.modifier, t.derefOperator, t.annotation], 'fg'],
  [t.paren, 'tangerine'], [t.squareBracket, 'sky'], [t.angleBracket, 'hotpink'],
  [t.definition(t.variableName), 'yellow'],
  [[t.function(t.variableName), t.function(t.propertyName)], 'lavender'],
  [[t.propertyName, t.definition(t.propertyName), t.special(t.propertyName)], 'magenta'],
  [[t.typeName, t.definition(t.typeName), t.className, t.definition(t.className)], 'orange'],
  [t.labelName, 'lemon'],
  [[t.string, t.docString, t.special(t.string), t.attributeValue], 'red'],
  [t.character, 'peach'],
  [[t.number, t.integer, t.float, t.bool, t.atom, t.url], 'cyan'],
  [t.null, 'slate'], [t.escape, 'hotpink'],
  [[t.keyword, t.self, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.tagName, t.standard(t.tagName)], 'hotpink'],
  [[t.operator, t.arithmeticOperator, t.logicOperator, t.bitwiseOperator, t.compareOperator, t.updateOperator,
    t.definitionOperator, t.typeOperator, t.controlOperator], 'magenta'],
  [[t.comment, t.lineComment, t.blockComment, t.docComment], 'slate', thin],
  [t.attributeName, 'yellow'], [t.processingInstruction, 'indigo'], [t.documentMeta, 'purple'],
  [t.inserted, 'green'], [t.deleted, 'error'], [t.changed, 'peach'], [t.invalid, 'error'],
]
export const tokenStyle = HighlightStyle.define(
  tokens.map(([tag, hue, extra]) => ({ tag, color: `var(--thot-${hue})`, ...extra })))

/** Token colors for every language except markdown itself (highlighter.ts owns that). */
export const tokenHighlighter: Highlighter = {
  style: (tags) => tokenStyle.style(tags),
  scope: (type) => type.prop(languageDataProp) !== md.language.data,
}
export const tokenHighlighting = [syntaxHighlighting(tokenHighlighter), EditorView.styleModule.of(tokenStyle.module!)]

// ── Light / dark switching ───────────────────────────────────────────────
const KEY = 'thot-theme'
const system = window.matchMedia('(prefers-color-scheme: dark)')
const darkCompartment = new Compartment()

/** Explicit choice if the user made one, otherwise the OS setting. */
export const currentTheme = (): ThemeName =>
  (localStorage.getItem(KEY) as ThemeName | null) ?? (system.matches ? 'dark' : 'light')

function paint(name: ThemeName) {
  document.documentElement.dataset.theme = name
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', chrome[name].bg)
}
paint(currentTheme())

export function themeExtension(view: () => EditorView | undefined) {
  system.addEventListener('change', () => { if (!localStorage.getItem(KEY)) setTheme(view(), currentTheme(), false) })
  return [editorTheme, darkCompartment.of(EditorView.darkTheme.of(currentTheme() === 'dark'))]
}

export function setTheme(view: EditorView | undefined, name: ThemeName, remember = true) {
  if (remember) localStorage.setItem(KEY, name)
  paint(name)
  view?.dispatch({ effects: darkCompartment.reconfigure(EditorView.darkTheme.of(name === 'dark')) })
}

export const toggleTheme = (view: EditorView) => setTheme(view, currentTheme() === 'dark' ? 'light' : 'dark')
