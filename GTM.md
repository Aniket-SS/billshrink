# Go-To-Market Plan — BillShrink

## Exact Target User

A **Founding Engineer, Staff Engineer, or CTO at a Seed to Series A B2B SaaS company (10–45 employees)** running 2–5 LLM-powered workflows in production (such as a customer support copilot, document extraction pipeline, or internal RAG assistant) and spending **$3,000–$25,000/month** across OpenAI, Anthropic, or Google APIs. They are too small to have a dedicated FinOps team, but large enough that a $10k API invoice visibly compresses gross margin.

## The Moment They Need This Tool

It happens in the first week of the month when the OpenAI or Anthropic invoice lands in `#finance` or `#engineering`—30–50% higher than the month before—or two days before a board update when a founder asks why AI COGS spiked. The engineer opens a browser and searches _"reduce OpenAI API bill"_, _"Claude Opus vs Sonnet cost calculator"_, or _"prompt caching savings calculator"_, or asks in an engineering Slack: _"Which cheaper model actually holds up for ticket classification?"_

## Where They Spend Time Online

- **Hacker News** (especially `Show HN` infrastructure and pricing threads)
- **Discord & Slack communities:** Latent Space Discord, MLOps Community Slack, AI Engineer Slack, and YC/founder Slack channels
- **Subreddits:** `r/LLMDevs` and `r/LocalLLaMA`
- **Newsletters:** TLDR AI, Pragmatic Engineer, Ben's Bites, and Latent Space
- **X / Twitter:** AI engineering and startup CTO lists following provider pricing drops and Artificial Analysis benchmark updates

## First 100 Users in 30 Days ($0 Paid Budget)

1. **Days 1–7 — `Show HN` Launch (target: 45–60 users):** Post _"Show HN: BillShrink – Deterministic LLM API cost calculator (16 models, real cache/batch stacking rules, no login)"_. Lead with two concrete findings engineers immediately care about: Groq does not stack prompt caching with batch pricing, and newer small models like DeepSeek V4.1 Flash outscore older flagships on SWE-bench-Live.
2. **Days 8–15 — Public Teardown Threads (target: 25–35 users):** Publish 3 short, concrete teardowns on X and LinkedIn showing real workload math (e.g., a 40k-chat support bot + 200k nightly ticket tagger) linking directly to live `/r/[id]` shareable URLs so the dynamic dark-emerald Open Graph savings card drives clicks.
3. **Days 16–30 — High-Intent Community & Direct Outreach (target: 25–35 users):** Reply helpfully (not spammy) to active API-bill threads in `r/LLMDevs`, MLOps Community Slack, and Latent Space Discord with pre-calculated `/r/[id]` links. Send 30 personalized LinkedIn/X DMs to Seed/Series A CTOs offering a 30-second audit of their current model mix.

## One Distribution Channel Only Meterline Could Use

**Meterline's Anonymized "LLM Waste Index" & Customer Benchmark Loop.** Because Meterline operates a production routing gateway and committed-capacity pool across real engineering teams, it observes actual production token ratios, cache hit rates, and model-downgrade win rates that no standalone calculator can see. Meterline can publish a quarterly vertical benchmark (_"How much Seed/Series A SaaS teams overpay on support & RAG prompts"_) and embed a personalized BillShrink link inside outbound CFO/CTO benchmark notes—turning proprietary gateway telemetry into a defensible acquisition moat.

## What Good Week-1 Numbers Look Like

- **180–250** unique visitors
- **80–110** completed cost calculations (~45% visitor-to-calculation rate)
- **16–22** saved reports with email captured (~20% post-result capture rate)
- **4–6** high-savings leads (> $1,000/mo) requesting a Meterline call
- **10%+** of saved `/r/[id]` URLs opened by at least one teammate (validating the share loop)
