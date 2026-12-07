# v6.0.1 Implementation Plan

**Initiative**: v6 wave 1, build 1. The highlighting rebuild on the scope table, light and dark themes, export (HTML file, print and PDF), and autosave back to the opened `.md` file.
**Revision driven by**: initial draft, 2026-12-07. Scope set by Sean the same day on a decision card: "Highlighting first, add file autosave" (settings panel is build 2; cross-device waits for accounts).
**Required reading first**: `assets/docs/THOT_APP.md` · `assets/docs/GOALS.md` · `README.md` · `assets/docs/research/1_DEEP/highlighter-architecture/OPTIONS.md` (the locked architecture) · `…/TARGETING_PRIOR_ART.md` § 3 (CodeMirror mechanics)
**Addendums**: none.
**If you find missing context**: the architecture doc is living. Confirm with Sean and update it. Do not paper over the gap here.

**This plan is built around `GOALS.md`, end to end.** It delivers four of the wave-1 North Star items: the highlighting system "rebuilt on the single-walker scope table so rules are unlimited and legible instead of six overlapping layers", "light AND dark themes", "saving and exporting real documents from production including a simple as-the-editor-looks PDF", and Sean's newer priority, saving straight back to the real file. It leaves all four doors of the scope table open (markdown, prose mode, settings UI, AI rules): every row carries `displayName`, `group` and `userCustomizable`, colors are named hues a settings panel can repoint, and the walker is a pure function the prose highlighter and exporter both reuse.

**Proven, not proposed.** Every file below was built and run before this plan was written (local branch, Chromium via Playwright, both themes, 2026-12-07). `tsc` is clean, `vite build` passes, and the measured results are in § Evidence. The builder applies; it decides nothing.

---

## SETUP

Human-present items. None blocks execution.

