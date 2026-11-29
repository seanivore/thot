# Competitive Landscape — Markdown Editors & Substitutes

**Created**: 2026-08-12
**Version**: v1.0
**Status**: Research Phase

---

## Scope & Method

Evidence-first profiles of every product a buyer could reasonably pick instead of Thot, verified against live sources August 12, 2026. Three rings: direct markdown editors (Typora, iA Writer, Ulysses, Bear, Obsidian, Zettlr, MarkText), browser-first markdown tools (HackMD lineage, StackEdit, plus smaller finds), and substitutes (Craft, Notion, Google Docs, Word, VS Code). Each profile covers price/model, platforms, team scale, traction, 2024–2026 trajectory, and wedge. Ends with the gap analysis: where "IDE-grade highlighting + browser-first + AI-collaborative" is uncontested. Claims that could not be verified are flagged inline and collected under Open Research Items.

---

## Ring 1 — Direct Markdown Editors

### Typora

- **Price/model**: [$14.99 one-time](https://typora.io), 15-day trial, license covers 3 devices; no subscription, no tiers, unchanged since its 2021 paid launch.
- **Platforms**: macOS, Windows (x64/ARM), Linux ([typora.io](https://typora.io)); no iOS, no Android, no web.
- **Team**: site credits only "appmakes.io" — effectively a solo/tiny indie (commonly attributed to Abner Lee; individual identity unverified this pass).
- **Traction**: zero official numbers anywhere — no user counts, revenue, or community sizes disclosed; the strongest silent signal is that "Typora alternative" is its own search category.
- **Trajectory 2024–2026**: **active**, steady indie cadence — 1.9 (Jun 2024) through 1.14 (Jul 2026, floating editor toolbar, sidebar filtering) per the [official changelog](https://support.typora.io/what's-new/).
- **Wedge**: seamless live-render markdown ("what you see is what you mean") in a single pane; owns the cheap, polished, cross-desktop slot.
- **vs Thot**: no web version, no AI, and theming is CSS-stylesheet-level — no user-configurable token-grammar highlighting of the source. Its live-render model is the opposite philosophy from source-is-the-view.

### iA Writer

- **Price/model**: pay-once per platform, own forever, 7-day trial ([ia.net/writer](https://ia.net/writer)): **Mac $49.99** ([Mac App Store](https://apps.apple.com/us/app/ia-writer/id775737590)), **iOS $19.99** ([App Store](https://apps.apple.com/us/app/ia-writer/id775737172)), Windows reported $29.99 (third-party only, unverified). Moved from subscription back to one-time years ago.
- **Platforms**: macOS, Windows, iPhone/iPad; **Android launched 2020, pulled ~Sep 2024** citing Google API policy, red tape, and piracy ([Wikipedia](https://en.wikipedia.org/wiki/IA_Writer)). No web.
- **Team**: Information Architects (Zurich/Tokyo), founded 2005; single-digit headcounts per office ([ia.net/about-us](https://ia.net/about-us)); [self-reported ~400K cumulative copies sold](https://ia.net/topics/400000-downloads-with-a-super-simple-app-business-insider) (old figure).
- **Traction**: iOS 4.6★/1.5K ratings, Editors' Choice; [Apple Design Award finalist 2025, fifteen years after launch](https://ia.net/topics/apple-design-award-2025).
- **Trajectory 2024–2026**: **active** — iA Writer 8 shipped Jun 2026 with Liquid Glass redesign ([9to5Mac](https://9to5mac.com/2026/06/17/ia-writer-8-brings-liquid-glass-design-clear-icon-support-more/)), now 8.0.6.
- **Wedge**: "fast, focused, and private" distraction-free writing; owns the minimalist purist. Deliberately **anti-generative-AI**: its Authorship feature *marks* pasted/AI text rather than generating it ([ia.net/writer](https://ia.net/writer)).
- **vs Thot**: the most semantically ambitious highlighting in the writing-app set — but it is *linguistic* (parts-of-speech: nouns/verbs/adjectives), not user-configurable markdown token theming. No web, no AI collaboration. Its Authorship stance is the direct philosophical opposite of live-AI-in-the-document.

### Ulysses

- **Price/model**: subscription only — [$5.99/mo or $39.99/yr](https://ulysses.app/pricing/), student plan $10.99, Family Sharing for 5 included; unchanged 2024–26.
- **Platforms**: Mac, iPad, iPhone only. No Windows, Android, or web.
- **Team**: Ulysses GmbH, Leipzig, founded 2011; [16 people listed](http://ulysses.app/people/) — the largest team in the direct-competitor set.
- **Traction**: 4.6★/2.1K ratings, Editors' Choice, Apple Design Award ([App Store](https://apps.apple.com/us/app/ulysses-writing-app/id1225570693)); no subscriber or revenue disclosures ever found.
- **Trajectory 2024–2026**: **active**, mature cadence — version 40 mid-2026 (advanced PDF/DOCX export, Word equation support) ([TidBITS](https://tidbits.com/watchlist/ulysses-40/)).
- **Wedge**: library-based long-form writing environment with direct publishing (WordPress, Ghost, Medium); owns the Apple-ecosystem professional author.
- **vs Thot**: uses its own "Markdown XL" markup in a semi-WYSIWYG live editor — themes recolor markup tags but there is no user-defined token grammar; grammar/style check bundled but no generative AI; Apple-only, no web.

### Bear

- **Price/model**: freemium — free app, **Bear Pro $2.99/mo or $29.99/yr** for sync, themes, export ([bear.app](https://bear.app)); cheapest subscription in the category.
- **Platforms**: Mac, iPhone, iPad, Watch; **Bear Web in public beta** — the only direct competitor with any web client, and it deliberately stores nothing locally ([bear.app FAQ](https://bear.app/faq/what-about-bear-for-web-android-windows/), [community post](https://community.bear.app/t/bear-web-update-2025-06-25/17368)); explicitly no Android/Windows plans ("small team by design").
- **Team**: Shiny Frog, ~11–12 people across Europe/Japan ([shinyfrog.net](https://shinyfrog.net)).
- **Traction**: 4.7★/6.8K iOS ratings, Editors' Choice seven consecutive years, 2017 Apple Design Award, 2016 App of the Year ([App Store](https://apps.apple.com/us/app/bear-markdown-notes/id1016366447)).
- **Trajectory 2024–2026**: **accelerating** — 2.8 shipped **BearCLI + Claude Connector + MCP server (Apr 2026)**, 2.9 "Tag as Workspace" (Jul 2026), Mermaid support ([blog.bear.app](https://blog.bear.app/)); also launched **Lettera, a native markdown editor for Mac, in beta Jun 2026** ([blog.bear.app](https://blog.bear.app/)) — Shiny Frog itself entering the pure-editor category is the single most notable competitive move in the set.
- **Wedge**: "beautiful, powerfully simple Markdown... private at its core"; owns the design-conscious Apple note-taker.
- **vs Thot**: no in-app generative AI — its AI story is *interop* (agents reach Bear via MCP/CLI), not live collaboration in the document; hybrid inline rendering with prebuilt themes, no user syntax grammar. Bear's MCP move validates the agent-adjacent direction while stopping well short of it.

### Obsidian

- **Price/model**: app [free without limits for personal and commercial use](https://obsidian.md/pricing); paid services: **Sync $4/user/mo annual ($5 monthly), Publish $8/site/mo annual**, optional supporter commercial license $50/user/yr, Catalyst $25 one-time. **Feb 2025: mandatory commercial license dropped** — "people in over 10,000 organizations use Obsidian for work" ([obsidian.md blog](https://obsidian.md/blog/free-for-work/)); CEO noted large companies had ["tens of thousands of employees out of compliance"](https://x.com/kepano/status/2085050151463485443) under the old scheme.
- **Platforms**: Windows, macOS, Linux, iOS, Android. **No web app** — local-first by design.
- **Team**: [8 employees + office cat](https://obsidian.md/about); founders Shida Li and Erica Xu, CEO Steph "kepano" Ango (stable through 2026); "100% supported by our users, not investors." Estimated [~$25M ARR, zero funding](https://finance.biggo.com/news/iVboYp0Bga3fZL9MJEv_) (secondary source, unverified).
- **Traction**: secondary estimates of [~1.5M MAU (+22% YoY), 110K+ Discord, 2,000+ community plugins](https://fueler.io/blog/obsidian-usage-revenue-valuation-growth-statistics) — Obsidian publishes no numbers itself; [users average 43 min/day in-app](https://www.fastcompany.com/90960653/why-people-are-obsessed-with-obsidian-the-indie-darling-of-notetaking-apps).
- **Trajectory 2024–2026**: **most active in the set** — 1.13.x through Aug 11, 2026, two independent Sync security audits (Cure53, Trail of Bits, May 2026), new plugin community site ([obsidian.md/changelog](https://obsidian.md/changelog/), [blog](https://obsidian.md/blog/)).
- **Wedge**: "free without limits" local-first extensible knowledge base; owns the PKM power-user and developer audience; monetizes services (sync/publish), never the editor.
- **vs Thot**: structurally the closest — CodeMirror-based, real source mode, CSS snippets can target fine-grained token classes, plugins add more. But customization requires writing CSS/plugins (developer literacy), there is no web app, and leadership is publicly **anti-AI-in-core**: productivity tools ["need community more than they need AI"](https://www.everand.com/podcast/903017400/How-the-head-of-Obsidian-went-from-superfan-to-CEO-Steph-Kepano-Ango-on-why-productivity-tools-need-community-more-than-they-need-AI) — AI arrives only via third-party plugins with user-paid API keys.

### Zettlr

- **Price/model**: free, open source (GPL-3.0), donation-supported ([zettlr.com](https://www.zettlr.com)).
- **Platforms**: Windows, macOS, Linux. No mobile, no web.
- **Team**: effectively solo — Hendrik Erz plus contributors.
- **Traction**: [13.4K GitHub stars](https://api.github.com/repos/Zettlr/Zettlr); v4.7.0 (Jul 26, 2026) shows ~37K downloads on that release alone.
- **Trajectory 2024–2026**: **active** — pushed as recently as Aug 12, 2026.
- **Wedge**: "your one-stop publication workbench" — academics/researchers: Zotero citations, Zettelkasten, journal-grade export, privacy-first.
- **vs Thot**: CodeMirror live-source editing, developer-flavored — the nearest open-source cousin — but desktop-only, no AI, no user-defined markdown grammar out of the box, and scoped to the academic niche.

### MarkText

- **Price/model**: free, open source (MIT), sponsor-funded ([github.com/marktext/marktext](https://github.com/marktext/marktext)).
- **Platforms**: Linux, macOS, Windows. No mobile/web.
- **Traction**: [**~60K GitHub stars**](https://api.github.com/repos/marktext/marktext) — the largest star count in the entire set; latest stable v0.19.1 (Jun 2026) shows [283K+ downloads](https://api.github.com/repos/marktext/marktext/releases/latest).
- **Trajectory 2024–2026**: **was abandoned, now revived** — last old-era release Mar 2022, then ~4 years dormant while community forks carried on; in 2026 the original repo came back to life (v0.19.1 stable Jun 2026, v0.20 RC cycle Jul 2026) ([releases](https://github.com/marktext/marktext/releases)); secondary reporting says the original developer returned ~May 2026 (per [AUR fork notes](https://aur.archlinux.org/packages/marktext-tkaixiang-bin); revival narrative unverified in the repo itself).
- **Wedge**: "free Typora alternative" search intent — realtime WYSIWYG rendering, themes but no configurable syntax grammar.
- **vs Thot**: the 60K stars against a $0 product is the clearest demand signal in the category — enormous appetite for a polished markdown editor, weak monetization by the incumbents serving it.

## Ring 2 — Browser-First Markdown Tools

### HackMD (and CodiMD / HedgeDoc lineage)

- **Price/model**: free forever tier (unlimited notes, 3 teammates); **Prime $5/seat/mo annual**; Enterprise custom ([pricing](https://homepage.hackmd.io/pricing)). No AI features on any tier.
- **Platform**: browser-first by design — split-pane CodeMirror source + preview with real-time collab; mobile apps; self-hosted enterprise.
- **Team/scale**: Taipei, founded 2015, [~7 employees](https://pitchbook.com/profiles/company/279676-09), only [~$370K ever raised](https://www.crunchbase.com/organization/hackmd) — a micro-company.
- **Trajectory 2024–2026**: **active** — 2025 shipped share permissions, tag management; 2026 direction is serving clean markdown *to AI agents* via HTTP content negotiation ([2025 recap](https://hackmd.io/blog/2025/12/31/2025-recap)). Lineage: CodiMD near-dormant (last push Oct 2025); community fork HedgeDoc 1.x maintenance-only with **2.0 still unreleased after a multi-year rewrite** (~88% milestone complete Apr 2026) ([hedgedoc.org/releases](https://hedgedoc.org/releases/)).
- **Wedge**: developer/community collaborative markdown with GitHub push/pull; the closest thing to "browser-first markdown as source of truth" with a business attached.
- **vs Thot**: markdown is genuinely the source of truth in a CodeMirror pane — but the source pane's theme is product-fixed, not user-customizable; positioning is docs-for-teams, not a writing environment; and its AI posture is "be readable by agents," not "collaborate with them."

### StackEdit

- **Price/model**: free, no paid tier ([stackedit.io](https://stackedit.io/)); one-person side project.
- **Traction/trajectory**: [23.1K GitHub stars but last commit July 2023](https://api.github.com/repos/benweet/stackedit); users openly asking ["Project abandoned?"](https://github.com/benweet/stackedit/issues/1876) — **dormant/abandoned**, site still up.
- **vs Thot**: the historical incumbent of exactly the "browser markdown editor" category is unmaintained — a 23K-star audience with no active owner. Its inline rich highlighting of raw source was the closest prior art to source-is-the-view on the web.

### Smaller browser-first finds

- **SilverBullet** ([silverbullet.md](https://silverbullet.md/)): open-source, self-hosted, genuinely browser-based, markdown-files-as-truth, CodeMirror 6, offline-first PWA, active in 2026 — the closest philosophical match to Thot, but self-hosting-required (nerd-only distribution) and highlighting is live-preview style, not exposed user-themeable token maps.
- **Dillinger** ([dillinger.io](https://dillinger.io/)): utility split-pane editor, [8.3K stars, revived with pushes as recent as Jun 2026](https://api.github.com/repos/joemccann/dillinger); no deep theming.
- **Milkdown / Nuclino / Vrite**: WYSIWYG-first frameworks/products; raw-source editing absent or bolt-on ([Milkdown discussion](https://github.com/orgs/Milkdown/discussions/1232)).
- The building blocks for IDE-grade theming are freely available (CodeMirror 6 HighlightStyle/tag system — [codemirror.net/examples/styling](https://codemirror.net/examples/styling/)); **nobody has shipped them as a polished consumer web writing product**.

## Ring 3 — Substitutes

### Craft

- **Price/model** ([craft.do/pricing](https://www.craft.do/pricing)): Free (1,500 blocks, 15 AI credits); **Plus $8/mo** (unlimited, 50 AI credits/mo); Family $15/mo; Team $50/mo. AI is credit-metered inside plans — and can run free on **Apple on-device Foundation Models**; BYO OpenAI/Anthropic API keys supported.
- **Platforms**: native-first Apple heritage (Mac App of the Year 2021 — [apple.com](https://www.apple.com/newsroom/2021/12/app-store-awards-honor-the-best-apps-and-games-of-2021/)), now Windows/Android/web.
- **Scale**: Luki Labs, Budapest, [~35 employees, $20.2M raised](https://tracxn.com/d/companies/craft/__AVNDhgkBGwq-MK-0dMb7tEPFrQlg82RPJioNnMejDIg); 300K+ users at the 2021 award, no current figure.
- **Trajectory**: **active** — AI assistant with model tiers, MCP connections to Claude/ChatGPT/Cursor in 2026.
- **vs Thot**: block-based, not markdown-native — markdown is import/export conversion; no raw-source view. It is what "beautiful Apple-lean docs" looks like when markdown is *not* the truth; its MCP work makes it an emerging AI-adjacent rival on Thot's third-wave turf.

### Notion

- **Price/model** ([notion.com/pricing](https://www.notion.com/pricing)): Free; **Plus $10/member/mo annual**; **Business $20/member/mo annual — full Notion AI bundled only here** since the [standalone $8–10 AI add-on was killed May 13, 2025](https://www.usecarly.com/blog/notion-ai-pricing-change/); Custom Agents metered at $10 per 1,000 credits.
- **Scale/traction**: [100M+ users (crossed 2024), ~4M paying](https://sacra.com/c/notion/), [$11B valuation via Jan 2026 tender](https://www.cnbc.com/2026/05/19/notion-cnbc-disruptor-50-ranking.html); ~$400M 2024 revenue ([sqmagazine](https://sqmagazine.co.uk/notion-statistics/)); ~4% free-to-paid conversion is the category ceiling case.
- **Trajectory**: **aggressively active**, pivoting AI-first and upmarket; offline mode only arrived Aug 2025 and only in the apps, not the browser ([notion.com releases](https://www.notion.com/releases/2025-08-19)).
- **vs Thot**: blocks are the truth and markdown export is **structurally lossy** — toggles flatten, callouts degrade, databases become CSV, links break ([notion.com help](https://www.notion.com/help/import-data-into-notion), [documented quirks](https://mdstill.com/blog/notion-markdown-export-quirks)). For the AI-agent workflow where files must round-trip through Claude/git, this lossiness is Thot's cleanest attack line against the biggest player.

### Google Docs and Microsoft Word (the incumbents)

- **Docs markdown**: [Jul 2024 shipped import/export/copy-paste of markdown](https://workspaceupdates.googleblog.com/2024/07/import-and-export-markdown-in-google-docs.html) — a conversion layer, off by default, internal model still the truth; nothing markdown-specific shipped since. AI: [Gemini bundled into all Workspace Business/Enterprise plans Jan 2025 with ~17–22% price raises](https://9to5google.com/2025/01/15/google-workspace-price-increase-2025/) (Starter $8.40, Standard $16.80, Plus $26.40 monthly-flexible).
- **Word markdown**: **essentially none, still, in 2026** — no native .md open/save; a cottage industry of "paste Copilot markdown into Word" converters exists precisely because Copilot outputs markdown Word won't render ([office-watch.com](https://office-watch.com/2026/convert-markdown-to-word/), [unmarkdown.com](https://unmarkdown.com/copilot-to-word)). Copilot: $30/user/mo enterprise add-on; SMB SKU ~$21; consumer Copilot Pro retired for ~$19.99 Microsoft 365 Premium (consultant-sourced, unverified against microsoft.com).
- **vs Thot**: both incumbents treat markdown as an interchange annoyance. Their AI-writing bundling raised prices for everyone, which softens price sensitivity around AI-inclusive tiers generally.

### VS Code (the free power-user option)

- **Price**: free; [vscode.dev runs fully in the browser with theme extensions working](https://code.visualstudio.com/blogs/2021/10/20/vscode-dev) — the only browser experience today with true IDE-grade token theming of markdown source.
- **Ecosystem**: [Markdown All in One 5M+ installs, active](https://marketplace.visualstudio.com/items?itemName=yzhang.markdown-all-in-one); Foam alive but alpha-grade; **Dendron in maintenance mode since Mar 2023** — the team [failed to find product-market fit selling markdown tooling to devs inside an IDE](https://github.com/dendronhq/dendron/discussions/3890).
- **vs Thot**: VS Code is simultaneously the benchmark (TextMate/semantic token theming is the depth Thot is matching) and the anti-goal (it is an IDE, not a writing environment — no writing-first UX, no document-native AI collaboration). Dendron's failure is a caution about selling *to developers inside the IDE*; Thot's bet is the opposite — bringing IDE affordances *out* to a writing surface.

---

## Comparison Snapshot

| Product | Model | Entry price | Web | Gen-AI in-app | Source-view depth |
|---|---|---|---|---|---|
| Typora | one-time | $14.99 | no | no | live-render, CSS themes |
| iA Writer | one-time/platform | $19.99–49.99 | no | no (anti) | linguistic highlight |
| Ulysses | subscription | $39.99/yr | no | no | own markup, semi-WYSIWYG |
| Bear | freemium sub | $29.99/yr | beta | no (MCP interop) | inline hybrid |
| Obsidian | free + paid sync | $48/yr Sync | no | plugins only | CodeMirror + CSS |
| Zettlr | free OSS | $0 | no | no | CodeMirror source |
| MarkText | free OSS | $0 | no | no | WYSIWYG |
| HackMD | freemium sub | $60/yr | yes | no | CodeMirror, fixed theme |
| StackEdit | free (dead) | $0 | yes | no | inline rich source |
| Craft | freemium sub | $96/yr | yes | credits | none (blocks) |
| Notion | freemium sub | $120/yr | yes | Business tier | none (blocks, lossy) |
| VS Code | free | $0 | yes | Copilot | full IDE theming |

---

## Gap Analysis — Where Thot Is Uncontested

**The three-way intersection is empty.** Verified across the full field, August 2026:

1. **IDE-grade, user-configurable semantic highlighting of markdown source**: only VS Code truly has it, and it is an IDE. Among writing apps, Obsidian gets closest but requires CSS/plugin literacy; iA's highlighting is linguistic, not syntactic; everyone else offers stylesheet-level theming at best. **No writing product lets a non-developer say "make sentence-ending periods bright blue" and get it.**
2. **Browser-first with markdown as source of truth**: the field is HackMD (7 people, docs-for-teams positioning, fixed theme), StackEdit (dead since 2023), SilverBullet (self-host only), Dillinger (utility-grade), vscode.dev (an IDE). Every funded player (Notion, Craft, Google, Microsoft) treats markdown as a lossy conversion around a richer internal model. **The "polished consumer web writing product where the raw markdown is the document" slot is structurally vacant.**
3. **Live AI collaboration in the document**: literally nobody in the field ships it. The 2025–26 pattern is interop-at-arm's-length (Bear's MCP server, Craft's MCP connections, HackMD serving markdown *to* agents) or outright refusal (iA's Authorship, Obsidian's "community over AI"). Google/Notion bundle AI assistants, but as sidebar features on non-markdown models. **"Work with Claude live in the file, the way you work with a colleague in a Google Doc" has no incumbent.**

**Why the gap persists (and what that warns)**: markdown-as-truth products are built by micro-teams (Obsidian 8, HackMD 7, Shiny Frog ~12, Typora/Zettlr solo) who monetize small and move carefully; the funded players' economics push them toward block models and team seats. The gap is real but so is the implied ceiling — nobody has demonstrated venture-scale revenue on markdown-native editing (Obsidian's estimated ~$25M ARR is the known maximum). Thot's opportunity thesis should therefore lean on the *new* demand vector — the AI-interchange workflow (see POSITIONING.md) — rather than on out-executing incumbents for the existing PKM audience.

**Nearest threats to watch**: Bear (MCP server shipped, Lettera markdown editor in beta — one strategic decision away from the same intersection), Obsidian (has the editor depth and the audience; only its anti-AI stance and no-web architecture keep it out), Craft (Apple-lean + MCP + funding), and HackMD (owns browser+markdown+collab, tiny but pointed at agents).

---

## Open Research Items

- Typora developer identity and any traction numbers (nothing official exists; consider scraping community proxies).
- iA Writer Windows price ($29.99 is third-party sourced) and exact current headcount.
- Obsidian's real MAU/Discord/plugin numbers — all current figures are one secondary blog; the ~$25M ARR estimate likewise.
- Ulysses free-trial length, grammar-engine identity (LanguageTool?), and any subscriber counts (never disclosed).
- MarkText revival narrative (original developer's return is inferred from release authorship and AUR notes, not stated in-repo).
- Whether HackMD/HedgeDoc allow any end-user source-pane theme customization (inferred not, from docs absence; verify by testing the apps).
- Bear Web beta's feature completeness and timeline out of beta; whether Pro-gating changes at GA; Lettera's pricing when it ships.
- Notion's true ARR (~$600M is a [getlatka](https://getlatka.com/companies/notion) model) and reconciliation of conflicting 2025–26 Business-tier price-change claims.
- Microsoft consumer Copilot SKU state verified against microsoft.com directly.
- Hands-on audit of each competitor's actual highlighting depth (this pass relied on docs, not app testing).
