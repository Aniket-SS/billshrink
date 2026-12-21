# Landing Page Copy — BillShrink

## Hero

- **Headline (6 words — limit ≤ 10):** Stop overpaying for frontier LLM tokens.
- **Subheadline (22 words — limit ≤ 25):** Compare 16 models across 6 providers with real caching, batch, and routing math—and see your exact annual savings in 30 seconds.

## Primary CTA

- **Primary button:** `Calculate my savings`
- **Optional AI intake CTA:** `Fill form with AI`

## Social Proof Block _(Mocked — clearly labeled for prototype)_

> **[Mocked Social Proof]**
> _"BillShrink showed us 68% of our spend was a nightly tagging job running on a frontier model. Moving it to a Tier 3 model with batch pricing cut $4,200/mo in one afternoon."_ — **Rohan M., Founding Engineer at Series A FinTech** _(mocked quote)_
>
> _"Trusted by 140+ engineering teams auditing $1.8M+ in monthly LLM API spend."_ _(mocked stat)_

## Frequently Asked Questions (5 Real Questions)

### 1. Is my data stored?

No login is required, and nothing is sent to our servers while you use the manual calculator—your form stays in your browser's `localStorage`. If you use the optional Plain-English AI intake, only that text snippet is sent to parse into form fields (never stored). We only save a report to our database if you explicitly submit your email _after_ viewing your results—and your email and company name are stripped from the public `/r/[id]` share link.

### 2. How accurate is this?

Every per-token, prompt-caching, and batch price is pulled directly from official provider pricing pages (verified `2026-12-18` and cited in `PRICING_SOURCES.md`). Levers are applied sequentially—downgrade, then caching, then batch, then routing—so savings are never double-counted, and provider-specific quirks (like Groq prohibiting cache + batch stacking) are enforced in code. Actual bills can still vary with real cache hit rates, tokenizer differences across providers, and prompt length spikes.

### 3. Does AI decide the cost math or model recommendations?

No. An LLM is used in exactly one optional step: turning a plain-English description into editable form fields (with every inferred field clearly marked for review). All pricing math, quality-tier filtering, and lever calculations run in 100% deterministic TypeScript.

### 4. How do you know a cheaper model won't break our quality?

We don't guess based on model size names. Every model is placed into task-specific quality tiers (`chat`, `classification/extraction`, `summarisation`, `code generation`, `RAG/Q&A`, `agentic`) backed by public Artificial Analysis, Arena Leaderboard, and SWE-bench-Live scores documented in `MODEL_TIERS.md`. Models that fail hallucination or agentic benchmarks are excluded from those tasks even if they are cheaper.

### 5. What if my setup is already efficient?

We tell you honestly. If your list-price savings come out under $50/month, BillShrink won't invent fake savings or push a sales call—we tell you switching isn't worth the engineering time right now and offer an optional price-drop alert for your stack instead.
