# Thot App Architecture Overview
`thots.august.style` (production) · `dev.thots.august.style` (staging, tracks `dev`)

**Last Updated**: 2026-08-12 **Version**: v6.0.0 **Status**: v4.1.0 feature-set shipped and in daily use; v6.0.0 is the revitalization reset (new repo `thot-app`, current-truth docs, wave-1 build in planning). Nothing between v4.1.0 and v6.0.0 shipped — v5 was a planning cycle, absorbed into this reset.

---

## Executive Summary

  + **Purpose**: this document provides everything a new AI instance needs to understand and work on Thot effectively; it also serves as comprehensive technical documentation
  + **Use**: read this first before making any changes; update it after non-trivial changes ship
  + **The one-sentence product**: *"a 'super lightweight' and 'robust' notepad that is basically like TextEdit, but with IDE-like markdown semantic highlighting"* — source-is-the-view, never a split preview
  + **Archive convention**: `thot:` path prefixes cite the pre-v6 repo at `~/Development/thot` (github.com/seanivore/thot), which is the permanent historical archive. Its planning docs were deliberately NOT copied here — this repo speaks only current truth. The old repo's `docs/archive/images/` holds all reference screenshots (deliberately uncommitted there; cite by path, view from disk)

## Version semantics — read this before trusting any old doc

One continuous version counter for planning rounds and shipped releases alike; versions are internal artifacts, never customer-facing. Shipped git tags in the old repo end at `v4.1.0`. The v5.x numbers were a planning cycle that never shipped. **Pre-v6 docs use "v6.0" to mean a preferences-UI milestone — that meaning is superseded: v6.0.0 now names the whole revitalization** (this repo, this reset, wave 1). The preferences UI is now a feature in `assets/docs/FEATURES.md`, not a version.

---

## How This Doc Relates to IMPLEMENT.md

`THOT_APP.md` is the **living architecture/state doc** — what *is* true right now. The current `vX_Y_Z_IMPLEMENT.md` in `assets/docs/archive/vX_Y/` is the **living roadmap** — what's coming next, in detail. (None exists yet at v6; session 2 drafts `v6_0_1_IMPLEMENT.md` in `assets/docs/archive/v6_0/`.)

  + **THOT_APP.md** holds finalized architecture, the design system, file-structure references, common pitfalls, the Functionality & Experience Specification, and the strategic roadmap *summary* (milestone level only).
  + **`vX_Y_Z_IMPLEMENT.md`** holds the active per-milestone detail. As chunks ship, IMPLEMENT sections condense and the architectural detail migrates here.
  + Conflict rule: current IMPLEMENT beats this doc (this doc was likely not yet updated); this doc beats any *past* IMPLEMENT (those are frozen). See `~/.agents/protocol/DIRECTORY_PROTOCOL.md`.

**Notation convention**: sections describing planned-but-not-shipped work are prefixed **`[spec-only]`**. No prefix = shipped behavior.

---

