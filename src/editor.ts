// Thot - CodeMirror Editor Setup
import { EditorView, keymap, lineNumbers, highlightActiveLineGutter, highlightSpecialChars, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightActiveLine } from '@codemirror/view'
import { EditorState, Compartment } from '@codemirror/state'
import { closeBrackets } from '@codemirror/autocomplete'
import { syntaxTree, bracketMatching, indentOnInput } from '@codemirror/language'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { language } from './language'
import { highlighter } from './highlighter'
import { themeExtension, tokenHighlighting, toggleTheme } from './theme'
import { hangingIndentPlugin } from './hanging-indent'
import { forceSave } from './persistence'
import { openFile, saveFileAs, newWindow, saveNow, linkedName } from './file-system'
import { exportHTML } from './export'
import { pastePlainText } from './paste-handler'
import { interactiveLinks } from './click-handlers'

export interface EditorConfig {
  parent: HTMLElement
  initialContent?: string
  onChange?: (content: string) => void
  onStateChange?: (cursorPos: number, scrollTop: number) => void
}

export const spellcheckCompartment = new Compartment()

export function createEditor(config: EditorConfig): EditorView {
  const { parent, initialContent = '', onChange, onStateChange } = config
  const isSpellcheckEnabled = localStorage.getItem('thot-spellcheck') !== 'false'

  const updateListener = EditorView.updateListener.of((update) => {
    // Content changes
    if (update.docChanged && onChange) {
      onChange(update.state.doc.toString())
    }

    // Cursor or scroll changes
    if (onStateChange && (update.selectionSet || update.geometryChanged || update.viewportChanged)) {
      const cursorPos = update.state.selection.main.head
      const scrollTop = update.view.scrollDOM.scrollTop
      onStateChange(cursorPos, scrollTop)
    }
  })

  const state = EditorState.create({
    doc: initialContent,
    extensions: [
      // Line numbers and gutter
      lineNumbers(),
      highlightActiveLineGutter(),

      spellcheckCompartment.of(EditorView.contentAttributes.of({
        spellcheck: isSpellcheckEnabled ? "true" : "false",
      })),

      // Basic editor features
      highlightSpecialChars(),
      history(),
      drawSelection(),
      dropCursor(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      pastePlainText,
      interactiveLinks(),
      EditorState.languageData.of(() => [{
        closeBrackets: { brackets: ['(', '[', '{', "'", '"', '`', '*', '_', '~', '<'] }
      }]),
      rectangularSelection(),
      crosshairCursor(),
      highlightActiveLine(),

      // Hanging indent (line decorations — lowest priority)
      hangingIndentPlugin,

      // Markdown (+ front matter) and its highlighting: scope-table walker for
      // markdown, token colors for embedded languages
      language,
      highlighter,
      tokenHighlighting,

      // Keybindings
      keymap.of([
        // Empty-list-item exit: Enter on a bare bullet/number marker strips
        // the marker and leaves a plain line below, exiting the list.
        // Non-empty list items fall through to default Enter behavior.
        {
          key: 'Enter',
          run: (view: EditorView) => {
            const { state } = view
            const { head } = state.selection.main
            const line = state.doc.lineAt(head)
            const tree = syntaxTree(state)

            let node = tree.resolveInner(head, -1)
            while (node) {
              if (node.name === 'ListItem') {
                const itemText = state.doc.sliceString(line.from, line.to).trim()
                if (/^[-*+]\s*$|^\d+\.\s*$/.test(itemText)) {
                  view.dispatch({
                    changes: { from: line.from, to: line.to, insert: '' },
                  })
                  return true
                }
                break
              }
              const parent: any = (node as any).parent
              if (!parent) break
              node = parent
            }

            return false
          },
        },
        // CMD+S intercept — prevent browser save dialog, trigger forceSave
        {
          key: 'Mod-s',
          run: (view: EditorView) => {
            forceSave(view.state.doc.toString())
            saveNow(view.state.doc.toString())
            return true
          },
        },
        // CMD+Shift+S — Save As
        {
          key: 'Mod-Shift-s',
          run: (view: EditorView) => {
            saveFileAs(view.state.doc.toString())
            return true
          },
        },
        // CMD+O — Open File
        {
          key: 'Mod-o',
          run: (view: EditorView) => {
            openFile((content) => {
              view.dispatch({
                changes: { from: 0, to: view.state.doc.length, insert: content }
              })
            })
            return true
          }
        },
        // CMD+Shift+E — Export HTML (as the editor looks)
        {
          key: 'Mod-Shift-e',
          run: (view: EditorView) => {
            exportHTML(view.state, linkedName() ?? 'thots.md')
            return true
          }
        },
        // CMD+Shift+L — Toggle light / dark
        {
          key: 'Mod-Shift-l',
          run: (view: EditorView) => {
            toggleTheme(view)
            return true
          }
        },
        // CMD+N — New Window
        {
          key: 'Mod-n',
          run: () => {
            newWindow()
            return true
          }
        },
        // CMD+Shift+C — Toggle Spellcheck
        {
          key: 'Mod-Shift-c',
          run: (view: EditorView) => {
            const current = localStorage.getItem('thot-spellcheck') !== 'false'
            const newState = !current
            localStorage.setItem('thot-spellcheck', String(newState))
            view.dispatch({
              effects: spellcheckCompartment.reconfigure(EditorView.contentAttributes.of({
                spellcheck: newState ? "true" : "false"
              }))
            })
            return true
          }
        },
        ...defaultKeymap,
        ...historyKeymap,
        indentWithTab
      ]),

      // Line wrapping at window edge
      EditorView.lineWrapping,

      // Editor chrome + light/dark switching
      themeExtension(() => view),

      // Change listener
      updateListener
    ]
  })

  const view = new EditorView({
    state,
    parent
  })

  return view
}

export function getContent(view: EditorView): string {
  return view.state.doc.toString()
}

export function setContent(view: EditorView, content: string): void {
  view.dispatch({
    changes: {
      from: 0,
      to: view.state.doc.length,
      insert: content
    }
  })
}

export function getCursorPos(view: EditorView): number {
  return view.state.selection.main.head
}

export function setCursorPos(view: EditorView, pos: number): void {
  // Clamp position to valid range
  const maxPos = view.state.doc.length
  const safePos = Math.min(Math.max(0, pos), maxPos)

  view.dispatch({
    selection: { anchor: safePos, head: safePos },
    scrollIntoView: true
  })
}

export function getScrollTop(view: EditorView): number {
  return view.scrollDOM.scrollTop
}

export function setScrollTop(view: EditorView, scrollTop: number): void {
  view.scrollDOM.scrollTop = scrollTop
}
