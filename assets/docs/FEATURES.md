# Thot — Feature Pick-List

**Created**: 2026-08-12 **Status**: Living. This is deliberately a SHORT pick-list, not a plan: at each build-planning session we scan it and choose what's in and what waits. Deep specs live in `THOT_APP.md` § Functionality & Experience Specification and the research tree; nothing here is planned deeper until it's picked. Waves are loose groupings, not promises.

---

## Build 2 candidates (proposed 2026-12-08, v6.1.0) — one batch, through the full gate

Intake ledger `thot-archive:intake/2026-12-08/LEDGER.md`; IDs cite its rows. Proposed, not yet planned.

  - [ ] **Search panel** (`@codemirror/search`): Cmd/Ctrl-F today falls to browser find, which only sees drawn lines — RM-28, PU-08, PU-09, PU-38
  - [ ] **Closing code fence types plain backticks** inside an open fenced block; opening fence keeps auto-close — RM-22..24
  - [ ] **`~` pairs only on a selection or the second `~` of `~~`** — RM-25
  - [ ] **Mid-line Tab inserts spaces to the next stop**; default 2, width setting, real-tab toggle — PU-10..12
  - [ ] **Numbered-list color after a nested list** (verify on staging first) — PU-39
  - [ ] **Save indicator + restart data-loss check** — PU-62..64
  - [ ] **List quirk 2** (from Wave 1 above)
  - [ ] **Settings panel v1, settings-up** (Frontend Design phase with Sean): scope colors with live example, marker rows unlocked (`userCustomizable`), theme incl. back-to-system, tab, spellcheck, autocorrect toggle (code-aware capitals, undo by ⌘Z/Delete, no well→we'll), default file-name pattern, heading sizes — RM-35..37, PU-11..17, PU-58..61, JB-40, JB-41, JB-49
  - [ ] **Light palette pass** (Sean's eye) — v6.0.1 Decision 6

## Wave 1 — true IDE markdown experience (the imminent build)

  - [x] **Highlighting rebuild**: single tree-walk ViewPlugin + flat scope table (`src/scopes.ts` wired in), tree-nesting priority, BLEND/FULL semantics, colors single-sourced — fixes nested emphasis, checked-`[x]`, tight-list colors, frontmatter mis-tagging
  - [ ] **Rule targeting system**: the human-describable rule model ("periods at end of sentences bright blue") — design session after `TARGETING_PRIOR_ART.md` research lands; prose-mode (B2: regex + lexicon) rides the same table
  - [ ] **textMateRules import**: consume Sean's VS Code JSON(C) (verbatim if possible — see research); his 45-rule config is the acceptance test
  - [x] **Light theme + theme toggle** (system-preference aware; dark stays first-class)
  - [x] **Save/export from production**: Save As kept; export HTML; print-to-PDF simple mode (as-the-editor-looks; clean-prose mode → settings panel); linked-file autosave (Chromium)
  - [ ] **Sticky heading stack** (spec locked, was v4.2.0 — the flagship parity feature)
  - [ ] **Word/char/token counter + status bar** (spec'd; token count via tokenizer WASM)
  - [ ] **IDE-parity picks from research** (choose from `research/1_DEEP/ide-feature-parity/`): outline/TOC pane, folding (headings/lists — pairs with the spec'd gutter collapse affordance), markdown-marker wrap-on-selection (`*`→`**` promotion), list auto-renumbering, table formatting, search/replace UI, checkbox click-toggling
  - [ ] **List quirk 2 fix** (manual blank lines propagating) — likely falls out of parity work on list continuation
  - [ ] **PWA-ectomy verification** (shipped at migration; verify sw.js kill works at cutover)

## Wave 2 — Word-users, toolbar, macOS shell, first AI

  - [ ] **Floating toolbar** (Sean's outline in THOT_APP.md F&E spec — circular button, drag, layer-1, context menus, classic-toolbar checkbox); same across shells
  - [ ] **Visual/dual mode**: `Decoration.replace` notation hiding, selection tooltip formatting menu, auto-detect prose signals — needs Sean's FORMATTING_UX fill-in first
  - [ ] **'Outline mode'** (traditional outlines: I./A./1./(a) with hanging alignment — effortless)
  - [ ] **macOS shell** (Capacitor+Swift plan locked): robust notes-app UX, organizing/drill-down, native spellcheck/autocorrect swap
  - [ ] **AI naming/organizing** (Dia-style auto-titling, doc templates, auto-archiving/versioning)
  - [ ] **Agent SDK "Connect your Claude account"** (persistent host; re-verify policy at build)
  - [ ] **Declarative customization via AI** ("make headings blue" → validated config diff; `@config` handle)
  - [ ] **Preferences UI** (scope colors w/ live example window, autocorrect rules list, context-menu additions)
  - [ ] **Custom highlight delimiters** (`•this•`, `-this-`, `+this+` as user scopes)

## Wave 3 — collaboration, accounts, more shells

  - [ ] **Live collab with Claude in the document** (Google-Docs-with-Claude; the subscription centerpiece)
  - [ ] **Team collab**: presence, comments, track changes / suggestion mode
  - [ ] **Accounts**: passkey-first (non-negotiable), account-less local mode stays; provider fork pending (Clerk vs Supabase — FORKS doc)
  - [ ] **Cross-device sync** (research bucket not started)
  - [ ] **Live markdown ↔ rich-text toggle per user** (same doc, per-viewer mode)
  - [ ] **MCP access to documents** (work with Thot docs from any MCP client, alongside the SDK path)
  - [ ] **iPadOS + iOS shells** (Pencil later; WatchOS ideas parked in `thot:docs/archive/resources/SWIFTUI.md`)
  - [ ] **File backends**: GitHub repo mounting / login-linked file editing (claude.ai/code-style), Google/Apple save targets — Sean's Web App notes in `thot:docs/archive/v5_0/v5_0_1_NOTES.md`
  - [ ] **Tab auto-completion in prose** (MUST-HAVE per Sean; cost-gated, ties to monetization)
  - [ ] **Columns + sticky-notes layout** (awaits COLUMNS_LAYOUT prose)
  - [ ] **Widgets / Live Activities / Dynamic Island quick-jot; WatchOS voice notes** (native-shell extras)

## Parked / anti-goals

  - **Split preview pane** — anti-goal, permanently (source-is-the-view); absorb preview value into the source view instead
  - **PWA install affordances** — removed, stays removed until real native shells
  - **Dynamic multi-window sync** — explicitly rejected by Sean
  - **Own markdown parser** — rejected by research (no user benefit; moat is the product layer)

## Deferred research buckets (deliberate)

`ai-features/`, `collab-for-markdown/`, `sync-and-cross-device/` are seeded but not started — they open with wave-2/3 planning, not before.