## Table of Contents

  1. [Project Overview](#project-overview)
  2. [Functionality & Experience Specification](#functionality--experience-specification)
  3. [Strategic Roadmap](#strategic-roadmap)
  4. [Recent Changes](#recent-changes)
  5. [Architecture Explained](#architecture-explained)
  6. [How to Run & Test Locally](#how-to-run--test-locally)
  7. [File Structure & Key Files](#file-structure--key-files)
  8. [Design System & Styling](#design-system--styling)
  9. [Common Pitfalls & Important Notes](#common-pitfalls--important-notes)
  10. [Deployment](#deployment)

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│  index.html — single #editor div + share button; no framework    │
└──────────────────────────────────────────────────────────────────┘
                          ↕
┌──────────────────────────────────────────────────────────────────┐
│  src/main.ts — bootloader                                        │
│  - ?id= param routing (default `main`), legacy-key migration     │
│  - welcome content on first run; cursor/scroll restore           │
│  - beforeunload/visibilitychange force-save; share wiring        │
└──────────────────────────────────────────────────────────────────┘
                          ↕
┌──────────────────────────────────────────────────────────────────┐
│  src/editor.ts — CodeMirror 6 assembly                           │
│  - markdown(GFM) + lang-data lazy code-block languages           │
│  - styleTags overrides + sidecar marker ViewPlugin (see          │
│    Highlighting System — six layers, rebuild pending)            │
│  - custom keymap (Enter list-exit, Mod-s/o/n/Shift-s/Shift-c)    │
└──────────────────────────────────────────────────────────────────┘
                          ↕
┌──────────────────────────────────────────────────────────────────┐
│  Feature extensions (each its own module)                        │
│  - autocorrect.ts (dictionary + capitalization; ghost-bug host)  │
│  - paste-handler.ts · click-handlers.ts · hanging-indent.ts      │
│  - theme.ts + highlight-tags.ts (dark-only palette, cascade)     │
└──────────────────────────────────────────────────────────────────┘
                          ↕
┌──────────────────────────────────────────────────────────────────┐
│  Persistence — localStorage only, zero network calls             │
│  - persistence.ts (content, 500ms) · state.ts (cursor, 250ms)    │
│  - file-system.ts (open / save-as / new-window / share)          │
└──────────────────────────────────────────────────────────────────┘
```

---

## Project Overview

### What This Is

* **A framework-free browser markdown editor where the source text IS the interface, highlighted like an IDE**

  + CodeMirror 6 + Lezer markdown (GFM + subscript/superscript/emoji), language-aware fenced code blocks
  + Single persistent draftpad (`?id=main`, localStorage), CMD+N ephemeral temp pads, open/save-as real `.md` files
  + Zero network calls, zero accounts, zero servers — today the entire app is static files

### The Core Innovation

* **IDE-grade semantic highlighting as a personal, customizable reading aid — for markdown AND plain prose**

  + The scope-table direction (below) makes every highlightable thing a named, prioritized, user-customizable rule
  + The prose-mode direction extends the same system to people who never type `#` — ALL CAPS as emphasis, labels, asides
  + The long game: rules a human can *say* ("periods at end of sentences bright blue — no other periods or decimals") and an AI can translate into config

### Message & Purpose

* **Problem**: markdown became the interchange format of AI-era work, but editing it well still means opening an IDE; prose-first people get no semantic help at all
* **Solution**: a tab you leave open all day that reads like your IDE's markdown at its best, adapts to how you write, and (eventually) has Claude in the document with you

  + User goal 1: edit files outside the IDE with zero capability loss
  + User goal 2: read big documents with less cognitive load, tuned exactly to your eyes

---

## Functionality & Experience Specification

*(The canonical behavior repository — Sean's descriptive UX/UI prose routes HERE, faithfully. Quote or closely paraphrase; the WHY is distilled to `GOALS.md` but the behavior is never thinned here. Every build guide, packet, and design handoff HARVESTS from this section — a surface with prose here can never be called unscoped; what it can lack is an endpoint or envelope, and that is the only valid gap-flag shape. Citations point into the archive repo (`thot:`); the two named scaffolds awaiting Sean's prose are flagged at the end.)*

### Heading Stacking / Sticky Scroll — [spec-only, spec LOCKED, was scheduled v4.2.0]

Sean's narrative, verbatim and in full (`thot:docs/archive/v4_0/processed/FEAT_HEADING_STACK.md`; carried at `thot:docs/archive/v5_0/v5_0_0_IMPLEMENT.md:1142`):

> In every IDE markdown editor I've used, the headings stack at the top of the page as you scroll down through them so then when you peek up, you don't need to scroll up at all to recall what section of the, typically massive, document you're in. I've taken a series of screenshots that depict this as I'm scrolling down a file to illustrate so we're definitely on the same page. The H1 stays at the top the entire time (unless there was another H1 that scrolled up), and the H2 stays just below the H1 until it is replaced with a smooth scroll by the next H2 in the document. The same happens for the H3 and all the other headings. No matter how deep in the hierarchy you are, just looking up shows you the entire flow of steps down and in. Please examine the images closely and confirm you understand the effect I'm describing and the degree of smooth, UX pleasing experience it creates by being convenient and animated perfectly. I'm hoping that might be something we can recreate as well. Not only is it something that the developer users would have come to expect if we're going to be able to entice them to move away from an IDE for markdown editing, but it is also one of those really great features that standard text writers with no markdown understanding have no idea this level of helpful convenience exists as such a norm. It seems like one of those must-haves for that reason, that would set us ahead of other markdown apps that half-assed their user experience.

  + Reference screenshots: `thot:docs/archive/images/markdown-heading-stack-by-h-type-{1..7}.jpg`
  + Locked implementation decisions (all six closed, `thot:…v5_0_0_IMPLEMENT.md:1171-1208`): DOM overlay (not Panel API, not widget decorations); memoized heading array invalidated on docChanged only; continuous translateY scroll-handoff (no discrete swap); wrapped headings show first line only; overlay styled identically to in-document headings on an opaque background; 60fps on 100K-line docs non-negotiable with a named escalation path. Intended look: *"the page merges right into the toolbar"* — the section path reads as part of the app chrome, not a bolted-on widget.

### List Item Behavior — Return/Enter (shipped, with known gaps)

Sean's verbatim spec — *the single most-referenced list-behavior writeup, carried forward intact* (`thot:…v5_0_0_IMPLEMENT.md:662-686`):

> - In various circumstances hitting return at end of list item adds double space
> - In other circumstances it adds single (good) but hitting return again moves list item bullet down a line (bad)
> - In every instance hitting return on the proposed auto next line of a list should remove bullet/number
> - It is unclear why these three behaviors occur in the various instances they do inconsistently
>
> 1. **List item end return adds single space** — Preferred *every instance* behavior. Return after any list item; bullet point or number is initially presented; hit return again and line changes to plain text — the second return makes the bullet point/number disappear and doesn't move the cursor down a line. *EXCEPTION* when it is an ongoing list and cursor is ending a sub-list item.
> 2. **List item end return adds double space** — There is *NO instance* where this should happen. Don't add if it is only one list item and return is ending it; don't add even if there are double spaced lists in the document above.
> 3. **List item end return adds single space, but subsequent return adds double** — There is *NO instance* where this should happen.

Desired model, boiled down: **Enter after content = new bullet. Enter on empty bullet = exit list. Manual blanks don't persist as auto-spacing.** Quirk 1 shipped (custom Enter handler); quirk 2 (manual-blank propagation) remains open, likely entangled with `indentOnInput`.

The sub-list rejoin exception ships and MUST survive any future change (`thot:…v5_0_0_IMPLEMENT.md:715-722`):

> - When creating lists with sub-lists that are each started on next line and a tab in from parent list
> - Hitting return to end a list item sub-list should downgrade hierarchy
> - Each downgrade to parent-lists change the indicator, bullet type or number, to match parent list
> - Behavior is that you are "rejoining" a parent list
> - Each time return demotes through hierarchy until top parent-list
> - Which is when the normal return list-end occurs

### Line Number Column & Gutter (shipped)

Sean's spec, verbatim — digit-responsive spacing (`thot:…v5_0_0_IMPLEMENT.md:792-813`):

> + **Static Spacing** — For 1-digit, 2-digit, 3-digit line count numbers: maintain current width/display/behavior up to 3-digit line count; the spacing is already there to accommodate 3-digit numbers; the same spacing remains for 1-digit and 2-digit numbers.
> + **Adaptive Spacing** — For 3-digit or more line count numbers: each line count digit added after this point should nudge the width the column takes up wider; this should push the text over to make room for all 4-digits and comma to be visible.
> + **Logic Note** — This shift is not a pleasant UX that we'd want to occur regularly. Only when moving from 3-digit (999) to 4-digit (1,000), then 4-digit to 5-digit, etc. forever up higher. These are infrequent UX instances due to the quantity of lines required; acceptably infrequent UX that is preferable to the alternative(s) — alternatives being either keeping a huge margin or text body shifting for every digit-wide count.

And padding, verbatim (`thot:…v5_0_0_IMPLEMENT.md:851-868`):

> + **Left Padding** — The spacing with padding behavior right now is perfect… when the above adaptive behavior occurs, this left padding stays the same… referencing space all the way to the edge of the app container.
> + **Right Padding** — There is currently very little space between line numbers column and text editor column. We should add about as much space as is maintained on the left of the line number column… This space looks empty but upon hover at certain lines, an upside-down carrot v-shape dropdown opener.

That hover affordance is the entry to **Collapsing Range of Lines** — [spec-only] (`thot:…v5_0_0_IMPLEMENT.md:873-878`): *"On desktop, only appears when cursor hovers next to applicable line with range. Lines with range include headings or the list item of a parent-list with any number of sub-lists. Clicking the icon collapses the range, hiding it from view. Icon remains visible only for collapsed ranges."* Reference frames: `thot:docs/archive/images/collapsing-range-of-lines-*.jpg`. Shipped gutter implementation detail lives in § Design System (tokenized `--thot-line-number-width`, `min-width: 25px`, `padding: 0`, `align-content: flex-start`).

### Word / Character / Token Counter — [spec-only]

Sean's full spec, verbatim (`thot:…v5_0_0_IMPLEMENT.md:1059-1066`):

> #### Counter for Words, Characters, Tokens
> * **This is important for my normal use**
>   + It should include: Word count; Character count with spaces (I've never encountered a need for without though if weird to do one and not the other then add both); Token count (probably the most important these days)

Placement prose (`:1076`): *"…we should either just add the functionality and keep it out of the way — or place it on status bar as things stand now. Out of way might look like a menu like 'File' or 'View'. Could just be 'Count'. It would show all four count types at once nicely labeled and separated. Nothing else in that menu. Updates live so anytime User looks it would be accurate. Clicking on any one of the four counts would copy that number."*

Status bar defaults from the idea inbox (`thot:docs/archive/v5_0/v5_0_1_NOTES.md` § Status Bar Defaults): character count with and without spaces; word count that adapts if something is selected; token count with options for different models; line and column count; tab width that doesn't keep resetting itself *"like AntiGravity is right now."*

### Paired Delimiters & Markdown-Marker Wrapping (shipped base; wrap-extension [spec-only])

Sean: *"a feature I use CONSTANTLY and would love it in this update."* Verbatim spec (`thot:…v5_0_0_IMPLEMENT.md:421-428`):

> When you highlight a word in markdown and then hit SHIFT-* for example — it adds the * to both sides of the word automatically. Click a second * and it adds two to either side of highlighted region. It does this for all characters that have one on either side — you have to click the first of the two: 'Single quotes', "Double quotes", (Parenthesis), {Brackets and curly brackets}, `delimiter tick marks`.

Shipped: `closeBrackets` covers `()[]{}''""` + backtick including wrap-selection. Missing (the spec'd extension): markdown markers `*` → `**` → `***` promotion, `_`, `~`/`~~`, `<>` — wrapping on selection with repeat-press promotion.

### Hanging Indent (shipped)

Rationale, verbatim — *this is Sean's voice* (`thot:…v5_0_0_IMPLEMENT.md:308`):

> When typing in a block of text — standard paragraph or either types of lists with really long items that wrap — the wrapped next lines must adhere to the indentation at which the first line in the block of text started… This is **NOT** how a normal word processor would work which is maybe why it doesn't, but since markdown is traditionally written in an IDE, the text is treated more like code.

### Print to Simple PDF / Export — [spec-only, wave-1 target]

Sean, verbatim (`thot:…v5_0_0_IMPLEMENT.md:1103`): *"I want to start this off SUPER simple by basically making it the markdown without the markup notation, solid text colors, different size for headers. But otherwise we don't really need to mess with spacing or even the font."* Two print modes spec'd: as-displayed (full highlighting) and clean prose (markers stripped). Safari Reader mode on Thot is the recorded reference for the clean-prose look. Typora theme CSS retained at `assets/docs/archive/resources/typora-app-css-themes/` (including `print.css`, `everforest-light.css`) — examine before adapting; those files mix editor styling with export styling. The v6.0.0 kickoff sets the bar: *"All saving and exporting of documents are needed from the first web app on production… a PDF output is great, but it can look just like the editor contents to start."*

### Intelligent Formatting / Dual-Mode — [spec-only; UX scaffold awaits Sean]

Public framing, verbatim (`thot:docs/archive/v4_0/processed/v4_0_0_CLARITY.md` § Growth; carried at `thot:…v5_0_0_IMPLEMENT.md:1876-1878`):

> Beyond developers, Thot's aim is to bring the magic of modern IDE markdown editors, like syntax highlighting and tab auto-completion, to users who default to Apple Notes or Google Docs; the kind of users who aren't likely to be persuaded to jump into learning markdown. No matter how you write, Thot's interface instantly and intuitively adapts. Many of these users have no idea that you can format an entire 20 page document in minutes thanks to tab completion, which is frankly still magical. Combine that with customizing exactly what amount of syntax highlighting helps them most, and it won't take long before they see how these tools lessen the cognitive load they're used to, freeing up mental space to maximize creativity.
>
> AI tools continue to rapidly grow the development industry, pushing use toward more markdown-heavy, planning-centric workflows. This will increase the demand for collaborative markdown editors, of which there is a current shortage. But in Thot, it won't just be your colleagues editing markdown documents live, but direct access to Claude built right into your documents; no need to go anywhere for a quick web search or to confirm you have the latest API documentation.

Cognitive-load framing (Sean's voice): *"I have trouble reading big documents, but when types of chunks of text are visually identified by color it somehow creates a cognitive load easing which is what all good design should be trying to do."* Naming insight, verbatim: *"If they don't know what markdown is, I guarantee they don't know what RTF is and barely know what TXT is… all they care is that it opens and they can type the way they want."* — so mode labels are invisible or at most "Visual" vs "Markdown."

  + Auto-detect prose signals (the `auto.*` scope group, partly drafted in `src/scopes.ts`): ALL CAPS → emphasis; short line ending `:` → section label; parenthetical asides dimmed; questions → italic; numbers/units; hedges/absolutes/transitions (curated lexicon, planned `src/prose-lexicon.json` — *"the thing future Thot will iterate on for years and where the actual editorial-product investment goes"*).
  + Visual-mode mechanism, verbatim: *"We will use `Decoration.replace({})` with an empty replacement over specifically parsed Markdown syntax nodes… This allows `**text**` to simply render as **text** in the viewport while mathematically remaining `**text**` under the hood for clean export."* Markers reappear when the cursor enters the region.
  + Floating context menu, verbatim: built on the `showTooltip` facet, anchored to the selection bounding box — *"Include buttons for B, I, H1-H6, List, Link, Code… The menu will contain buttons for common tools, highly prioritizing the display of keyboard shortcuts (e.g., `⌘B` for bold)."*
  + Origin concept, verbatim (v2): *"It would be really fun to sort of try and reinvent a UI that is as convenient as markdown for formatting plain text. Almost like a little context menu but with super prominent keyboard shortcuts written on the places that a RTF user would otherwise click to make something a heading or bold, etc."*
  + Open Sean decisions: Dual Mode vs Hybrid single-mode; mode-switch gesture; global vs per-paragraph mode; whether auto-detections render "softer" than explicit markdown (explicit-always-wins is the likely default, not yet his call). The 9-prompt scaffold awaiting his narrative: `assets/docs/research/1_DEEP/feature-research/FORMATTING_UX.md`.

### The v6 Floating Toolbar — [spec-only, wave 2; Sean's outline verbatim, from the kickoff]

```plaintext
# Thot App's Novel Text Editor Toolbar

I.   Toolbar UI structure overview
     1. Floating, opaque circular button
        A. Tap-and-drag to relocate button
        B. Tap to open, tap to hide layer-1 UI
        C. Tap a layer-1 button to open context menu
        D. Context menu includes a checkbox add that menu to classic toolbar view
II.  Navigating the UI structure
III. Toolbar contents based on structure
      1. Text editor modes
         a) 'outline mode'
         b) ...
```

This is the wave-2 hook for Word-native users; it converges with the four UI variants explored in v3 (toolbar / context menu / floating button / shortcuts-only — `thot:…v5_0_0_IMPLEMENT.md:2012-2017`) and will be identical across web and native shells.

### Custom Highlight Delimiters — [spec-only, idea inbox]

Sean, verbatim (`thot:docs/archive/v5_0/v5_0_1_NOTES.md` § Custom Highlight Delimiters): *"…we need something more than just *italics* and bold, and shouldn't have to resort to using `code` font to do this. It is cleaner to have something that isn't multi-use, and if users can pick their scope colors then there might as well be options to create custom scopes. Maybe •this• would do something. Or -this- might work. We would want to suggest some options just so they get it…"*

### Traditional Outline Support — [spec-only, idea inbox]

Sean wants effortless classic outlines (`I. / A. / 1. / (a)` with hanging alignment) — *"Word used to be SO EASY to create beautiful outlines but even in G Docs it is difficult these days."* His full worked PETA example lives at `thot:docs/archive/v5_0/v5_0_1_NOTES.md` § Traditional Outline Support. The kickoff's toolbar outline names 'outline mode' as a text-editor mode — these are the same feature seen from two ends.

### Preferences, Settings & the textMateRules Bridge — [spec-only]

Right-click context menu keeps the OS standard plus additions (`thot:docs/archive/v4_0/processed/FEAT_PREFERENCES.md`): "Add word to dictionary"; "Create Autocorrect Rule" → modal with word/replacement fields, Cancel/Save, prefilled intelligently from the clicked word. Preferences UI intent (`thot:docs/archive/v4_0/processed/thots.md`): every scope gets a normal-language label; a live example/preview window shows the selected scope's effect and is reused across settings tabs for context (reference: TextEdit's settings, `thot:docs/archive/images/ui-example-settings-tab-from-textedit-app-0{1,2}.jpg`); *"Even if in the UI it said a simple describer of the part of text the highlight is for, then in faded smaller text next to it it might show the textEditScope, plus the window showing what visually part of text it is."* Color of bullet vs bullet-item text difference is *"visually very important to me."* Highlighting "Themes" = curated scope-color presets we can suggest or users create. The standing bridge question, verbatim: *"What would be needed for our system to read and apply these exactly as they are in VSCode forks… will dev's want to use JSON pasted from VSC because that seems probable. If there's a weird issue with using the same JSON pasted as VSC then maybe we import. If we import we'll want to export."* His real config (JSONC, commented) is preserved at `assets/docs/archive/resources/TextMateRules.md` and `.vscode/textMateRules.md`.

### Declarative Customization via AI — [spec-only; Sean's pet idea from v1]

Verbatim lineage (`thot:…v5_0_0_IMPLEMENT.md:2477-2487`): *"Config files (`PreferencesModel` / JSON) that define: Layout (columns, panes). Editor preferences (font, theme, behaviors). Note metadata (tags, pinned/priority). An AI layer that translates natural language → config changes."* The loop: user says "Make headings blue" (settings box or `@claude`) → LLM gets the prompt + current prefs JSON + schema → returns a validated structured diff → applied live with preview, undoable. Why it matters: it collapses preference-UI discoverability — *"Make my code blocks easier to read on tired eyes"* should just work. The `@config`/`@budget`/`@daily`/`@todo`/`@logist` subagent-handle vision extends this (`thot:docs/archive/v5_0/v5_0_1_NOTES.md` § Declarative Everything). This is the AI face of the same rule system that must express "periods at end of sentences bright blue."

### Auth & Passkeys — [spec-only, wave 3; constraint LOCKED, provider under review]

The non-negotiable, verbatim: **"BUT THE MOST IMPORTANT IS PASSKEY"** — *"Passkey-first is non-negotiable per Sean's product values; password+social are fallback only."* The bar (from his long passkey narrative, `thot:docs/archive/v4_0/processed/thots.md:45`): tap "Sign in with passkey," touch a biometric, you're in — no email typed; set-up-after-signup done frictionlessly; one passkey works across the user's devices; the phone-as-key QR/proximity flow works on a plain web app with no native helper (his Stripe experience is the reference); reference shots `thot:docs/archive/images/passkey-facebook-{1,2}.png`. Account-less local mode remains first-class forever. Provider: old research locked Clerk; Sean's standard stack + his v6 kickoff lean Supabase — **held as an open fork in `assets/docs/FORKS_FOR_SEAN.md`**, decided before any auth code.

### Mobile & Touch (shipped, with known gaps)

Sean's pushback on the shipped predictive-text suppression, verbatim (`thot:…v5_0_0_IMPLEMENT.md:970-974`, typos deliberately preserved): *"there nott autocorrectting at all still on movilw. weird… what we really need though is the autocorrwct."* / *"most notable is of course the lack of the initial cap for a new sentence… very necessary."* The tradeoff: suppressing the iOS predictive bar also kills native autocorrect; the custom engine narrows the gap; real fix is the native shell. Form-field confusion, verbatim (`:984`): *"srill got this weird bar above the predictive text options. it is usualy only for filling out FORMS…"*. Touch-cursor frustration (`:1016-1020`): *"it is incredibly difficult to paste or even hold down and move the cursor on mobile…"* — wants tap-count-gated modes. Share gap: mobile AirDrop sends the URL, not content (`:1006`). Selection color: *"very transparent faded green on top of the charcoal background… very difficult to see if it highlighted the whole word or not on mobile especially"* (`:290`). Cross-window sync, Sean's call: *"Do not sync dynamically"* — one persistent `main` pad; temp pads are islands; cross-device sync is a wave-3 feature. iPad is the priority mobile surface — *"so freaking often I wish I could edit my markdowns in bed on my iPad and Thot just isn't there yet"* (`thots.md:43`).

### The Highlight Priority Model (shipped logic, carried into the rebuild)

Sean's original priority spec, verbatim — top to bottom = highest to lowest (`thot:…v5_0_0_IMPLEMENT.md:1605-1617`):

```
THIS IS THE LOGICAL HIERARCHY WE NEED TO APPLY TO THE APP HIGHLIGHTING

  1. strikethroughMarker, and strikethroughContent  BLENDS
  2. inlineCode, inlineCodeDelimiter, and blockCodeDelimiter  FULL
  3. codeBlockContent and checkbox  BLENDS
  4. boldMarker, bold, italicMarker, and italic  FULL
  5. tableMarker and tableContents  FULL
  6. headingMarker and headingContent  FULL
  7. bulletMarker, bulletContent, numberedMarker, and numberedContent  FULL
  8. blockquoteMarker and blockquoteContent  FULL
  9. foreground
```

**FULL** = highest-priority style wins alone (*"inline text eliminates the bold to apply both color and formatting of the inline code text only"*). **BLEND** = applies its style but retains the lower rank's traits (*"A bold text that is crossed out still maintains bold font but with the new color and additional new formatting applied"*). These semantics are a first-class requirement of the v6 scope-table rebuild.

### Awaiting Sean's prose — the two named scaffolds

  + `assets/docs/research/1_DEEP/feature-research/FORMATTING_UX.md` — 9 lead-in prompts on how dual-mode looks/feels/switches; blocks wave-2 depth. (His original detailed UX pitch for the intelligent interface is recorded as *lost* — *"That was very well pitched… Perhaps you can find it."* — it was never recovered; his rewrite is the path.)
  + `assets/docs/research/1_DEEP/feature-research/COLUMNS_LAYOUT.md` — columns + sticky-notes layout prompts; wave-3-adjacent.

---

## Strategic Roadmap

Milestone-level orientation only; the active IMPLEMENT (once drafted) holds the detail. The feature pick-list lives in `assets/docs/FEATURES.md` — short by design, consulted at each build-planning session.

### Public Release Line

Nothing promoted publicly before wave 1 ships: the highlighting rebuild, light theme, and save/export are the public bar. Sean is the daily production user until then.

### Milestones — the three waves

| Wave       | Theme                                                                                              | Ship to               | Status            |
| ---------- | -------------------------------------------------------------------------------------------------- | --------------------- | ----------------- |
| **Wave 1** | True IDE markdown experience: scope-table highlighting rebuild, autocorrect rewrite (ghost bug), light+dark themes, save/export incl. simple PDF, IDE-parity picks | Production (public-ready) | Research running; IMPLEMENT drafting next |
| **Wave 2** | Word-user onboarding: floating toolbar, dual-mode/visual editing, macOS shell (robust notes app UX), AI naming/organizing, Agent SDK "Connect your Claude account" | Web + macOS shell     | Direction only    |
| **Wave 3** | Live collaboration: Claude in the document, team editing + track changes, passkey login, live markdown↔rich-text toggle, MCP access, iPadOS/iOS shells | Web + shells          | Direction only    |

### Roadmap rules of thumb

- **One IMPLEMENT per initiative** — session 2 drafts `assets/docs/archive/v6_0/v6_0_1_IMPLEMENT.md` for wave 1.
- **Research before promotion** — wave 2/3 items stay in `assets/docs/research/` buckets (ai-features, collab-for-markdown, sync-and-cross-device are deliberately not yet started).
- **Don't read this section during execution** — the active BUILD/IMPLEMENT is the source of truth for what to build now.

---

## Recent Changes

### 2026-08 — the v6.0.0 reset

* **New repo `thot-app`** — code migrated verbatim from `thot@dev` (13 src modules unchanged); docs rebuilt from scratch as current-truth-only; research tree + reference resources migrated intact; everything else cites the old repo as archive.
* **PWA removed** — `vite-plugin-pwa` dropped, PWA meta stripped from `index.html`, self-destroying `public/sw.js` added (kills pre-v6 Workbox workers at cutover). Settled decision: browser-first, no install affordances until real native shells.
* **Version 6.0.0** in package.json; "v6.0" no longer means the preferences-UI milestone (see Version semantics above).
* **Infra**: Vercel project for this repo; staging `dev.thots.august.style` tracks `dev`; production domain cutover pending Sean's sign-off (see § Deployment).

---

## Architecture Explained

### High-Level Overview

Single-page static app: `index.html` mounts one CodeMirror 6 `EditorView`; every feature is a CM6 extension composed in `src/editor.ts`; persistence is localStorage-only; there is no server, no API, no network call anywhere in the codebase.

### Key Architectural Decisions

  1. **Framework-free** — vanilla TS + Vite; React was tried in an earlier era and rejected (design iteration became debugging). Do not propose a framework.
  2. **CodeMirror 6 + Lezer, permanently** — locked by research (`assets/docs/research/1_DEEP/highlighter-architecture/OPTIONS.md`): forking the parser was evaluated and rejected (months of work, zero user-visible benefit, no IP moat — parsers are commodity; the moat is the product layer: dual-mode UX, editorial prose-signal curation, palette+typography trade dress, customization surface).
  3. **The highlighting rebuild direction (LOCKED)** — replace the six-layer system with ONE ViewPlugin walking the syntax tree once, driven by the flat declarative scope table (`src/scopes.ts` — currently dead code, actually the spec: ~66 scopes, 7 groups, priority bands, `userCustomizable` flags), where tree-nesting depth resolves priority instead of CSS-cascade order; plus a separate regex/prose-mode highlighter (B2 tier: regex + curated lexicon, POS tagging as follow-up). Do NOT preserve `theme.ts`'s cascade-order pattern; the sidecar marker ViewPlugin in `editor.ts` folds into the new walker.
  4. **Single persistent draftpad** — `?id=main` via `history.replaceState`, chosen after v3.1.1's full multi-window URL partitioning broke under macOS Safari PWA restart. CMD+N = ephemeral `?id=temp-*` pads. No dynamic sync between windows (Sean's explicit call).
  5. **Browser-first, shells later** — Capacitor + native Swift phased plan locked in `assets/docs/research/1_DEEP/native-wrapper/OPTIONS.md`; web app updates must "drop" into shells.
  6. **Agent SDK pattern imported from rooted-joy (settled direction, build-time re-verify)** — when AI lands: end user connects their OWN Claude subscription via a guided `claude setup-token` flow on a small persistent host (never Vercel Functions — the SDK spawns CLI subprocesses); token lives ONLY in the host's encrypted store (never env/Vercel/DB); injected per-subprocess as `CLAUDE_CODE_OAUTH_TOKEN` from an explicit env allowlist; `auth_mode` = `subscription` | `api_key`, never both; startup assertion refuses ambient `ANTHROPIC_API_KEY`. Research citations: `~/Development/rooted-joy/assets/docs/archive/resources/RESEARCH/RESEARCH_2026-07_{AGENT_SDK,CLAUDE_OAUTH,AGENT_AUTH_HOSTS}.md`. Re-verify Anthropic's policy pages when this builds.

### The Highlighting System as it ships today — six layers (the thing being replaced)

The current system works but is at its expressiveness ceiling; three v4 fix attempts all hit the same wall and were deferred wholesale ("don't fight the current system"). The layers, so no one re-derives them:

  1. **Lezer parse tree** — `markdown({ base: markdownLanguage, codeLanguages: languages, extensions: [markdownStyleOverrides] })` (`src/editor.ts:260`), GFM + subscript/superscript/emoji.
  2. **`styleTags` overrides** (`src/editor.ts:175-220`) — 12 rules; context-based overrides are blocked by Lezer's `ruleNodeProp.combine()` precedence (the base parser's depth-0 rules match first), which is the root reason layers 3–4 exist.
  3. **5 custom Lezer tags** (`src/highlight-tags.ts:8-17`) — two (`bulletMarkTag`, `orderedMarkTag`) are orphaned: styled in theme.ts but no longer assigned by any styleTags rule.
  4. **Sidecar marker ViewPlugin** (`src/editor.ts:53-142`) — inline-`style` mark decorations for list markers / inline-code marks / checked tasks, existing specifically to out-specify the HighlightStyle CSS; the checked-`[x]` case still loses and does not render.
  5. **`HighlightStyle.define` cascade** (`src/theme.ts:97-255`) — ~130 entries where ARRAY ORDER is the priority mechanism; includes a same-tag double-entry hack for url-beats-link.
  6. **Editor chrome theme + CSS** (`src/theme.ts:18-84`, `src/styles/main.css`).

Plus a parallel `hanging-indent.ts` ViewPlugin with its own regexes duplicating list/quote detection, and color truth declared in three conflicting places (`highlight-tags.ts` `colors`, literal hexes in `scopes.ts`, historical refs in `assets/docs/archive/resources/`). Known logic bug: nested emphasis — bold-outside-italic loses the italic (`**Like *this* line**`); the tree-nesting rebuild is the canonical fix.

### The Ghost-Text Deletion Bug — evidence, not yet fixed

Symptom (Sean, v6 kickoff): randomly while deleting a line backwards, part of a word (sometimes `---`) persists visually and reappears until the last letter; the only escape is SHIFT+CMD+←, then delete the selection. Undocumented pre-v6; mechanism identified 2026-08-12 by code read of `src/autocorrect.ts`:

  + **Flow 1 backspace-revert** (`src/autocorrect.ts:197-210`): a `delete.backward` transaction landing exactly at `lastCorrection.to` is REWRITTEN into a two-change spec that re-inserts `lastCorrection.original` while also applying the deletion. `lastCorrection` is **never cleared** — only position-remapped through every subsequent change (`:152-159`) — so a correction made minutes earlier can re-fire when later backward deletion sweeps through its mapped position, re-inserting old text mid-delete.
  + **The workaround is the fingerprint**: select-to-line-start-and-delete works precisely because a selection delete is not a `delete.backward` user event, so the filter never fires (`:187`).
  + **The `---` variant**: the dictionary maps `"--" → "—"` (`:122`), so em-dash corrections near hyphen runs park a `lastCorrection` there; `-` is also inside the trigger word-charset (`:248`).
  + Aggravators: `update.view.dispatch()` called synchronously inside an `updateListener` (`:269`) re-enters the update cycle; `ignoredPositions` grows unboundedly; decorations rebuilt from scratch rather than mapped.
  + **Disposition**: rewrite, don't patch — the wave-1 build rewrites the autocorrect engine against a complete spec (the feature's behavior contract is good; the transaction mechanics are not). Verify by repro during that build.

### How Persistence Actually Works

`src/main.ts` bootloader: no `?id=` → `history.replaceState` sets `?id=main`; legacy un-suffixed keys migrated once. Content saves to `localStorage['thot:content:<id>']` (500ms debounce), cursor+scroll to `thot:state:<id>` (250ms); force-save on CMD+S / `beforeunload` / `visibilitychange`. Cursor/scroll restore on load via rAF + 50ms timeout (timing-sensitive; see Pitfalls). CMD+O / CMD+Shift+S use the File System Access API with fallbacks; no file handle is retained after save-as (no "save back to same file" yet).

---

## How to Run & Test Locally

### Prerequisites

  + Node 18+ — `npm install`
  + No env vars, no services, nothing else (the app is fully static today)

### Local Development Server

  ```bash
  npm run dev        # Vite dev server (prints localhost URL)
  npm run build      # tsc + vite build → dist/
  npm run preview    # serve the built dist/
  ```

### Testing Workflow

  1. Real verification happens against the deployed staging URL (`dev.thots.august.style`), not localhost — push `dev` and test there (Claude-in-Chrome drives it fine).
  2. Type markdown: headings, lists (bullet + numbered + nested), task lists, tables, fenced code with a language, links — confirm highlighting and list-Return behavior.
  3. Reload — content, cursor, and scroll must restore. CMD+N must open an ephemeral pad that does NOT touch `main`.
  4. DevTools → Application: confirm NO service worker is registered (v6 removed the PWA; `sw.js` self-destroys old ones).

---

## File Structure & Key Files

  ```text
  ~/Development/thot-app/
  ├── index.html               # Single #editor div + share button; icons; no PWA meta
  ├── package.json             # v6.0.0; CM6 + Lezer deps; scripts dev/build/preview
  ├── vite.config.ts           # Plain Vite (PWA deliberately removed — see comment in file)
  ├── public/
  │   ├── icons/               # 8 PNGs (16→1024)
  │   └── sw.js                # SELF-DESTROYING service worker — do not remove until long after prod cutover
  ├── src/                     # 13 TS modules + styles — see Key Module Files
  └── assets/docs/             # THOT_APP.md (this), GOALS.md, FEATURES.md, FORKS_FOR_SEAN.md,
                               # research/ (RESEARCH_PROTOCOL ladder), archive/ (v6_0/, resources/)
  ```

### Key Module Files

**`src/editor.ts`** (409 lines) — CM6 assembly: extension array, styleTags overrides, sidecar marker ViewPlugin, custom keymap (Enter list-exit, Mod-s/o/n/Shift-s, Mod-Shift-c spellcheck toggle), content/cursor/scroll helpers.

**`src/scopes.ts`** (932 lines) — **DEAD CODE ON PURPOSE**: the drafted declarative scope table (66 scopes, 7 groups, priority bands, `userCustomizable`) that the wave-1 rebuild wires in. Do not delete; do not import until the rebuild.

**`src/theme.ts` + `src/highlight-tags.ts`** — the dark-only palette (~130 color keys, single-sourced in `highlight-tags.ts` `colors`) and the cascade-ordered HighlightStyle being replaced.

**`src/autocorrect.ts`** (285 lines) — dictionary + capitalization engine; hosts the ghost-bug mechanism (see Architecture Explained); scheduled for rewrite, behavior contract preserved.

**`src/main.ts`, `src/persistence.ts`, `src/state.ts`, `src/file-system.ts`** — bootloader, content/state localStorage, file open/save-as/new-window/share.

**`src/paste-handler.ts`, `src/click-handlers.ts`, `src/hanging-indent.ts`** — paste-as-plain-text + smart-quote normalization; CMD/Ctrl+Click URLs and `#anchor` jumps; wrapped-line indent.

---

## Design System & Styling

### Color Scheme (dark-only today; light theme is a wave-1 deliverable)

Background `#1a1a1a`, foreground `#e6e6e6` Medium(500). Semantic palette highlights (full ~130-key truth in `src/highlight-tags.ts`): headings `#FF9D00` ExtraBold; bold `#FFD866` ExtraBold; italic `#BF437F` ExtraBoldItalic; inline code `#F34D3E`; fenced-code delimiter `#6767fc` / content `#8989e3`; bullet marker `#dfc532` bold / content `#8aeefb`; numbered marker `#ff6b6b` bold / content `#f8a5c2`; blockquote `#E6DB74` ThinItalic; strikethrough `#6272A4` Thin; table `#e2ff79`; link `#AB9DF2` bold; checkbox `#8BE9FD` (checked `#5A7DB8` spec'd, doesn't render — cascade casualty); horizontal rule `#93f9c6`; frontmatter `#BD93F9`. Light-theme reference material: `assets/docs/archive/resources/typora-app-css-themes/everforest-light.css` and Sean's original `old-theme-ref.ts`. Palette history holds known conflicts across its three source layers — the rebuild resolves color truth into the scope table.

### Typography

`'JetBrains Mono NL', 'JetBrains Mono', monospace` — nine local weights (100→800 incl. italics), 12px base, 1.5 line-height. The weight ladder IS the visual voice: ExtraBold for structure (headings/bold), Medium body, Thin for "ignore me" (strikethrough/comments), ThinItalic for "soft voice" (blockquotes). Palette + typography pairing is explicitly part of the trade-dress moat.

### Design Principles

  1. Source-is-the-view — highlighting styles the markdown text itself; no preview pane, ever.
  2. Cognitive-load easing is the test of every visual choice.
  3. IDE-grade chrome behaviors (gutter spacing, hanging indent, sticky headings) are product features, not polish.

---

## Common Pitfalls & Important Notes

### Things That Look Like Bugs But Aren't

  1. Indented text (4+ spaces) turns code-block colored — CommonMark spec behavior; Sean's countervailing prose about sub-list tabbing is recorded in the F&E spec; a threshold preference is a candidate, not a bug fix.
  2. Tight-list item text renders foreground-white instead of cyan/pink — accepted regression from the v4 bleed fix; the rebuild restores it. Do not revert the bleed fix.
  3. `src/scopes.ts` imported by nothing — intentional; it is the rebuild spec (see Key Module Files).
  4. Checked `[x]` tasks don't show their spec'd darker blue — known cascade-specificity loss, waits for the rebuild.

### Common Mistakes to Avoid

* **Don't** patch the highlighting layers (add a 7th layer) — every v4 attempt failed this way; all highlight work goes through the scope-table rebuild.
* **Don't** re-add PWA/install affordances or a manifest link — settled decision; `public/sw.js` must stay deployed long after cutover.
* **Don't** put a known-wrong fact next to the right one in any doc — fix or delete; the old repo is the archive, cite it with `thot:` paths instead of copying stale content forward.
* **Don't** propose React or another framework, and don't reach for `localhost` verification when the staging URL exists.

### Important Conventions

  + Versions: dots everywhere except filenames (`v6_0_1_IMPLEMENT.md`); git tags pure numeric; one continuous counter for planning and shipping; Sean picks bump magnitude on IMPLEMENT copies.
  + Substantial IMPLEMENT updates copy to the NEXT version file (`cp` then edit); the filename ladder is the history. TRACK letters (`v6_0_3_TRACK_A_BUILD.md`), never descriptive track names.
  + Commits per file, `type(scope): brief [vX.Y.Z]`; git history is the progress log; push `dev` freely, `main` only with Sean's sign-off.

### Performance Considerations

  + 60fps on 100K-line documents is the standing bar (explicit in the sticky-headings spec); every decoration plugin processes `visibleRanges` only.
  + The rebuild must map decorations through transactions rather than full rebuilds where feasible — the current rebuild-from-scratch pattern is on the ghost-bug suspect list.

---

## Deployment

### Build Process

  ```bash
  npm run build     # tsc && vite build → dist/
  ```

### Hosting Configuration

  + **Platform**: Vercel, git-connected to `github.com/seanivore/thot-app` — `main` = production deployment, `dev` = preview.
  + **Staging domain**: `dev.thots.august.style` — Cloudflare DNS-only CNAME, attached to the Vercel project, pinned to the `dev` branch. Publicly reachable. This is the URL for all verification, webhooks, and browser testing.
  + **Production domain**: `thots.august.style` — being moved to this project at v6 setup. Until wave 1 ships to `main` there is no production deployment, so the domain serves a Vercel 404; Sean's installed pre-v6 PWA copy keeps working from its own cache. **First push to `main` requires Sean's explicit sign-off**; at that ship, `public/sw.js` frees all previously-installed service workers.
  + **Environments/keys**: no env vars needed by the app today; the planned key structure is pre-recorded in `.env.reference` (gitignored, durable). Supabase project creation is blocked on the org's free-plan project limit (Sean's unblock — see FORKS doc); Stripe keys seed when the first payment slice is planned. Deployment protection: **disabled** (`ssoProtection: null`) — deliberate: the app is fully static public content with no secrets or server surface, and current Vercel protects branch-pinned custom domains under every auth mode (protocol v5.4.1); revisit when wave 2 adds server components.

### Post-Deploy Verification

  1. Staging URL loads, editor types and persists across reload.
  2. No service worker registered on staging; on production (post-cutover), previously-installed workers self-destroy on next visit.
  3. Highlighting sanity pass across headings/lists/code/links; list-Return behavior; CMD+Click link opens.

---

## Quick Reference

### CLI Commands

| Command           | Description                    |
| ----------------- | ------------------------------ |
| `npm run dev`     | Vite dev server                |
| `npm run build`   | Type-check + production build  |
| `npm run preview` | Serve the production build     |

### localStorage Keys

| Key                     | Purpose                                    |
| ----------------------- | ------------------------------------------ |
| `thot:content:<id>`     | Document content (default id `main`)       |
| `thot:state:<id>`       | Cursor position + scroll offset            |

### Keyboard Shortcuts (custom, atop CM6 defaults)

| Keys           | Action                                   |
| -------------- | ---------------------------------------- |
| `Enter`        | On empty list item: exit/demote list     |
| `⌘S` / `⌘⇧S`   | Force-save / Save As (real file)         |
| `⌘O` / `⌘N`    | Open file / new ephemeral temp pad       |
| `⌘⇧C`          | Toggle browser spellcheck                |
| `⌘Click`       | Open URL / jump to `#anchor`             |

---

## Key Principles - **REMEMBER THIS**

  1. **Source-is-the-view**: never introduce a preview pane; highlighting IS the rendering.
  2. **All highlight work goes through the scope-table rebuild** — never add another layer to the old system.
  3. **The F&E spec section is harvested, never thinned** — Sean's prose is the functional spec; new prose routes there the session it arrives.
  4. **The old repo is the archive** — cite `thot:` paths; never copy stale planning docs forward; never delete from the old repo.

---

## Related Documentation

- **Goals / review yardstick**: `assets/docs/GOALS.md`
- **Feature pick-list (waves)**: `assets/docs/FEATURES.md`
- **Sean's open decisions**: `assets/docs/FORKS_FOR_SEAN.md`
- **Research tree**: `assets/docs/research/` (README explains buckets and the `thot:` convention)
- **Kickoff prompt (v6 origin)**: `assets/docs/archive/v6_0/_KICKOFF_PROMPT.md`
- **Global protocol**: `~/.agents/AGENTS.md` and the documents it points to

---
*Living doc. Update after every non-trivial ship; the F&E spec accumulates and is never thinned.*