- [ ] **Which browser does Sean use Thot in every day?** Saving back to the opened file exists only in Chromium browsers (Chrome, Edge, Arc, Brave). Safari and Firefox have no write-back API and their vendors oppose it ([web-features: File system access](https://web-platform-dx.github.io/web-features-explorer/features/file-system-access), "Limited availability", WebKit and Mozilla negative). On Safari the build behaves exactly as today (Open reads, Save As downloads). The answer changes expectations, not code.
- [ ] **Light palette eye pass (after deploy to `dev.thots.august.style`).** The light colors are derived mechanically from the dark hues (see Decision 6). Sean tunes `src/palette.ts` `light` in one sitting; nothing else changes.

---

## Roadmap — coarse direction, NOT a build queue

1. **Build 1 (this plan, v6.0.1)**: scope-table highlighting, light/dark, export, linked-file autosave.
2. **Build 2**: the settings panel, "built from settings up" on the scope table (scope colors with a live example window, theme, export options), then the rule-targeting design session (`TARGETING_PRIOR_ART.md`) and the textMateRules importer, which both write into the same table.
3. **Then the rest of wave 1**: sticky heading stack, word/char/token counter and status bar, IDE-parity picks, list quirk 2.
4. **Cross-device**: after accounts (wave 3 research bucket `sync-and-cross-device/`).

---

## How it works (read before touching code)

```text
            ┌───────────── src/language.ts ─────────────┐
 document → │ yamlFrontmatter( markdown(GFM + code langs) )│ → Lezer tree (markdown + mounted YAML/JS/HTML…)
            └──────────────────────────────────────────────┘
                     │                                   │
     markdown nodes  ▼                                   ▼  embedded-language nodes
 ┌─ src/highlighter.ts collect() ─────────────┐   ┌─ src/theme.ts tokenHighlighting ─┐
 │ walks the tree once, per visible range     │   │ HighlightStyle over every         │
 │ node → src/scopes.ts scopeFor() (path+text) │   │ language EXCEPT markdown          │
 │ stack of covering scopes → fold() → style  │   │ (Highlighter.scope filter)         │
 │ emits flat, non-overlapping spans + line    │   └───────────────────────────────────┘
 │ colors for code / front matter blocks       │                  │ classes
 └────────────────────────────────────────────┘                  │
        │ inline style "color:var(--thot-<hue>)…"                │
        ▼                                                         ▼
  ViewPlugin decorations (screen)        src/export.ts renderLines() (whole doc → HTML file / #print-root)
        │                                                         │
        └──────── src/palette.ts → theme.ts writes --thot-* vars on :root[data-theme] ──┘
                  toggle = set data-theme; nothing re-renders
```

**The fold, in one paragraph.** For every character, the matched scopes covering it (the nodes it sits inside) are sorted by priority, lowest first, and folded: a `full` scope replaces the style so far, a `blend` scope overwrites only its listed properties (unless nothing is under it, then it applies fully). Equal priority keeps tree order, so the deeper node wins. This is Sean's priority model verbatim (THOT_APP.md § The Highlight Priority Model): strike BLENDS over everything, inline code FULL beats emphasis, and so on. Results, checked in the browser: `**Like *this* line**` → *this* is yellow italic 800 (the nested-emphasis bug, fixed); `~~**struck bold**~~` → slate, line-through, still 800 (BLEND); `- [x]` → steel (the checked-task color that never rendered, fixed); tight-list items → aqua/pink (the accepted v4 regression, fixed); `---` front matter → purple block with YAML key colors (mis-tagging, fixed).

---

## Imminent slice — highlighting, themes, export, linked file

One branch, one PR into `dev`. Commits per file, `type(scope): brief [v6.0.1]`.

### Phase 0 — branch and dependencies

```bash
git checkout dev && git pull
git checkout -b build/v6-0-1
npm i @codemirror/view@^6.44.2 @codemirror/state@^6.7.6 @codemirror/language@^6.13.1 \
      @codemirror/lang-markdown@^6.5.3 @lezer/highlight@^1.2.5 @codemirror/lang-yaml@^6.1.3
```

Resulting `package.json` diff (versions are the latest on npm, 2026-12-07; all minor/patch, no breaking changes in the changelog for this range):

```diff
diff --git a/package.json b/package.json
index 44e3301..a9dfa10 100644
--- a/package.json
+++ b/package.json
@@ -21,13 +21,14 @@
     "@codemirror/lang-html": "^6.4.11",
     "@codemirror/lang-javascript": "^6.2.4",
     "@codemirror/lang-json": "^6.0.2",
-    "@codemirror/lang-markdown": "^6.5.0",
+    "@codemirror/lang-markdown": "^6.5.3",
     "@codemirror/lang-python": "^6.2.1",
-    "@codemirror/language": "^6.12.1",
+    "@codemirror/lang-yaml": "^6.1.3",
+    "@codemirror/language": "^6.13.1",
     "@codemirror/language-data": "^6.5.2",
-    "@codemirror/state": "^6.5.4",
-    "@codemirror/view": "^6.39.13",
-    "@lezer/highlight": "^1.2.3",
+    "@codemirror/state": "^6.7.6",
+    "@codemirror/view": "^6.44.2",
+    "@lezer/highlight": "^1.2.5",
     "codemirror": "^6.0.2"
   },
   "devDependencies": {
```

Do not upgrade `vite` (8.x) or `typescript` (7.x) in this build: both are major bumps unrelated to this slice.

### Phase 1 — the scope table and the walker (new substrate)

**1a. Create `src/palette.ts`** (every color, per theme):

```ts
// Thot palette — every color the app paints, per theme, in one place.
// Scopes and code tokens name a hue key; theme.ts turns each key into a CSS
// variable (--thot-<key>) whose value swaps with the theme. Light values are
// derived from the dark hue (OKLCH, lightness lowered to >= 4.6:1 on the light
// background) and are a starting point for Sean's eye, not a final palette.

export type Hue = keyof typeof palette.dark

export const palette = {
  dark: {
    orange: '#FF9D00', yellow: '#FFD866', magenta: '#BF437F', slate: '#6272A4',
    red: '#F34D3E', indigo: '#6767FC', periwinkle: '#8989E3', lemon: '#F1FA8C',
    lavender: '#AB9DF2', cyan: '#8BE9FD', green: '#50FA7B', gold: '#DFC532',
    aqua: '#8AEEFB', coral: '#FF6B6B', pink: '#F8A5C2', steel: '#5A7DB8',
    khaki: '#E6DB74', mint: '#93F9C6', lime: '#E2FF79', purple: '#BD93F9',
    hotpink: '#FF79C6', peach: '#FFB86C', error: '#FF5555', tangerine: '#FF9E64',
    sky: '#7DCFFF',
  },
  light: {
    orange: '#A06100', yellow: '#8B6E00', magenta: '#C1367C', slate: '#5D6FA5',
    red: '#D02D23', indigo: '#5E5EE6', periwinkle: '#6966C6', lemon: '#707500',
    lavender: '#7664BC', cyan: '#007C8F', green: '#008232', gold: '#806F00',
    aqua: '#007D89', coral: '#D02B38', pink: '#A85575', steel: '#4B71B1',
    khaki: '#7B7100', mint: '#008055', lime: '#667800', purple: '#8757C3',
    hotpink: '#C02F8B', peach: '#B25634', error: '#D02B33', tangerine: '#B55500',
    sky: '#0178A8',
  },
} as const

// Editor chrome — not scopes; these style the editor itself.
export const chrome = {
  dark: {
    bg: '#1A1A1A', fg: '#E6E6E6', gutter: '#6272A4', cursor: '#E6E6E6',
    selection: 'rgba(255, 255, 255, 0.25)', activeLine: 'rgba(68, 71, 90, 0.3)',
    button: '#6272A4', buttonHover: 'rgba(68, 71, 90, 0.4)',
  },
  light: {
    bg: '#FAF9F6', fg: '#1F1F1F', gutter: '#8A93B2', cursor: '#1F1F1F',
    selection: 'rgba(0, 0, 0, 0.14)', activeLine: 'rgba(0, 0, 0, 0.04)',
    button: '#8A93B2', buttonHover: 'rgba(0, 0, 0, 0.06)',
  },
} as const

export type ThemeName = keyof typeof palette
```

**1b. Replace `src/scopes.ts` entirely.** The old file was a draft spec, imported by nothing. Its useful content (names, display names, groups, priorities, `userCustomizable`, the dark colors) is carried into the rows below; what was dropped and why is Decision 3.

```ts
// Thot scope table — the single source of truth for markdown highlighting.
// One row = one highlightable thing. src/highlighter.ts walks the syntax tree
// once and asks this table what each node looks like; nothing else styles
// markdown. Future faces of the same table: prose-mode rules, the settings
// panel (displayName + userCustomizable), and AI-written rules.
//
// MATCH  'Parent/Child/Node' paths, read right to left: the last name is the
//        node, the names before it must be its direct ancestors, in order.
//        An optional `text` regex must also match the node's source text.
//        A node takes the FIRST row that matches, so specific rows go first.
// PRIORITY  When nodes nest, every matched scope covering a character is
//        folded lowest priority first. Equal priority: the deeper node folds
//        later, so it wins (`**bold *italic* bold**` → italic inside bold).
// MODE   'full'  — replaces everything below it (Sean: "inline text eliminates
//                  the bold to apply both color and formatting of the inline
//                  code text only").
//        'blend' — over another scope, applies only its `blend` properties and
//                  keeps the rest (Sean: "a bold text that is crossed out still
//                  maintains bold font but with the new color and additional
//                  new formatting applied"). Over plain text it applies fully.
// MARKS  The notation characters (#, **, -, >, `) sit one point above their
//        parent so they win inside it and still lose to anything that beats
//        the parent (a strikethrough blends over the ** of struck bold text).

import type { Hue } from './palette'

export interface Style {
  color: Hue
  fontWeight?: 100 | 400 | 500 | 700 | 800
  fontStyle?: 'normal' | 'italic'
  textDecoration?: 'none' | 'line-through'
  fontSize?: string
}

export interface Scope {
  name: string
  displayName: string
  group: 'emphasis' | 'structure' | 'code' | 'link' | 'mark' | 'misc'
  match: string[]
  text?: RegExp
  priority: number
  mode: 'full' | 'blend'
  blend?: (keyof Style)[]
  style: Style
  className?: string
  userCustomizable: boolean
}

// Sean's ranking (THOT_APP.md § The Highlight Priority Model), as numbers:
// strike 90 · inline code 80 · code block + checkbox 70 · links 65 ·
// bold/italic 50 · table 40 · heading 35 · lists 30 · blockquote 25.
const P = { strike: 90, code: 80, check: 70, link: 65, misc: 60, emphasis: 50, combo: 55, table: 40, heading: 35, list: 30, quote: 25, front: 20 }

const row = (name: string, displayName: string, group: Scope['group'], match: string[], priority: number, style: Style, extra: Partial<Scope> = {}): Scope =>
  ({ name, displayName, group, match, priority, mode: 'full', style, userCustomizable: group !== 'mark', ...extra })

export const scopes: Scope[] = [
  // ── Emphasis ───────────────────────────────────────────────────────────
  row('combo.boldItalic', 'Bold + Italic', 'emphasis', ['StrongEmphasis/Emphasis', 'Emphasis/StrongEmphasis'], P.combo, { color: 'yellow', fontWeight: 800, fontStyle: 'italic' }),
  row('emphasis.bold', 'Bold', 'emphasis', ['StrongEmphasis'], P.emphasis, { color: 'yellow', fontWeight: 800 }),
  row('emphasis.italic', 'Italic', 'emphasis', ['Emphasis'], P.emphasis, { color: 'magenta', fontWeight: 800, fontStyle: 'italic' }),
  row('emphasis.strike', 'Strikethrough', 'emphasis', ['Strikethrough'], P.strike, { color: 'slate', fontWeight: 100, textDecoration: 'line-through' }, { mode: 'blend', blend: ['color', 'textDecoration'] }),
  row('mark.strike', 'Strikethrough Marks', 'mark', ['StrikethroughMark'], P.strike + 1, { color: 'slate', fontWeight: 100 }),

  // ── Code ───────────────────────────────────────────────────────────────
  row('combo.codeLink', 'Code Link', 'code', ['Link/InlineCode'], P.code + 2, { color: 'red', fontWeight: 700 }),
  row('mark.codeInline', 'Inline Code Backticks', 'mark', ['InlineCode/CodeMark'], P.code + 1, { color: 'red' }),
  row('code.inline', 'Inline Code', 'code', ['InlineCode'], P.code, { color: 'red' }),
  row('mark.codeFence', 'Code Fence Marks', 'mark', ['FencedCode/CodeMark'], P.check + 1, { color: 'indigo' }),
  row('code.language', 'Code Language', 'code', ['FencedCode/CodeInfo'], P.check + 1, { color: 'lemon' }),
  // Line-level fallback for code block text; tokens inside are colored by theme.ts.
  row('code.block', 'Code Block', 'code', ['FencedCode', 'CodeBlock'], P.check, { color: 'periwinkle' }),

  // ── Links ──────────────────────────────────────────────────────────────
  row('link.url', 'Link URL', 'link', ['URL', 'Autolink'], P.link + 1, { color: 'cyan' }, { className: 'thot-url-link' }),
  row('mark.link', 'Link Marks', 'mark', ['LinkMark'], P.link + 1, { color: 'lavender' }),
  row('link.title', 'Link Title', 'link', ['LinkTitle'], P.link + 1, { color: 'lavender' }),
  row('link.reference', 'Reference Link', 'link', ['LinkReference'], P.link, { color: 'green' }),
  row('link.image', 'Image', 'link', ['Image'], P.link, { color: 'lavender' }),
  row('link.text', 'Link', 'link', ['Link'], P.link, { color: 'lavender', fontWeight: 700 }),

  // ── Tasks (checkbox) ───────────────────────────────────────────────────
  row('structure.taskDone', 'Checkbox (done)', 'structure', ['TaskMarker'], P.check, { color: 'steel' }, { text: /^\[[xX]\]$/, mode: 'blend', blend: ['color'] }),
  row('structure.task', 'Checkbox', 'structure', ['TaskMarker'], P.check, { color: 'cyan' }, { mode: 'blend', blend: ['color'] }),

  // ── Misc inline ────────────────────────────────────────────────────────
  row('misc.escape', 'Escape', 'misc', ['Escape', 'Entity'], P.misc, { color: 'hotpink' }),
  row('misc.emoji', 'Emoji', 'misc', ['Emoji'], P.misc, { color: 'peach' }),
  row('misc.superSub', 'Superscript / Subscript', 'misc', ['Superscript', 'Subscript'], P.misc, { color: 'cyan' }),
  row('misc.comment', 'Comment', 'misc', ['Comment', 'CommentBlock'], P.misc, { color: 'slate', fontWeight: 100, fontStyle: 'italic' }),
  row('misc.hardBreak', 'Hard Break', 'misc', ['HardBreak'], P.misc, { color: 'slate' }),

  // ── Structure ──────────────────────────────────────────────────────────
  row('structure.table', 'Table', 'structure', ['Table'], P.table, { color: 'lime' }),
  row('mark.heading', 'Heading Marks', 'mark', ['HeaderMark'], P.heading + 1, { color: 'orange', fontWeight: 800 }),
  ...[1, 2, 3, 4, 5, 6].map((n) =>
    row(`structure.heading${n}`, `Heading ${n}`, 'structure', [`ATXHeading${n}`, ...(n < 3 ? [`SetextHeading${n}`] : [])], P.heading, { color: 'orange', fontWeight: 800 })),
  row('mark.bulletMarker', 'Bullet Marker', 'mark', ['BulletList/ListItem/ListMark'], P.list + 1, { color: 'gold', fontWeight: 700 }),
  row('mark.numberMarker', 'Number Marker', 'mark', ['OrderedList/ListItem/ListMark'], P.list + 1, { color: 'coral', fontWeight: 700 }),
  // Paragraph/Task only — not the whole ListItem — so a lazy-continuation
  // paragraph after a list does not inherit list color (the v4 bleed fix).
  row('structure.bulletItem', 'Bullet List', 'structure', ['BulletList/ListItem/Paragraph', 'BulletList/ListItem/Task'], P.list, { color: 'aqua' }),
  row('structure.numberedItem', 'Numbered List', 'structure', ['OrderedList/ListItem/Paragraph', 'OrderedList/ListItem/Task'], P.list, { color: 'pink' }),
  row('mark.blockquote', 'Blockquote Mark', 'mark', ['QuoteMark'], P.quote + 1, { color: 'khaki', fontWeight: 100 }),
  row('structure.blockquote', 'Blockquote', 'structure', ['Blockquote'], P.quote, { color: 'khaki', fontWeight: 100, fontStyle: 'italic' }),
  row('structure.divider', 'Divider', 'structure', ['HorizontalRule'], P.quote, { color: 'mint' }),
  row('structure.frontmatter', 'Front Matter', 'structure', ['Frontmatter'], P.front, { color: 'purple' }),
]

// Nodes whose lines get the scope color as a line-level fallback (tokens from
// embedded languages paint over it) instead of an inline span.
export const lineScopes = new Set(['FencedCode', 'CodeBlock', 'Frontmatter'])

// ── Lookup ───────────────────────────────────────────────────────────────
interface Rule { parents: string[]; scope: Scope }
const byNode = new Map<string, Rule[]>()
for (const scope of scopes)
  for (const path of scope.match) {
    const names = path.split('/')
    const node = names.pop()!
    if (!byNode.has(node)) byNode.set(node, [])
    byNode.get(node)!.push({ parents: names, scope })
  }

/** First scope whose path matches `name` under `ancestors` (outermost first). */
export function scopeFor(name: string, ancestors: readonly string[], text: () => string): Scope | null {
  for (const { parents, scope } of byNode.get(name) ?? []) {
    const offset = ancestors.length - parents.length
    if (offset < 0 || parents.some((p, i) => ancestors[offset + i] !== p)) continue
    if (scope.text && !scope.text.test(text())) continue
    return scope
  }
  return null
}

/** Fold the scopes covering a character into one style (see MODE above). */
export function fold(stack: readonly Scope[]): Style | null {
  let out: Style | null = null
  for (const s of [...stack].sort((a, b) => a.priority - b.priority)) {
    if (!out || s.mode === 'full') out = { ...s.style }
    else for (const k of s.blend!) (out as any)[k] = s.style[k]
  }
  return out
}

export function css(style: Style): string {
  return `color:var(--thot-${style.color})` +
    (style.fontWeight ? `;font-weight:${style.fontWeight}` : '') +
    (style.fontStyle ? `;font-style:${style.fontStyle}` : '') +
    (style.textDecoration ? `;text-decoration:${style.textDecoration}` : '') +
    (style.fontSize ? `;font-size:${style.fontSize}` : '')
}
```

**1c. Create `src/language.ts`:**

```ts
// The editor's language: markdown (GFM + sub/sup/emoji, lazy code-block
// languages) wrapped so a leading `---` YAML block parses as front matter
// instead of a divider + setext heading.
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { yamlFrontmatter } from '@codemirror/lang-yaml'

export const md = markdown({ base: markdownLanguage, codeLanguages: languages })
export const language = yamlFrontmatter({ content: md })
```

**1d. Create `src/highlighter.ts`:**

```ts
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
```

### Phase 2 — themes

**2a. Replace `src/theme.ts` entirely.** Chrome values are unchanged from today; they now read CSS variables.

```ts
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
```

**2b. Delete `src/highlight-tags.ts`** (`git rm`). Its colors live in `palette.ts`; its custom tags are no longer needed because nothing styles markdown through tags.

**2c. `src/styles/main.css`** (body and buttons read variables; print rules for Phase 4 are included here):

```diff
diff --git a/src/styles/main.css b/src/styles/main.css
index 8c1e45d..4dc4297 100644
--- a/src/styles/main.css
+++ b/src/styles/main.css
@@ -94,8 +94,8 @@ body {
 }
 
 body {
-  background-color: #1a1a1a;
-  color: #e6e6e6;
+  background-color: var(--thot-bg);
+  color: var(--thot-fg);
   font-family: 'JetBrains Mono NL', monospace;
   font-size: 12px;
   line-height: 1.6;
@@ -121,7 +121,7 @@ body {
 
 .thot-btn {
   background-color: transparent;
-  color: #6272A4; /* Muted code.comment color */
+  color: var(--thot-button);
   border: none;
   cursor: pointer;
   padding: 8px;
@@ -133,12 +133,33 @@ body {
 }
 
 .thot-btn:hover {
-  background-color: rgba(68, 71, 90, 0.4);
-  color: #E6E6E6;
+  background-color: var(--thot-buttonHover);
+  color: var(--thot-fg);
 }
 
 .thot-btn.hidden {
   display: none !important;
 }
 
-/* CodeMirror overrides will be in theme.ts */
\ No newline at end of file
+/* Print / PDF: show the whole document (export.ts fills #print-root) */
+#print-root {
+  display: none;
+}
+
+@media print {
+  html, body {
+    height: auto;
+    overflow: visible;
+    -webkit-print-color-adjust: exact;
+    print-color-adjust: exact;
+  }
+  #editor, #ui-layer {
+    display: none;
+  }
+  #print-root {
+    display: block;
+    font: 500 12px/1.5 'JetBrains Mono NL', monospace;
+    white-space: pre-wrap;
+    overflow-wrap: anywhere;
+  }
+}
\ No newline at end of file
```

**2d. `index.html`** (theme button, print root):

```diff
diff --git a/index.html b/index.html
index 82c67a4..da4688e 100644
--- a/index.html
+++ b/index.html
@@ -16,7 +16,14 @@
   </head>
   <body>
     <div id="editor"></div>
+    <div id="print-root"></div>
     <div id="ui-layer" class="thot-actions">
+      <button id="btn-theme" class="thot-btn" title="Light / dark (⌘⇧L)" aria-label="Toggle light or dark theme">
+        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
+          <circle cx="12" cy="12" r="8" stroke-width="2"></circle>
+          <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"></path>
+        </svg>
+      </button>
       <button id="btn-share" class="thot-btn hidden" title="Share" aria-label="Share">
         <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
           <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path>
```

### Phase 3 — wire the editor

**3a. `src/editor.ts`** (remove the sidecar plugin and `styleTags` overrides; add language, walker, tokens, theme; add ⌘S write-back, ⌘⇧E export, ⌘⇧L theme):

```diff
diff --git a/src/editor.ts b/src/editor.ts
index 08d1771..b74b7e5 100644
--- a/src/editor.ts
+++ b/src/editor.ts
@@ -1,25 +1,18 @@
-// Thot v2 - CodeMirror Editor Setup
-import { EditorView, ViewPlugin, ViewUpdate, Decoration, DecorationSet, keymap, lineNumbers, highlightActiveLineGutter, highlightSpecialChars, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightActiveLine } from '@codemirror/view'
-import { EditorState, RangeSetBuilder, Compartment } from '@codemirror/state'
+// Thot - CodeMirror Editor Setup
+import { EditorView, keymap, lineNumbers, highlightActiveLineGutter, highlightSpecialChars, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightActiveLine } from '@codemirror/view'
+import { EditorState, Compartment } from '@codemirror/state'
 import { closeBrackets } from '@codemirror/autocomplete'
-import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
-import { languages } from '@codemirror/language-data'
-import { syntaxTree } from '@codemirror/language'
+import { syntaxTree, bracketMatching, indentOnInput } from '@codemirror/language'
 import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
-import { bracketMatching, indentOnInput } from '@codemirror/language'
-import { styleTags, tags } from '@lezer/highlight'
-import { thotTheme } from './theme'
+import { language } from './language'
+import { highlighter } from './highlighter'
+import { themeExtension, tokenHighlighting, toggleTheme } from './theme'
 import { hangingIndentPlugin } from './hanging-indent'
 import { forceSave } from './persistence'
-import { openFile, saveFileAs, newWindow } from './file-system'
+import { openFile, saveFileAs, newWindow, saveNow, linkedName } from './file-system'
+import { exportHTML } from './export'
 import { pastePlainText } from './paste-handler'
 import { interactiveLinks } from './click-handlers'
-import {
-  colors,
-  bulletContentTag,
-  orderedContentTag,
-  tableTag,
-} from './highlight-tags'
 
 export interface EditorConfig {
   parent: HTMLElement
@@ -28,118 +21,6 @@ export interface EditorConfig {
   onStateChange?: (cursorPos: number, scrollTop: number) => void
 }
 
-// ═══════════════════════════════════════════════════════════════════
-// Targeted ViewPlugin for context-dependent marker highlighting
-//
-// WHY THIS IS NEEDED:
-// Lezer's ruleNodeProp.combine() merges base parser rules with
-// extension rules sorted by depth (lower depth first). getStyleTags()
-// returns the first matching rule. The base parser's no-context
-// depth=0 rules (e.g. ListMark → processingInstruction) always match
-// before our context-dependent rules can be evaluated.
-//
-// This ViewPlugin handles ONLY the 3 cases where we need to
-// differentiate a marker by its parent context:
-//   1. ListMark inside BulletList → gold
-//   2. ListMark inside OrderedList → red
-//   3. CodeMark inside InlineCode → red-orange
-//
-// Everything else works through styleTags + HighlightStyle cascade.
-// ═══════════════════════════════════════════════════════════════════
-
-// Inline styles guarantee these override any HighlightStyle CSS class,
-// since inline style attributes have the highest CSS specificity.
-const bulletMarkDeco = Decoration.mark({ attributes: { style: `color: ${colors.bulletMarker}; font-weight: 700` } })
-const numberMarkDeco = Decoration.mark({ attributes: { style: `color: ${colors.numberedMarker}; font-weight: 700` } })
-const inlineCodeMarkDeco = Decoration.mark({ attributes: { style: `color: ${colors.inlineCode}` } })
-const checkboxCheckedDeco = Decoration.mark({ attributes: { style: `color: ${colors.checkboxChecked}` } })
-
-function buildMarkerDecorations(view: EditorView): DecorationSet {
-  const builder = new RangeSetBuilder<Decoration>()
-  const tree = syntaxTree(view.state)
-  const decos: { from: number; to: number; deco: Decoration }[] = []
-
-  for (const { from, to } of view.visibleRanges) {
-    // Stack-based context tracking — avoids .node.parent which can fail
-    // on Lezer buffer nodes. enter/leave callbacks track which list type
-    // we're currently inside, so ListMark just checks the stack.
-    const listStack: string[] = []
-
-    tree.iterate({
-      from,
-      to,
-      enter(node) {
-        // Track list context via stack
-        if (node.name === 'BulletList') { listStack.push('bullet'); return }
-        if (node.name === 'OrderedList') { listStack.push('ordered'); return }
-
-        // List markers — use stack to determine bullet vs numbered
-        if (node.name === 'ListMark' && listStack.length > 0) {
-          const listType = listStack[listStack.length - 1]
-          if (listType === 'bullet') {
-            decos.push({ from: node.from, to: node.to, deco: bulletMarkDeco })
-          } else {
-            decos.push({ from: node.from, to: node.to, deco: numberMarkDeco })
-          }
-          return
-        }
-
-        // Inline code marks — backticks should match code text color
-        // CodeMark inside InlineCode → red-orange; inside FencedCode → stays blue-purple
-        if (node.name === 'CodeMark') {
-          let parent = node.node.parent
-          while (parent) {
-            if (parent.name === 'InlineCode') {
-              decos.push({ from: node.from, to: node.to, deco: inlineCodeMarkDeco })
-              return
-            }
-            if (parent.name === 'FencedCode') {
-              return
-            }
-            parent = parent.parent
-          }
-        }
-
-        // Checked task markers — TaskMarker spans `[ ]` or `[x]` (3 chars);
-        // only the checked variant gets the darker color
-        if (node.name === 'TaskMarker') {
-          const text = view.state.sliceDoc(node.from, node.to)
-          if (text === '[x]' || text === '[X]') {
-            decos.push({ from: node.from, to: node.to, deco: checkboxCheckedDeco })
-          }
-          return
-        }
-      },
-      leave(node) {
-        if (node.name === 'BulletList' || node.name === 'OrderedList') {
-          listStack.pop()
-        }
-      }
-    })
-  }
-
-  decos.sort((a, b) => a.from - b.from || a.to - b.to)
-  for (const { from, to, deco } of decos) {
-    if (from < to) builder.add(from, to, deco)
-  }
-  return builder.finish()
-}
-
-const markerDecorations = ViewPlugin.fromClass(
-  class {
-    decorations: DecorationSet
-    constructor(view: EditorView) {
-      this.decorations = buildMarkerDecorations(view)
-    }
-    update(update: ViewUpdate) {
-      if (update.docChanged || update.viewportChanged) {
-        this.decorations = buildMarkerDecorations(update.view)
-      }
-    }
-  },
-  { decorations: (v) => v.decorations }
-)
-
 export const spellcheckCompartment = new Compartment()
 
 export function createEditor(config: EditorConfig): EditorView {
@@ -160,66 +41,6 @@ export function createEditor(config: EditorConfig): EditorView {
     }
   })
 
-  // styleTags overrides for markdown parser
-  //
-  // HOW THESE WORK:
-  // - Simple name overrides (HeaderMark, QuoteMark, etc.) work because at
-  //   depth=0, the extension's rule is placed BEFORE the base parser's rule
-  //   by combine(), so getStyleTags() returns the extension rule first.
-  // - Inherit rules (BulletList/..., OrderedList/..., Table/...) work because
-  //   at depth=0, the extension's inherit rule replaces the base's inherit rule.
-  // - Context-based overrides (InlineCode/CodeMark, etc.) are BLOCKED by
-  //   combine() — the base parser's depth=0 no-context rule always matches
-  //   first. These cases are handled by the ViewPlugin above instead.
-  const markdownStyleOverrides = {
-    props: [
-      styleTags({
-        // ═══ MARKER OVERRIDES (depth=0, same depth as base → extension wins) ═══
-
-        // DocumentMeta: inert, kept on purpose. Verified in v4.0.0: @lezer/markdown
-        // never emits DocumentMeta for markdown content; the tag only fires for an
-        // HTML/XML DoctypeDecl. The orange "---" line this was meant to fix is a
-        // SetextHeading2 (CommonMark promotes the paragraph above a "---" to H2).
-        // Left in so the intent stays visible; the real fix is the scope rebuild.
-        DocumentMeta: tags.processingInstruction,
-
-        // Heading # markers → same color as heading text
-        HeaderMark: tags.heading,
-
-        // Blockquote > markers → same color as blockquote text
-        QuoteMark: tags.quote,
-
-        // Strikethrough ~~ markers → same as strikethrough text
-        StrikethroughMark: tags.strikethrough,
-
-        // Link []() markers → same color as link text
-        LinkMark: tags.link,
-
-        // Superscript ^ markers
-        SuperscriptMark: tags.special(tags.content),
-
-        // Subscript ~ markers
-        SubscriptMark: tags.special(tags.content),
-
-        // Horizontal rule --- → mint
-        HorizontalRule: tags.contentSeparator,
-
-        // ═══ CONTENT OVERRIDES (inherit mode, depth=0 → extension wins) ═══
-
-        // Bullet list content → cyan
-        // Restricted to direct list-item paragraphs to avoid CommonMark
-        // lazy-continuation bleed onto trailing/blank-separated paragraphs.
-        'BulletList/ListItem/Paragraph': bulletContentTag,
-
-        // Ordered list content → pink (same restriction reasoning)
-        'OrderedList/ListItem/Paragraph': orderedContentTag,
-
-        // Table content → lime
-        'Table/...': tableTag,
-      })
-    ]
-  }
-
   const state = EditorState.create({
     doc: initialContent,
     extensions: [
@@ -251,15 +72,11 @@ export function createEditor(config: EditorConfig): EditorView {
       // Hanging indent (line decorations — lowest priority)
       hangingIndentPlugin,
 
-      // Context-dependent marker decorations (list markers, inline code marks)
-      markerDecorations,
-
-      // Markdown language support with GFM base, custom style overrides, and code languages
-      markdown({
-        base: markdownLanguage,  // Enables GFM (Table, Strikethrough, TaskList) + Subscript, Superscript, Emoji
-        codeLanguages: languages,
-        extensions: [markdownStyleOverrides],
-      }),
+      // Markdown (+ front matter) and its highlighting: scope-table walker for
+      // markdown, token colors for embedded languages
+      language,
+      highlighter,
+      tokenHighlighting,
 
       // Keybindings
       keymap.of([
@@ -299,6 +116,7 @@ export function createEditor(config: EditorConfig): EditorView {
           key: 'Mod-s',
           run: (view: EditorView) => {
             forceSave(view.state.doc.toString())
+            saveNow(view.state.doc.toString())
             return true
           },
         },
@@ -322,6 +140,22 @@ export function createEditor(config: EditorConfig): EditorView {
             return true
           }
         },
+        // CMD+Shift+E — Export HTML (as the editor looks)
+        {
+          key: 'Mod-Shift-e',
+          run: (view: EditorView) => {
+            exportHTML(view.state, linkedName() ?? 'thots.md')
+            return true
+          }
+        },
+        // CMD+Shift+L — Toggle light / dark
+        {
+          key: 'Mod-Shift-l',
+          run: (view: EditorView) => {
+            toggleTheme(view)
+            return true
+          }
+        },
         // CMD+N — New Window
         {
           key: 'Mod-n',
@@ -353,8 +187,8 @@ export function createEditor(config: EditorConfig): EditorView {
       // Line wrapping at window edge
       EditorView.lineWrapping,
 
-      // Thot dark theme (editor chrome + syntax highlighting — highest priority)
-      thotTheme,
+      // Editor chrome + light/dark switching
+      themeExtension(() => view),
 
       // Change listener
       updateListener
```

Extension order matters: `language, highlighter, tokenHighlighting` exactly as written. Earlier extensions have higher precedence, so the walker's spans wrap outside token spans and tokens show through (Pitfall 1).

**3b. `src/main.ts`:**

```diff
diff --git a/src/main.ts b/src/main.ts
index 691be75..9b50578 100644
--- a/src/main.ts
+++ b/src/main.ts
@@ -1,9 +1,11 @@
 // Thot v2 - Main Entry Point
 import './styles/main.css'
-import { createEditor, getContent, getCursorPos, getScrollTop, setCursorPos, setScrollTop } from './editor'
+import { createEditor, getContent, setContent, getCursorPos, getScrollTop, setCursorPos, setScrollTop } from './editor'
 import { saveContent, loadContent, forceSave, hasSavedContent, setPersistenceId } from './persistence'
 import { saveState, loadState, forceSaveState, setStateId } from './state'
-import { shareDocument } from './file-system'
+import { shareDocument, autosave, restoreLink, syncFromDisk } from './file-system'
+import { toggleTheme } from './theme'
+import { installPrint } from './export'
 
 // Welcome content for first-time users
 const welcomeContent = `# Markdown Editor
@@ -112,8 +114,9 @@ function init() {
     parent: editorElement,
     initialContent,
     onChange: (content) => {
-      // Auto-save content with debounce
+      // Auto-save content with debounce; and to the linked file, if any
       saveContent(content)
+      autosave(content)
     },
     onStateChange: (cursorPos, scrollTop) => {
       // Auto-save state with debounce
@@ -153,6 +156,16 @@ function init() {
     }
   })
 
+  // Linked file: re-link after reload; pick up edits made elsewhere on focus
+  restoreLink(windowId)
+  window.addEventListener('focus', () => syncFromDisk(getContent(view), (text) => setContent(view, text)))
+
+  // Print / Save as PDF renders the whole document as the editor shows it
+  installPrint(() => view.state)
+
+  // Theme button
+  document.getElementById('btn-theme')?.addEventListener('click', () => { toggleTheme(view); view.focus() })
+
   // Focus the editor
   view.focus()
 
```

### Phase 4 — export

**4a. `src/hanging-indent.ts`** (export the indent function so export reuses it):

```diff
diff --git a/src/hanging-indent.ts b/src/hanging-indent.ts
index f6c672d..79e8d6a 100644
--- a/src/hanging-indent.ts
+++ b/src/hanging-indent.ts
@@ -3,7 +3,7 @@
 import { EditorView, ViewPlugin, ViewUpdate, Decoration, DecorationSet } from '@codemirror/view'
 import { RangeSetBuilder } from '@codemirror/state'
 
-function getIndentWidth(lineText: string): number {
+export function indentWidth(lineText: string): number {
   // Count leading whitespace
   let spaces = 0
   for (const ch of lineText) {
@@ -42,7 +42,7 @@ function buildDecorations(view: EditorView): DecorationSet {
   for (const { from, to } of view.visibleRanges) {
     for (let pos = from; pos <= to; ) {
       const line = view.state.doc.lineAt(pos)
-      const indentChars = getIndentWidth(line.text)
+      const indentChars = indentWidth(line.text)
 
       if (indentChars > 0) {
         builder.add(line.from, line.from, Decoration.line({
```

**4b. Create `src/export.ts`:**

```ts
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
```

Printing needs no shortcut of our own. ⌘P, File › Print and "Save as PDF" all fire `beforeprint`, which fills `#print-root` with the whole document (the editor only renders what is on screen, so printing the editor itself would lose everything off-screen). The print CSS from 2c hides the editor and shows the root.

### Phase 5 — linked file and autosave

**Replace `src/file-system.ts` entirely:**

```ts
// Thot — files. Open, Save As, new window, share, and the linked file:
// where the browser allows it (Chromium: Chrome, Edge, Arc, Brave), a file
// opened or saved here stays linked and every edit autosaves back to it.
// Safari and Firefox have no write-back API; there Open reads, Save As
// downloads, exactly as before.

type Handle = FileSystemFileHandle & {
  queryPermission(o: { mode: 'readwrite' }): Promise<PermissionState>
  requestPermission(o: { mode: 'readwrite' }): Promise<PermissionState>
  createWritable(): Promise<{ write(d: string): Promise<void>; close(): Promise<void> }>
}

export const canLink = 'showSaveFilePicker' in window
const AUTOSAVE_MS = 1000
const types = [{ description: 'Markdown', accept: { 'text/markdown': ['.md', '.markdown', '.txt'] } }]

let handle: Handle | null = null
let diskStamp = 0          // lastModified of the file as we last read or wrote it
let written = ''           // content as we last read or wrote it
let timer = 0
let windowId = 'main'

export const linkedName = () => handle?.name ?? null
const title = (dirty: boolean) => { if (handle) document.title = (dirty ? '• ' : '') + handle.name }

// ── Remember the link across reloads (handles are storable in IndexedDB) ──
const db = () => new Promise<IDBDatabase>((ok, fail) => {
  const r = indexedDB.open('thot', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('handles')
  r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error)
})
async function store(h: Handle | null) {
  const tx = (await db()).transaction('handles', 'readwrite').objectStore('handles')
  h ? tx.put(h, windowId) : tx.delete(windowId)
}
/** Re-link this window's file after a reload. Returns its name, if any. */
export async function restoreLink(id: string): Promise<string | null> {
  windowId = id
  if (!canLink) return null
  const r = (await db()).transaction('handles').objectStore('handles').get(id)
  const h = await new Promise<Handle | undefined>((ok) => { r.onsuccess = () => ok(r.result) })
  if (!h) return null
  handle = h
  const file = await h.getFile().catch(() => null)
  if (!file) { await unlink(); return null }
  diskStamp = file.lastModified
  written = await file.text()
  title(false)
  return h.name
}

async function link(h: Handle, content: string, stamp: number) {
  handle = h; written = content; diskStamp = stamp
  title(false)
  await store(h)
}
export async function unlink() { handle = null; await store(null) }

async function write(content: string): Promise<boolean> {
  if (!handle) return false
  if (await handle.queryPermission({ mode: 'readwrite' }) !== 'granted' &&
      await handle.requestPermission({ mode: 'readwrite' }) !== 'granted') return false
  const disk = await handle.getFile()
  if (disk.lastModified !== diskStamp && !confirm(
    `${handle.name} changed on disk since Thot last saved it.\n\nOK: overwrite it with this version.\nCancel: stop autosaving to it (your text stays here).`)) {
    await unlink(); document.title = 'Thot'; return false
  }
  const w = await handle.createWritable()
  await w.write(content); await w.close()
  written = content
  diskStamp = (await handle.getFile()).lastModified
  title(false)
  return true
}

/** Called on every edit: debounced write-back to the linked file. */
export function autosave(content: string) {
  if (!handle) return
  title(content !== written)
  clearTimeout(timer)
  timer = window.setTimeout(() => write(content), AUTOSAVE_MS)
}
/** ⌘S: write now. */
export function saveNow(content: string) { clearTimeout(timer); return write(content) }

/**
 * When Thot regains focus, pick up edits made elsewhere (an IDE, an agent):
 * if the file changed on disk and there are no unsaved edits here, load it.
 */
export async function syncFromDisk(current: string, load: (text: string) => void) {
  if (!handle || current !== written) return
  const disk = await handle.getFile().catch(() => null)
  if (!disk || disk.lastModified === diskStamp) return
  const text = await disk.text()
  written = text; diskStamp = disk.lastModified
  load(text)
}

export async function openFile(setContent: (content: string) => void): Promise<void> {
  try {
    if (canLink) {
      const [h] = await (window as any).showOpenFilePicker({ types, excludeAcceptAllOption: false, multiple: false }) as Handle[]
      const file = await h.getFile()
      const content = await file.text()
      await link(h, content, file.lastModified)
      setContent(content)
      h.requestPermission({ mode: 'readwrite' })   // ask now, while the click still counts
      return
    }
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.md,.markdown,.txt' })
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      setContent(await file.text())
      document.title = file.name
    }
    input.click()
  } catch (err) {
    if ((err as Error).name !== 'AbortError') console.error('Error opening file:', err)
  }
}

export async function saveFileAs(content: string): Promise<void> {
  const suggestedName = handle?.name ?? 'thots.md'
  try {
    if (canLink) {
      const h = await (window as any).showSaveFilePicker({ suggestedName, types }) as Handle
      await link(h, '', 0)
      diskStamp = (await h.getFile()).lastModified
      await write(content)
      return
    }
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([content], { type: 'text/markdown' })), download: suggestedName,
    })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 0)
  } catch (err) {
    if ((err as Error).name !== 'AbortError') console.error('Error saving file:', err)
  }
}

export function newWindow() {
  const url = new URL(window.location.href)
  // A temporary, isolated scratchpad so it never collides with 'main'
  url.searchParams.set('id', 'temp-' + Math.random().toString(36).substring(2, 8))
  window.open(url.href, '_blank', 'noopener,noreferrer')
}

export async function shareDocument(content: string): Promise<void> {
  if (!navigator.share) return alert('Sharing is not supported on this browser.')
  try {
    const title = content.match(/^#{1,6}\s+(.+)$/m)?.[1] ?? 'Thot Note'
    await navigator.share({ title, text: content })
  } catch (err) {
    if ((err as Error).name !== 'AbortError') console.error('Error sharing:', err)
  }
}
```

Behavior, every path:

| Situation | Chromium | Safari / Firefox |
| --- | --- | --- |
| ⌘O | Picker; file content loads; window is linked; write permission asked immediately | File input; content loads; not linked (as today) |
| Typing while linked | Title shows `• name`; 1s after the last keystroke the file is written; title drops the dot | n/a |
| ⌘S while linked | localStorage save + immediate file write | localStorage save (as today) |
| ⌘⇧S | Save picker; new file written and linked | Download (as today) |
| File changed on disk, no unsaved edits here, Thot regains focus | Disk version loads silently (an agent or IDE edited it) | n/a |
| File changed on disk AND edits here | On next write: confirm. OK overwrites; Cancel unlinks, text stays | n/a |
| Reload | Link restored from IndexedDB; first write may show Chrome's one-time "allow editing" prompt | n/a |
| File deleted or moved | Unlinks on reload | n/a |
| localStorage | Still saves every edit (the safety net) | Same |

### Verification

1. `npx tsc --noEmit` and `npm run build`: no errors.
2. Run the probe in § Evidence against `npm run preview`. Every row must match the expected column.
3. Push the branch, merge the PR into `dev`, and check `dev.thots.august.style` in Chrome and Safari:
   - Welcome document: headings orange, bullets gold with aqua text, numbers coral with pink text, `[x]` steel, code block colored.
   - Theme button and ⌘⇧L flip light/dark; reload keeps the choice; with no choice made, changing the OS appearance flips the app.
   - ⌘P → Save as PDF: the whole document, every page, as the editor shows it.
   - ⌘⇧E downloads an `.html` that opens looking like the editor.
   - Chrome only: ⌘O a scratch `.md`, type, wait 1s, check the file on disk; edit it in another app, refocus Thot, see the change.
   - DevTools Application: no service worker (unchanged guarantee).
4. Typing in a 100K-line document stays smooth (§ Evidence has the method).

### Rollback

Each phase is its own commits; `git revert` the PR's merge commit on `dev` to return to today's behavior. No data migrates: localStorage keys are unchanged; the only new storage is the `thot` IndexedDB database (linked-file handles) and the `thot-theme` localStorage key, both safe to leave behind.

### After merge — documentation (same PR)

Update `THOT_APP.md`: Architecture Overview box (walker + token style, no six layers); § The Highlighting System → replace "six layers" with the substrate as built; Key Module Files (new modules, `highlight-tags.ts` gone, `scopes.ts` no longer dead code); Design System § Color Scheme → "light + dark, `palette.ts`"; Common Pitfalls → remove items 2–4 (fixed) and add Pitfalls 1–6 below; localStorage/keyboard tables (⌘⇧E, ⌘⇧L, `thot-theme`, IndexedDB `thot`). Tick the three wave-1 items in `FEATURES.md`.

---

## Decisions made (and why)

1. **Fold by priority, tree depth only as tie-break.** Pure depth ("inner wins") breaks Sean's rule that strikethrough outranks bold even when bold is the inner node (`~~**x**~~`). Pure priority breaks nested emphasis. Priority first, depth second satisfies both, and it is what he wrote.
2. **One flat, non-overlapping span per run, with an inline `style`.** CodeMirror's merge order for overlapping marks from different sources is undocumented (flagged open in TARGETING_PRIOR_ART § 3.3); flattening makes the result independent of it. Colors are `var(--thot-<hue>)`, so a theme switch swaps variables and repaints nothing. Decorations are cached per style string.
3. **Scope-table changes from the draft.** Marks sit one point above their parent instead of a 100+ band, so `~~**x**~~` strikes its `**` too (Sean: strike blends over everything). `combo.boldStrike` and `combo.italicStrike` are dropped: they paint struck bold yellow, but Sean's verbatim BLEND rule says struck bold takes "the new color". `combo.boldItalic` and `combo.codeLink` stay. The draft's `auto.*` rows (prose mode) and `token.*` rows (code tokens, now `theme.ts`) are removed from this file; git history keeps them, and prose mode adds its own rows when it is built. `misc.*` rows are new: they cover nodes the old HighlightStyle colored and the draft forgot (escapes, entities, emoji, comments, hard breaks).
4. **Visual parity first.** Every dark color, weight and style matches what ships today, except the four bug fixes. Heading font sizes stay `inherit` (the draft proposed 1.15em/1.05em); that is a taste call for the settings panel, not a side effect of a rebuild Sean must QA by eye.
5. **Front matter via `@codemirror/lang-yaml`'s `yamlFrontmatter`.** It only applies when the document starts with `---`, so ordinary dividers are untouched. A `---` under a paragraph is still a setext H2 (CommonMark), which is correct.
6. **Light palette derived, not designed.** Each dark hue keeps its OKLCH hue, lightness is lowered until it reaches ≥ 4.6:1 on `#FAF9F6` (WCAG AA is 4.5:1), chroma capped at 0.2. That gives an accessible, family-resemblant starting point. Known weak spots for Sean's pass: yellow (bold) and orange (headings) land close together; peach was hand-picked at `#B25634` (OKLCH hue 40, 4.7:1) because the derived value was identical to orange. The light gutter (line numbers) is 2.9:1, muted on purpose like the dark one (3.7:1). Separately, four *dark* colors already miss AA today (slate 3.7, magenta 3.6, indigo 4.1, steel 4.2); unchanged here, worth knowing.
7. **Theme choice.** System preference until the user toggles; after that the explicit choice sticks (`thot-theme`). A "back to system" option belongs in the settings panel.
8. **Print uses the current theme** ("as the editor looks"). `print-color-adjust: exact` keeps dark backgrounds; light is the paper-friendly choice. Clean-prose mode (markers stripped, Sean's original PDF spec) is deferred to the settings-panel build where the option has a home.
9. **No export button yet.** Export lives on ⌘⇧E and the browser's Print. A visible menu is build-2 settings-panel territory; until then iPad users without a keyboard can still use Share.
10. **Exported HTML does not embed fonts.** Embedding nine JetBrains Mono weights adds ~1 MB per file. The stack falls back to an installed JetBrains Mono, then the system monospace.

## Pitfalls — things that look wrong but are intentional

1. **Extension order** `language, highlighter, tokenHighlighting` is load-bearing (precedence decides nesting with token spans).
2. **Two skip checks in the walker** (`handedOff` names and foreign `languageDataProp`). Embedded code surfaces both ways; removing either one paints markdown colors over code or YAML (both regressions were hit while prototyping).
3. **The plugin also rebuilds when the syntax tree changes**, not just on edits: long documents finish parsing in the background, and without that check the newly parsed region stays unhighlighted. Today's sidecar plugin has this bug.
4. **Inline `style` attributes, not classes**, on markdown spans. Deliberate (Decision 2).
5. **`tokenHighlighting` mounts the style module itself.** `syntaxHighlighting()` only mounts CSS for a `HighlightStyle`; our scoped wrapper is a plain `Highlighter`, so `EditorView.styleModule.of(tokenStyle.module!)` is required.
6. **`t.meta` is deliberately not in the token table.** The front matter `---` lines carry it, and coloring it would override the purple.
7. **localStorage still saves every edit when a file is linked.** It is the safety net, not a leftover.

## Guesses (unverified, marked so)

- **Shortcut collisions.** ⌘⇧L and ⌘⇧E were tested in headless Chromium only. Safari binds ⌘⇧L to "Show Sidebar" in some versions; CodeMirror handles the key first while the editor has focus, but if Safari wins on Sean's machine, rebind to ⌘⇧D in `editor.ts`.
- **File permission prompts.** The picker and permission flow cannot be driven headless; the linked-file code is type-checked and follows Chrome's documented API, but its first real run is Sean's staging test. The one-time "allow editing" prompt after a reload is expected Chrome behavior (it offers "Allow on every visit").
- **Print in Safari.** `beforeprint` and print CSS were verified with Chromium's PDF output. Safari supports both; its page margins and dark-background printing are unverified.

---

## Evidence (2026-12-07, Chromium via Playwright, `npm run preview`)

**Computed styles** of a test document covering every scope (dark theme; light matches with the light hues):

| Text | Expected | Measured |
| --- | --- | --- |
| `**bold**` | yellow 800 | rgb(255,216,102) 800 |
| `*italic*` | magenta 800 italic | rgb(191,67,127) 800 italic |
| `*this*` inside `**…**` | yellow 800 italic (nested emphasis fixed) | rgb(255,216,102) 800 italic |
| `~~struck~~` | slate 100 line-through | rgb(98,114,164) 100 line-through |
| `~~**struck bold**~~` | slate 800 line-through (BLEND) | rgb(98,114,164) 800 line-through |
| `` `inline code` `` | red | rgb(243,77,62) 500 |
| ``[`code link`](…)`` | red 700 | rgb(243,77,62) 700 |
| `- bullet one` text | aqua | rgb(138,238,251) |
| nested `1.` text | pink | rgb(248,165,194) |
| `[x]` | steel (fixed) | rgb(90,125,184) |
| JS `greeting` in a fence | yellow (token) | rgb(255,216,102) |
| `<!-- comment -->` | slate 100 italic | rgb(98,114,164) 100 italic |
| front matter value | purple | rgb(189,147,249) |
| paragraph after `---` | foreground | rgb(230,230,230) |

No console errors in either theme. The theme button flips `data-theme`, persists across reload, and updates `<meta name=theme-color>`. ⌘⇧E downloads an HTML file that renders identically (code tokens included). Print-to-PDF rendered the full document in color.

**Performance**, 95,700-line document, typing 41 characters at the end then scrolling 60,000px, long tasks (>50ms) recorded: today's `dev` build 31 long tasks, 5.2s; this build 11 long tasks, 3.0s. The remaining ~100ms tasks are CodeMirror's background parser, present in both. List Enter behavior was compared key-for-key against `dev`: identical.

**Probe**: save both files in an empty folder outside the repo, run `npm run preview` (port 4173), then `node check.mjs`. It prints computed styles per theme and writes `dark.png`, `light.png` and `print.pdf`.

`sample.md`:

````markdown
---
title: Sample
tags: [a, b]
---
# Heading One with **bold**
## Heading Two

Plain **bold** and *italic* and **Like *this* line** and ***both***.
~~struck~~ and ~~**struck bold**~~ and `inline code` and [`code link`](https://x.io).
A [link](https://example.com "title") and <https://auto.link> and \*escaped\* &amp; :smile:.

- bullet one
- bullet **two**
  1. nested number
- [ ] open task
- [x] done task

1. First
2. Second

> quote with **bold**

| A | B |
|---|---|
| 1 | `2` |

```js
const greeting = "hi" // comment
```

    indented code

<!-- html comment -->
<div class="x">html block</div>

---
Lazy paragraph after a rule.
````

`check.mjs`:

```js
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright')
import { readFileSync } from 'fs'
const sample = readFileSync('./sample.md', 'utf8')
const b = await chromium.launch()
for (const scheme of ['dark', 'light']) {
  const p = await b.newPage({ viewport: { width: 900, height: 1100 }, colorScheme: scheme })
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()))
  await p.addInitScript(s => { localStorage.setItem('thot:content:main', s) }, sample)
  await p.goto('http://localhost:4173/?id=main'); await p.waitForTimeout(800)
  await p.screenshot({ path: `./${scheme}.png` })
  const probe = await p.evaluate(() => {
    const out = {}
    const want = ['bold', 'italic', 'this', 'both', 'struck', 'struck bold', 'inline code', 'code link', 'link', 'bullet one', 'nested number', 'open task', '[x]', 'First', 'quote with ', 'Sample', 'greeting', 'Lazy paragraph after a rule.', 'html block', 'html comment']
    const walker = document.createTreeWalker(document.querySelector('.cm-content'), NodeFilter.SHOW_TEXT)
    let n; while ((n = walker.nextNode())) {
      const t = n.textContent.trim(); for (const w of want) if (!out[w] && t.includes(w)) {
        const cs = getComputedStyle(n.parentElement); out[w] = `${cs.color} ${cs.fontWeight} ${cs.fontStyle} ${cs.textDecorationLine}`
      }
    }
    return out
  })
  console.log(scheme, JSON.stringify(probe, null, 1), errs)
  if (scheme === 'light') {
    await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')))
    await p.pdf({ path: './print.pdf', format: 'Letter', printBackground: true })
  }
}
await b.close()
```

---

## Later — direction only

- **Build 2, settings panel**: scope rows → a list with `displayName`, swatch, and the live example window (THOT_APP F&E § Preferences); per-scope color override = `scope.style.color` accepts a hex; theme incl. "System"; print mode (as-shown / clean prose); export menu for touch devices.
- **Rule targeting + prose mode**: a prose analyzer emits typed spans the same `collect()` folds (producer/selector split, TARGETING_PRIOR_ART synthesis item 8).
- **textMateRules import**: JSONC → mapping table → scope rows with a report.
- **Hanging indent** still has its own regexes; fold it into the walker's line output when lists are touched next.
- **Sticky heading stack, counter/status bar, IDE-parity picks, list quirk 2.**

## Cross-references

- Architecture, pitfalls, F&E spec → `assets/docs/THOT_APP.md`
- What this is for → `assets/docs/GOALS.md`
- Architecture research → `assets/docs/research/1_DEEP/highlighter-architecture/`
- Filenames, versioning → agent-protocol `protocol/DIRECTORY_PROTOCOL.md`
- Branching, deploys → agent-protocol `protocol/GIT_AND_DEPLOY.md`
