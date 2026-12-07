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
