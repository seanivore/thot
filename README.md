# Thot (codename)

A lightweight markdown editor where the source text is the interface. IDE-style semantic highlighting styles the markdown itself, so there is no preview pane.

  - **Try it**: [product.august.style/markdown-editor/prototype](https://product.august.style/markdown-editor/prototype)
  - **Status**: v6.0.0. The feature set is v4.1.0's, which Sean uses daily. Desktop browsers first; the mobile gaps are listed in the architecture doc.

## What's Notable

  - **Built on CodeMirror 6 and Lezer, with no framework.** Every runtime dependency is a CodeMirror or Lezer package.
  - **Highlighting that knows context.** `src/editor.ts` explains in code why Lezer's `ruleNodeProp.combine()` blocks context-dependent `styleTags` overrides. It works around them with a stack-based tree walk that tracks list context through enter and leave callbacks, and decorates only the visible ranges.
  - **Five custom highlight tags** (`src/highlight-tags.ts`) and a designed priority hierarchy: headings, bold, italic, code, lists, and quotes each read differently, with markers colored apart from content.
  - **A diagnosis worth keeping.** The inert `DocumentMeta` line in `src/editor.ts` records a finding: `@lezer/markdown` never emits that tag, and the bug it was meant to fix was a Setext heading.
  - **Writing-first behaviors.** Autocorrect and auto-capitalization, paste as plain text with smart-quote normalization, hanging indent on wrapped lines, ⌘-click links and anchor jumps, and Enter on an empty bullet exits the list.
  - **Zero-friction saving.** The draft autosaves to the browser and restores the cursor and scroll. ⌘O and ⌘S open and save real `.md` files.
  - **Browser-first on purpose.** v6 removed the installable PWA. `public/sw.js` is a self-destroying service worker that frees copies installed by older versions.

## Run It

```bash
git clone https://github.com/seanivore/thot.git
cd thot
npm ci
npm run dev
```

Then open the local URL Vite prints. `npm run build` type-checks and builds to `dist/`.

## Documentation

| Document                                          | What it is                                   |
| ------------------------------------------------- | -------------------------------------------- |
| [Architecture](assets/docs/THOT_APP.md)           | Technical reference and the experience spec  |
| [Goals](assets/docs/GOALS.md)                     | What the project is for                      |
| [Features](assets/docs/FEATURES.md)               | The planned feature waves                    |
| [Research](assets/docs/research/README.md)        | IDE parity, highlighting, and the market     |

## History

This repo holds the whole history. Releases v2.1.4 to v4.1.0 are tagged, and the planning docs for v1–v5 are in the history at tag `v4.1.0` under `docs/`. The current tree is the v6.0.0 reset: the same editor source, the PWA removed, and the documentation rewritten. Day-to-day work happens in a private working repo, and this one is refreshed from it.

## Name

"Thot" is a codename. The product name hasn't been chosen.

## License

MIT. See [LICENSE](LICENSE).
