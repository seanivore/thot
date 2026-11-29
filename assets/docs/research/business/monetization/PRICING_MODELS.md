# Pricing Models — Landscape, Conversion Evidence, AI Monetization

**Created**: 2026-08-12
**Version**: v1.0
**Status**: Research Phase

---

## Scope & Method

Scope item 4 of the Phase-1 business research: what the prosumer writing/markdown market charges (verified on live pricing pages August 2026 where possible), which premium features actually convert, how AI features are monetized in 2026, which price points work — and a pressure-test of the floated Thot model (free/cheap core editor + subscription premium covering AI collab, sync, and native shells). Companion documents: `../market-positioning/COMPETITIVE_LANDSCAPE.md` and `../market-positioning/POSITIONING.md`.

---

## 1. The Current Pricing Landscape

### Free-core + paid-services (the Obsidian model)

- **Obsidian**: app [free without limits, no sign-up](https://obsidian.md/pricing); Sync Standard **$4/mo annual** ($5 monthly, 1GB), Sync Plus $8/mo (10GB, expandable); Publish $8/mo annual per site; Catalyst $25 one-time; commercial license **$50/user/yr made optional Feb 20, 2025** ([obsidian.md blog](https://obsidian.md/blog/free-for-work/)) — it survives as a voluntary support purchase.
- **HackMD**: free tier (unlimited notes, real-time collab); **Prime $5/seat/mo annual** ([hackmd.io/pricing](https://hackmd.io/pricing)).

### Sync-gated subscriptions

- **Bear**: Pro **$2.99/mo or $29.99/yr** — gates sync, encryption, advanced export, themes (official FAQ 404'd on fetch; corroborated [third-party 2026](https://costbench.com/software/note-taking/bear/)).
- **Ulysses**: **$5.99/mo or $39.99/yr**, all Apple devices; [students $10.99 per 6 months](https://ulysses.app/students/) ([pricing](https://ulysses.app/pricing/)).
- **Day One**: free tier capped at **1 device**; Silver $49.99/yr (sync + media), **Gold $74.99/yr adds AI** — note AI sits *above* sync in the tier ladder ([dayoneapp.com/pricing](https://dayoneapp.com/pricing/)).
- **Drafts**: Pro [$19.99/yr](https://forums.getdrafts.com/t/drafts-pro-now-only-19-99-usd-per-year/10898).

### One-time

- **iA Writer**: [Mac $49.99, Windows $29.99, iPhone/iPad $49.99, per platform; explicit "One Time ≠ Lifetime" — major versions repurchased](https://ia.net/writer/pricing).
- **Typora**: [$14.99 one-time, 3 devices](https://typora.io/).
- **Things 3**: [Mac $49.99, iPhone $9.99, iPad $19.99; sync free](https://culturedcode.com/things/).
- **Panic Nova**: [$99 + optional $49/yr for continued updates](https://nova.app/buy/) — the top of the one-time market, sustained only by dev tooling.
- Structural note: **none of the one-time apps run first-party sync infrastructure or hosted AI** — one-time revenue cannot fund ongoing server costs, which is exactly why iA and Panic both hedge with repurchase/renewal mechanics.

### Tiered SaaS with AI

- **Craft**: Free (1,500 blocks, **15 AI credits/mo**); Plus **$8/mo** (unlimited content, 50 AI credits/mo, better models); Family $15; Team $50 ([craft.do/pricing](https://www.craft.do/pricing)) — AI credit-metered *inside* flat tiers, with free Apple on-device model usage and BYO API keys as pressure valves.
- **Notion**: Free / Plus $10 / Business **$20/seat/mo** ([notion.com/pricing](https://www.notion.com/pricing)); on [May 13, 2025 Notion killed the ~$8–10 AI add-on and bundled full AI into Business and up](https://www.notion.com/releases/2025-05-13) — new Free/Plus users cannot buy AI at any price; newer agent features are again metered ($10 per 1,000 credits).
- **Todoist**: Pro **$5/mo annual** (raised from $4 in Dec 2025); AI included per-tier ([todoist.com/pricing](https://www.todoist.com/pricing)).

### The going rates

Four stable clusters: **$2.99–5.99/mo** (sync-anchored personal), **$8–12/mo** (workspace/AI/collab — crossing $6 requires AI or a second surface like publish/collab), **$20/seat** (team + AI), **$15–50 one-time per platform** (no services attached).

---

## 2. What Premium Features Actually Convert

- **Sync is the load-bearing unlock across the entire category**: Bear Pro is essentially sync; Day One's free tier is literally one-device; Obsidian's primary revenue line is Sync at $4–5 with Publish second. Obsidian is reported at [~$25M ARR with 7 people, no VC, no feature paywalls](https://finance.biggo.com/news/iVboYp0Bga3fZL9MJEv_) (unofficial; see Open Items) — revenue entirely from optional services *with free alternatives inside the same product* (BYO git/iCloud sync exists and people still pay for convenience; [kepano's own framing](https://x.com/kepano/status/1965449590641230252)).
- **Subscription pivots survive their backlash**: Ulysses' 2017 switch drew [~10,000 angry messages in 6 weeks](https://chartmogul.com/blog/how-ulysses-pulled-off-a-controversial-pivot-to-subscription/) and roughly 6 months of resentment ([TechCrunch](https://techcrunch.com/2017/08/11/popular-writing-app-ulysses-switches-to-subscription-model/), [their own rationale](https://medium.com/building-ulysses/why-were-switching-ulysses-to-subscription-47f80b07a9cd)); the team called it a success and never reverted. Lesson for Thot: adding paid tiers to a free product later is fine *if the free product loses nothing* — the burn comes from taking things away overnight.
- **RevenueCat benchmarks** ([State of Subscription Apps 2025](https://www.rocketshiphq.com/revenuecat-state-of-subscription-apps-2025-summary/), [2026](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026/), [2026 productivity cut](https://www.revenuecat.com/state-of-subscription-apps-2026-productivity/)):
  - Freemium download-to-paid median **2.1–2.2%** vs hard-paywall **10.7–12.1%**; hard-paywall revenue per install **8x higher** at day 60 ($3.09 vs $0.38). A generous free tier is top-of-funnel marketing, not a revenue base.
  - Long trials (17–32 days) convert at **42.5%** median vs 25.5% for under-4-day trials.
  - Productivity category: median monthly price **~$10**; **77% of revenue from monthly plans** (highest of any category — plan monthly-first pricing psychology); median realized LTV per payer ~$24.95 after one month; deliberate buyers (slowest same-day trial starts).
  - **AI features: +41% Year-1 realized LTV per payer, but AI-app monthly plans retain 36% worse over 12 months** — AI sells, then churns.
- No disclosed conversion rates from Obsidian, Bear, iA, or post-pivot Ulysses exist anywhere (flagged in Open Items) — the RevenueCat aggregates are the best available proxy.

---

## 3. AI-Feature Monetization Patterns, 2026

### (a) BYO-key / BYO-subscription

- **Zed**: editor free forever; works with external keys from [a dozen providers at no Zed charge; Zed Pro $10/mo with $5 tokens included, then API-list-price+10%](https://zed.dev/pricing). **Obsidian**: all AI is community plugins with user-supplied keys — the vendor carries zero AI COGS. Counter-example: [Raycast gates BYOK to paid tiers](https://www.raycast.com/pricing) — BYO can *itself* be a paid feature.
- **BYO-Claude-subscription specifically — the plank Thot's plan leans on**: "Sign in with Claude" OAuth exists and [dozens of third-party tools use it](https://fazm.ai/blog/claude-third-party-apps), **but** Anthropic's current Agent SDK docs state: *"Unless previously approved, Anthropic does not allow third party developers to offer claude.ai login or rate limits for their products, including agents built on the Claude Agent SDK"* ([code.claude.com docs](https://code.claude.com/docs/en/agent-sdk/overview)). The billing seam has churned twice in ~12 months: third-party OAuth harnesses were moved onto a separate prepaid ["extra usage credits" balance](https://www.trendingtopics.eu/anthropic-openclaw-paywall/), then in **May 2026** partially reversed with ["Agent SDK credits" inside paid subscriptions that users can allocate to third-party agents](https://venturebeat.com/technology/anthropic-reinstates-openclaw-and-third-party-agent-usage-on-claude-subscriptions-with-a-catch). **Net: the rails exist and are trending toward legitimacy, but they require Anthropic approval and have been rewritten twice within a year — build the architecture so the auth/billing seam is swappable (subscription-OAuth ↔ API-key ↔ vendor-metered credits).**

### (b) Metered credits

- Stripe's recommended path for all new usage-based billing is **Metronome** (integrated into Stripe), explicitly covering prepaid credits/credit burndown and real-time metering, with the [Billing Meters API as the lower-level primitive](https://docs.stripe.com/billing/subscriptions/usage-based) — the "Stripe AI billing" tooling from the seed bucket's question is real and production-grade.
- In-product examples: Craft's 15/50 credits per tier, Notion's $10-per-1,000-credit agents, Zed's $5-included-then-metered Pro (URLs above).

### (c) Bundled flat subscription — with margin scars

- Notion abandoned its standalone AI add-on for bundling into a $20 tier; Day One holds AI at its top $74.99/yr tier. The cautionary tale is **Cursor, June 2025**: replacing "500 fast requests" with ~$20 of usage at API rates while keeping "unlimited" messaging produced surprise overage bills, mass backlash, and a [public CEO apology with refunds](https://cursor.com/blog/june-2025-pricing) ([timeline](https://www.wearefounders.uk/cursors-pricing-disaster-the-full-timeline-of-how-an-ai-coding-darling-burned-its-most-loyal-users/)). **Nobody credible still sells "unlimited AI" flat at prosumer prices.**

### The converged winning pattern for indie/prosumer

**Flat subscription for deterministic-cost features (sync, publish, shells) + capped/credited AI inside it + BYO-key/BYO-subscription as the pressure valve.** BYO removes AI COGS from the vendor entirely (Zed, Obsidian ecosystems); small credit allowances inside flat tiers cap downside while keeping onboarding frictionless (Craft, Zed); uncapped flat AI is the demonstrated failure mode (Cursor).

---

## 4. Price Points That Work — and Where Thot Should Anchor

- **$4–6/mo** buys sync parity with the expectations set by Obsidian ($4–5), Bear ($2.99), Ulysses ($3.33 effective annual), Todoist ($5), [Excalidraw+ ($6–7)](https://plus.excalidraw.com/pricing), HackMD ($5).
- **$8–12/mo** is defensible only when AI or a second surface (publish/collab) is in the tier — Craft $8, Zed Pro $10, Notion Plus $10, RevenueCat productivity median ~$10.
- **Against the AI-native beachhead segment specifically** (see POSITIONING.md): that audience already pays $20–200/mo for Claude/Cursor seats — for them, $8–10/mo for the markdown surface *around* their AI workflow is a rounding error, and BYO-subscription AI ("bring the Claude plan you already pay for") converts the AI COGS problem into a pure feature.
- **Evidence-based split for the floated $8-flat vs $5+BYO question**: hosted-AI-flat at $8 carries the Cursor-shaped COGS/churn risk (AI monthly plans retain 36% worse) unless credit-capped like Craft; $4–6 + BYO-AI matches every strong precedent and offloads COGS entirely. A two-lane premium ($5–6 with BYO-AI; $9–12 with hosted credits included) covers both without an unlimited promise anywhere.
- **Billing mechanics**: monthly-first (77% of productivity revenue is monthly), long trial (17–32-day trials convert at 42.5% vs 25.5% for short), annual as a discount option not the default ([RevenueCat 2026](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026/)).

---

## 5. Pressure-Test: Free Browser Editor + Paid Premium (AI Collab + Sync + Shells)

### Supporting precedents — the shape is proven

- **Excalidraw+** — the closest structural twin: free open-source editor forever + [Plus $6–7/mo for cloud sync, sharing, presentations, AI extras](https://plus.excalidraw.com/pricing); alive and growing.
- **Obsidian** — free unlimited editor + paid services sustains a profitable 7–8-person company at reported ~$25M ARR (unofficial).
- **tldraw** — [free app, monetizes the SDK via commercial licenses](https://tldraw.dev/pricing): free-app-paid-elsewhere also works, a lane if Thot's highlighting engine ever becomes licensable.
- **Actual Budget** — the failure case: [now fully open source and donation-run rather than a business](https://actualbudget.org/) — free-first without a services tier attached in time becomes a non-business.

### Risks, each with evidence

1. **Freemium conversion is brutal** — 2.1–2.2% median vs 10.7–12.1% hard-paywall; treat the free web editor as marketing and community (Obsidian's stated philosophy), and size revenue plans on low-single-digit conversion of *actives*, not downloads.
2. **AI as the headline paid feature churns** — +41% LTV but 36% worse retention; mitigate by anchoring the tier on sync (habitual, deterministic-cost, category-proven converter) with AI collab as the *differentiator* rather than the sole justification.
3. **Cannibalization is survivable when the paid tier sells services, not features** — Obsidian proves people pay for convenience even with free alternatives in the same product; keep the free editor genuinely full (matching Sean's stated trust posture) and charge for the things that cost money to run (sync servers, hosted AI, signed shell builds).
4. **The Claude-subscription dependency is the weakest plank** — requires prior Anthropic approval and the terms moved twice in 12 months ([Agent SDK docs](https://code.claude.com/docs/en/agent-sdk/overview), [May 2026 reversal](https://venturebeat.com/technology/anthropic-reinstates-openclaw-and-third-party-agent-usage-on-claude-subscriptions-with-a-catch)); architect the seam swappable and hold vendor-metered Stripe credits as the fallback lane. (Sean has explicitly accepted this risk in the kickoff doc; the research adds: keep the fallback pre-built, not hypothetical.)
5. **App Store friction currently favors this exact model (US)** — [since May 2025 US apps may link out to external web payment](https://techcrunch.com/2025/05/02/apple-changes-us-app-store-rules-to-let-apps-redirect-users-to-their-own-websites-for-payments), the zero-commission remedy survived a [SCOTUS stay denial May 6, 2026](https://www.cnbc.com/2026/05/06/supreme-court-declines-to-pause-order-holding-apple-in-contempt-in-epic-games-lawsuit.html), but [SCOTUS took the appeal June 30, 2026](https://tech-insider.org/apple-epic-supreme-court-2026/) — free shells + web-side Stripe subscription is legal and commission-free *today*; price so that a reversion to 15–27% commission doesn't break the model.
6. **Free-user support burden** — no published numbers exist for any comparable (flagged); observed mitigations are community-forum-first support (Obsidian) and no-account free tiers.
7. **Shells as a paid feature is unprecedented** — nobody in this market successfully charges for the native shell itself anymore (one-time apps sell the *whole product* that way, with no services); the evidence says shells belong *inside* the premium bundle as packaging/convenience (offline, native niceties, widgets), not as a separately priced SKU.

### Net read for the business plan

The floated model matches the strongest working precedents **with three amendments**: (1) anchor the paid tier on sync at the $5–6 price point with AI collab as the differentiator on top — or run two lanes ($5–6 BYO-AI / $9–12 hosted-credits); (2) never promise unlimited AI — credits or BYO, always; (3) fold shells into the premium bundle rather than pricing them. Free tier stays genuinely full-featured single-device local — which is simultaneously the trust posture, the Obsidian-proven growth engine, and the top of the funnel for a category where the browser-first demo is the acquisition advantage no competitor has.

---

## Open Research Items

- Obsidian's real revenue (the [~$25M ARR claim](https://finance.biggo.com/news/iVboYp0Bga3fZL9MJEv_) vs [Latka's ~$2M model](https://getlatka.com/companies/obsidian.md) — a 12x spread; no official figures).
- Bear's official pricing page 404'd — verify $2.99/$29.99 on bear.app directly; any Shiny Frog revenue detail.
- Exact date and primary-source confirmation of Anthropic's "extra usage credits" change (secondary sources conflict: April 2025 vs early 2026) and the current precise terms of Agent SDK credits + third-party approval process — **this directly gates Thot's premium-tier architecture; verify with Anthropic docs/contact before the build guide locks the auth seam**.
- Conversion rates/revenue splits for Obsidian Sync, Bear Pro, Day One, iA — none disclosed; RevenueCat aggregates are the standing proxy.
- HackMD Prime monthly (non-annual) price (inferred ~$8 from the "saves 37.5%" claim).
- Notion Business-tier AI inclusion rendered ambiguously on the live pricing page ("limited trial" labels) — basis is the May 13, 2025 release notes; re-verify when drafting the plan.
- RevenueCat 2026 productivity-category trial-to-paid and annual-price medians (not broken out in the public category page).
- Stripe Metronome/Billing Meters hands-on evaluation for the credits fallback lane (product research, not business research — route to the product track when the monetization build is planned).
- Direct evidence on free-user support cost per user — none found anywhere; revisit if the free tier's blast radius grows.
