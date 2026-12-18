# Pricing sources

All prices are **USD per 1M tokens**, taken from each provider's official pricing page. Every price in
`src/data/models.ts` appears here with its URL and the date it was checked.

## Scope and simplifications

- Standard, global, pay-as-you-go rates only. Excluded: regional or data-residency surcharges,
  priority or fast tiers, flex tiers, volume or enterprise discounts, and promotional prices that end soon.
- Token counts are assumed equal across models. Tokenizers differ (Anthropic states that Claude 4.7+ models
  produce about 30% more tokens for the same text), so real savings can differ somewhat from the estimates.
- Where a provider charges nothing extra to write to the cache, the cache write price is recorded as equal to
  the input price.
- Cache storage fees (Google, per hour) are ignored.
- Meterline committed-capacity discount: a flat 20% off list price, as stated in the assignment brief. It is an assumption from the brief, not a provider price.

## Anthropic

- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K tokens) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching (Opus 5.5): write $5 (5-minute) / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching (Sonnet 5.5): write $2.50 (5-minute) / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching (Haiku 5.5): write $0.125 (5-minute) / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch (Opus 5.5): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch (Sonnet 5.5): input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch (Haiku 5.5): input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch + cache read (derived, not listed): Opus 5.5 $0.10, Sonnet 5.5 $0.05, Haiku 5.5 $0.005 per 1M tokens. Derived as half of the cache read price, because the page states that cache multipliers stack with the Batch API discount — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Not included: Claude Fable 5.2 ($8 / $40), which sits above Opus. Opus 5.5 is used as the flagship.

## OpenAI

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching (Astra): write $10 (30-minute) / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching (Sol): write $2.50 (30-minute) / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching (Luna): write $0.125 (30-minute) / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Batch (Astra): input $4 / output $20, cached input $0.20 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Batch (Sol): input $1 / output $5, cached input $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Batch (Luna): input $0.05 / output $0.25, cached input $0.005 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Not included: GPT-6.1 Terra ($1 / $5), kept out to hold three models per provider.

## Google (Gemini)

- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Prompt caching (Carbon): write $4 (no write fee; recorded as the input price) / read $0.20 per 1M tokens, implicit caching only — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Prompt caching (Hydrogen): write $1.50 (no write fee; recorded as the input price) / read $0.075 per 1M tokens, implicit caching only — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Prompt caching (Flash-Lite): write $0.30 (no write fee; recorded as the input price) / read $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Batch (Carbon): input $2 / output $10, cached input $0.10 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Batch (Hydrogen): input $0.75 / output $3.75, cached input $0.0375 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Batch (Flash-Lite): input $0.15 / output $1.25, cached input $0.015 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-18
- Time-bound: the page says Gemini 4 cache writes cost 1.25x the input price starting 2027-01-12. The prices above are those in effect now.
- Not included: Gemini 4 Neon ($3 / $15), and Gemini 3.8 Flash and 3.6 Flash, which have promotional prices that change on 2027-01-01.

## Mistral

- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral 5 Flash: input $0.21 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral 5 Nano: input $0.105 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Prompt caching (Large 4): write $0.70 (no write fee shown; recorded as the input price) / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Prompt caching (5 Flash): write $0.21 (no write fee shown; recorded as the input price) / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Prompt caching (5 Nano): write $0.105 (no write fee shown; recorded as the input price) / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Batch (Large 4): input $0.35 / output $1.05, cached input $0.035 per 1M tokens — https://docs.mistral.ai/inference/pricing (Batch tab) — checked 2026-12-18
- Batch (5 Flash): input $0.105 / output $0.30, cached input $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing (Batch tab) — checked 2026-12-18
- Batch (5 Nano): input $0.0525 / output $0.15, cached input $0.00625 per 1M tokens — https://docs.mistral.ai/inference/pricing (Batch tab) — checked 2026-12-18

## DeepSeek

- DeepSeek V4 Pro (deepseek-v4-pro): input $1.32 / output $3.96 per 1M tokens (peak rate; off-peak is half) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-18
- DeepSeek V4.1 Flash (deepseek-flash): input $0.30 / output $1.20 per 1M tokens (peak rate; off-peak is half) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-18
- Prompt caching (V4 Pro): write $1.32 (no write fee shown; recorded as the input price) / read $0.044 per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-18
- Prompt caching (V4.1 Flash): write $0.30 (no write fee shown; recorded as the input price) / read $0.006 per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-18
- Batch: no batch API or batch price listed on the page, so `batch: null`.
- Peak hours are 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday. The peak rate is used so estimates stay conservative.

## Groq (hosted open-weight models)

- GPT-OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
- GPT-OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
- Prompt caching (both models): no additional cost to write; 50% discount on cached input tokens. GPT-OSS 120B read $0.165, GPT-OSS 20B read $0.085 per 1M tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-18
- Batch (both models): 50% discount on synchronous prices. GPT-OSS 120B input $0.165 / output $0.355, GPT-OSS 20B input $0.085 / output $0.18 per 1M tokens — https://console.groq.com/docs/batch — checked 2026-12-18
- Batch and prompt caching do **not** stack on Groq: all batch tokens are billed at the batch rate regardless of cache status — https://console.groq.com/docs/batch — checked 2026-12-18
- Not included: Llama 3.3 70B and Llama 3.1 8B (the models page lists "Contact Sales" and no public price) and Qwen3.8-27B (preview model).

<!-- ## Documented gaps

- **DeepSeek has no mid-tier model.** The page lists only two models, so DeepSeek has a flagship and a small entry.
- **Groq has no mid-tier model with a public price.** The only priced open-weight models are GPT-OSS 120B and 20B.
- The model-catalogue test records both gaps in `DOCUMENTED_GAPS`.

## Verification log

| Provider  | Page opened and compared | Date |
| --------- | ------------------------ | ---- |
| Anthropic |                          |      |
| OpenAI    |                          |      |
| Google    |                          |      |
| Mistral   |                          |      |
| DeepSeek  |                          |      |
| Groq      |                          |      | -->
