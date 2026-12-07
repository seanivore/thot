# Thot — Goals & North Star (the review yardstick)

**What this is**: the durable capture of *why Thot exists and what "done" means as a whole product* — the thing every gap review measures the build against. The build docs (`assets/docs/archive/…`) say *how*; this says *what for*. When a reviewer asks "is this done," they measure against THIS — not against the build's own internal consistency. Sourced from Sean's original pitch prose (v2, `thot:docs/archive/v2_0/UPDATE_PITCH.md`), the v4 Growth framing (`thot:docs/archive/v4_0/processed/v4_0_0_CLARITY.md` § Growth), and the v6.0.0 kickoff prompt (kept in the private working repo).

*(This doc is never written once and closed. Goals accumulate; each new initiative adds its own north star from its own concept document — same mechanism, same file. `thot:` path prefixes refer to the archived pre-v6 repo, github.com/seanivore/thot — the permanent historical archive.)*

*(**The twin capture**: Sean's descriptive UX/UI writing is captured in full fidelity in `assets/docs/THOT_APP.md` § Functionality & Experience Specification — this file keeps the WHY; that section keeps the described behavior and feel, per surface, and every packet or design handoff harvests from it.)*

---

## Enduring project goals (the why — these outlast any single build)

- **The founding idea, in Sean's words**: *"a 'super lightweight' and 'robust' notepad that is basically like TextEdit, but with IDE-like markdown semantic highlighting."* Source-is-the-view: the markdown text IS the interface — never a split preview pane.
- **Bring IDE magic to people who will never learn markdown**: *"Beyond developers, Thot's aim is to bring the magic of modern IDE markdown editors, like syntax highlighting and tab auto-completion, to users who default to Apple Notes or Google Docs… No matter how you write, Thot's interface instantly and intuitively adapts."* Positioning line: **"The only text editor with semantic highlighting that works like a normal note app."**
- **Cognitive load is the design target**: *"I have trouble reading big documents, but when types of chunks of text are visually identified by color it somehow creates a cognitive load easing which is what all good design should be trying to do."* Highlighting is an accessibility and comprehension tool, not decoration.
- **Total, human-describable control over highlighting**: a user should be able to say *"I read better when my periods at the end of sentences are bright blue. No other periods or decimals."* and have that become a live, persistent rule — near-unlimited targeting of any syntax in markdown OR plain prose, through a system simple enough to be human-understandable. This depth of customization is the moat; the editorial curation of prose-pattern rules is the IP.
- **The AI-era market is the market**: AI workflows made markdown the interchange format of building; people who work with agents all day live in markdown and mostly edit it inside IDEs that were never meant for prose. Thot is the place to edit files *outside* the IDE — first for Sean (daily driver, every day, all day), then for builders and their coworkers alike. Eventually: working WITH Claude live in a document the way you work with people in Google Docs.
- **Browser-first, Apple-shelled**: a web app in a tab first and foremost — never a "download this Chrome web app" pitch, no PWA install affordances. Real macOS/iPadOS/iOS shells come later and are built so any web-app update "drops" into them; features beyond the web lean deliberately into what Apple lovers seek. Logical, intentional, App-Store-coherent — without the App Store being the distribution plan.
- **Constraints that shape everything**: framework-free (vanilla TS + CodeMirror 6; no React); passkey-first auth when accounts arrive (*"BUT THE MOST IMPORTANT IS PASSKEY"* — non-negotiable); account-less local mode stays a first-class path forever; free tier stays genuinely useful, premium (AI collab, sync, shells) earns the subscription; version numbers are internal artifacts, not marketing.

## This initiative's North Star — v6 wave 1

A true IDE markdown editing experience, in the browser, that Sean can finally hand to someone else: the highlighting system rebuilt on the single-walker scope table so rules are unlimited and legible instead of six overlapping layers; the ghost-text deletion bug gone; light AND dark themes (dark-only ends now — Sean has been on light for a month); saving and exporting real documents from production including a simple as-the-editor-looks PDF; and the feature parity picks from the IDE research folded in. **The north-star gap lens for every review: "every markdown-in-IDE functionality" — if VS Code-family editors do it for markdown and Thot silently lacks it, that is a gap, not a choice.**

## The whole-product intent (the part reviews keep missing)

**This is not a bag of features; it's a system whose pieces feed each other.** "Done" means these loops are **wired**, not just present side-by-side:

- **The scope table is one substrate wearing four faces**: the same flat rule system drives markdown highlighting, prose-mode highlighting for non-markdown writers, the future preferences UI (`userCustomizable` flags), and the future AI declarative loop ("make headings blue" → validated config diff → live preview). A highlighting rebuild that doesn't leave all four doors open has missed the point.
- **Research → pick-list → build**: `assets/docs/research/` feeds `assets/docs/FEATURES.md`, which is deliberately a short pick-list so each build-planning session chooses its slice fast; deep planning happens only for the imminent slice.
- **Daily use is the QA loop**: Sean lives in this app; friction he reports (the ghost bug, the highlight conflicts) is primary evidence and routes into bug docs → build guides, never into silent workarounds.
- **Editor → collaboration → business**: the wave-3 live-Claude-in-the-document experience (via Agent SDK subscription login) is what converts the free editor into the subscription product; wave-1 and wave-2 architecture choices must never strand it.

## The standing mandate: requirements are NOT capped

A gap review's job includes **finding the capabilities and connections the plan doesn't yet have** — not only verifying that what's written works.

## How Decisions Get Made

Every main session states this in one line in its first reply, so Sean can change it (`~/.agents/AGENTS.md` § V, "State the decision mode"). Every kickoff prompt and compact argument carries it forward, exceptions included.

- **The lens:** user-first, settings-up. Each call is judged by what the person using or adjusting the feature sees, starting from its setting.
- **What reaches Sean:** a fact only he knows, his own files, his hands (a credential, a sign-off), a taste call that needs his eyes, and any destructive or outward-facing action his delegation didn't cover. Everything else is decided, with a one-line reason in the decisions record: the active IMPLEMENT when the session is working on that build; otherwise a Decisions section in this repo's README (create it if it's absent).
- **Not a small or medium call:** a question about one control inside a flow nobody has walked. Bring Sean the walk instead.
- **The list:** at most ten one-line items, each ending with the agent's default in square brackets, so he can answer by exception.
- **Exceptions for this project:** design review always needs his eyes. Public voice (posts, messages) comes to him as defaults.

## How reviews use this doc

Angle A (and any product-holism pass) measures the build against THIS: *does it deliver these goals, and are the pieces connected into the system described above?* **Missing functionality and missing valuable interconnections are first-class gaps** — especially early, before code exists, when integration is cheapest to add.

---
*Living doc. Update the North Star at each new build or initiative; keep the enduring goals + whole-product intent current as the vision sharpens. Hand this to every reviewer.*
