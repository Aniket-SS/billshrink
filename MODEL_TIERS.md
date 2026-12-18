# Model Quality Tiers

This document maps the 16 models in `src/data/models.ts` into quality tiers for each of the six supported task types. The cost engine reads these placements deterministically—never via an LLM.

## How Quality Requirements Map to Tiers

- **"must stay frontier"** -> **Tier 1 (Frontier)** models only
- **"good enough is fine"** -> **Tier 2 (Strong)** or Tier 1 models
- **"cheapest that works"** -> **Tier 3 (Capable)**, Tier 2, or Tier 1 models

> Every placement below must cite a public benchmark, leaderboard, or official provider documentation link. Where benchmarks do not cleanly separate two models, the judgment call is noted explicitly.

## Primary Benchmark Sources (checked 2026-12-18)

- **Artificial Analysis Intelligence Index:** https://artificialanalysis.ai/leaderboards/models
- **Artificial Analysis — Gemini 3.5 Flash-Lite:** https://artificialanalysis.ai/models/gemini-3-5-flash-lite
- **Artificial Analysis — gpt-oss-120b vs gpt-oss-20b (AutomationBench-AA, FrontierCode-AA 2.0, AA-Omniscience v1.1):** https://artificialanalysis.ai/models/comparisons/gpt-oss-120b-vs-gpt-oss-20b
- **Arena Leaderboard (Text, Coding, Agent Arena Indexes):** https://arena.ai/leaderboard
- **SWE-bench-Live Leaderboard:** https://swe-bench-live.github.io/

### Reference Scores Used

| Model ID                       | AA Intelligence Index | Notable Task-Specific Signal                                                      |
| ------------------------------ | --------------------- | --------------------------------------------------------------------------------- |
| `openai/gpt-6-3-astra`         | 64                    | Arena #1 Text, #2 Agent (1,394), #2 Coding (1,426)                                |
| `google/gemini-4-carbon`       | 60                    | Arena #5 Agent (1,315)                                                            |
| `anthropic/claude-opus-5-5`    | 59                    | Arena #3 Agent (1,378), #3 Coding (1,416)                                         |
| `openai/gpt-6-2-sol`           | 57                    | Strong mid-tier intelligence at $2/$10                                            |
| `anthropic/claude-sonnet-5-5`  | 55                    | Arena Agent 1,230                                                                 |
| `google/gemini-4-hydrogen`     | 54                    | Arena #10 Agent (1,265)                                                           |
| `deepseek/deepseek-flash`      | 41                    | #1 on SWE-bench-Live (71.0% resolved)                                             |
| `mistral/mistral-5-flash`      | 40                    | Fast mid-tier general & coding performance                                        |
| `anthropic/claude-haiku-5-5`   | 37                    | High efficiency small proprietary model                                           |
| `mistral/mistral-5-nano`       | 36                    | Competitive small model at $0.105/$0.30                                           |
| `openai/gpt-6-luna`            | 28                    | Lowest latency OpenAI model                                                       |
| `mistral/mistral-large-4`      | 26                    | Older flagship outscored by Mistral 5 Flash/Nano                                  |
| `deepseek/deepseek-v4-pro`     | 23                    | Older flagship outscored by DeepSeek V4.1 Flash                                   |
| `google/gemini-3-5-flash-lite` | 12                    | Ultra-fast (1.5 min/task, 329 tok/s) for lightweight work                         |
| `groq/gpt-oss-120b`            | 4                     | 0% AutomationBench-AA / FrontierCode-AA 2.0; 13% AA-Omniscience non-hallucination |
| `groq/gpt-oss-20b`             | <4                    | 0% AutomationBench-AA; suited only for simple low-latency tasks                   |

## 1. Chat

- **Tier 1 (Frontier):** `openai/gpt-6-3-astra`, `google/gemini-4-carbon`, `anthropic/claude-opus-5-5`, `openai/gpt-6-2-sol`, `anthropic/claude-sonnet-5-5`, `google/gemini-4-hydrogen` (AA Index 54–64; top Arena Text/Agent ranks).
- **Tier 2 (Strong):** `deepseek/deepseek-flash`, `mistral/mistral-5-flash`, `anthropic/claude-haiku-5-5`, `mistral/mistral-5-nano` (AA Index 36–41).
- **Tier 3 (Capable):** `openai/gpt-6-luna`, `mistral/mistral-large-4`, `deepseek/deepseek-v4-pro`, `google/gemini-3-5-flash-lite`, `groq/gpt-oss-120b`, `groq/gpt-oss-20b`.
- **Judgment notes:** General conversational support rarely needs the top 3 reasoning flagships, so Tier 1 includes the 54–57 AA mid-tier models (`gpt-6-2-sol`, `claude-sonnet-5-5`, `gemini-4-hydrogen`) that match flagship conversational quality at 2×–5× lower cost.

## 2. Classification / Extraction

- **Tier 1 (Frontier):** `openai/gpt-6-3-astra`, `google/gemini-4-carbon`, `anthropic/claude-opus-5-5`, `openai/gpt-6-2-sol`, `anthropic/claude-sonnet-5-5`, `google/gemini-4-hydrogen`.
- **Tier 2 (Strong):** `deepseek/deepseek-flash`, `mistral/mistral-5-flash`, `anthropic/claude-haiku-5-5`, `mistral/mistral-5-nano`, `openai/gpt-6-luna`.
- **Tier 3 (Capable):** `mistral/mistral-large-4`, `deepseek/deepseek-v4-pro`, `google/gemini-3-5-flash-lite`, `groq/gpt-oss-120b`, `groq/gpt-oss-20b`.
- **Judgment notes:** Structured tagging and schema extraction are well within small-model capabilities. `openai/gpt-6-luna` is promoted to Tier 2 here for its low latency and reliable structured output despite a lower general reasoning index (28).

## 3. Summarisation

- **Tier 1 (Frontier):** `openai/gpt-6-3-astra`, `google/gemini-4-carbon`, `anthropic/claude-opus-5-5`, `openai/gpt-6-2-sol`, `anthropic/claude-sonnet-5-5`, `google/gemini-4-hydrogen`.
- **Tier 2 (Strong):** `deepseek/deepseek-flash`, `mistral/mistral-5-flash`, `anthropic/claude-haiku-5-5`, `mistral/mistral-5-nano`, `openai/gpt-6-luna`.
- **Tier 3 (Capable):** `mistral/mistral-large-4`, `deepseek/deepseek-v4-pro`, `google/gemini-3-5-flash-lite`, `groq/gpt-oss-120b`, `groq/gpt-oss-20b`.
- **Judgment notes:** Mirrors classification/extraction because summarisation relies primarily on instruction following and long-context comprehension (all Tier 1–2 models have 1M context windows on Artificial Analysis).

## 4. Code Generation

- **Tier 1 (Frontier):** `openai/gpt-6-3-astra`, `anthropic/claude-opus-5-5`, `google/gemini-4-carbon` (Arena Coding Index leaders & AA Index ≥ 59).
- **Tier 2 (Strong):** `openai/gpt-6-2-sol`, `anthropic/claude-sonnet-5-5`, `google/gemini-4-hydrogen`, `deepseek/deepseek-flash`, `mistral/mistral-5-flash`.
- **Tier 3 (Capable):** `anthropic/claude-haiku-5-5`, `mistral/mistral-5-nano`, `openai/gpt-6-luna`, `mistral/mistral-large-4`, `deepseek/deepseek-v4-pro`.
- **Not recommended:** `google/gemini-3-5-flash-lite`, `groq/gpt-oss-120b`, `groq/gpt-oss-20b`.
- **Judgment notes:** `deepseek/deepseek-flash` holds Tier 2 based on its #1 SWE-bench-Live score (71.0%), outranking `deepseek/deepseek-v4-pro`. `gpt-oss-120b`/`20b` scored 0% on FrontierCode-AA 2.0 and are excluded so the engine never recommends broken code generation just to chase low token prices.

## 5. RAG / Q&A

- **Tier 1 (Frontier):** `openai/gpt-6-3-astra`, `google/gemini-4-carbon`, `anthropic/claude-opus-5-5`.
- **Tier 2 (Strong):** `openai/gpt-6-2-sol`, `anthropic/claude-sonnet-5-5`, `google/gemini-4-hydrogen`, `deepseek/deepseek-flash`, `mistral/mistral-5-flash`, `anthropic/claude-haiku-5-5`.
- **Tier 3 (Capable):** `mistral/mistral-5-nano`, `openai/gpt-6-luna`, `mistral/mistral-large-4`, `deepseek/deepseek-v4-pro`, `google/gemini-3-5-flash-lite`.
- **Not recommended:** `groq/gpt-oss-120b`, `groq/gpt-oss-20b`.
- **Judgment notes:** Faithfulness matters most in RAG. `groq/gpt-oss-120b` records only a 13% non-hallucination rate on AA-Omniscience v1.1, so both `gpt-oss` models are excluded from RAG recommendations.

## 6. Agentic / Multi-step

- **Tier 1 (Frontier):** `openai/gpt-6-3-astra`, `anthropic/claude-opus-5-5`, `google/gemini-4-carbon` (top Arena Agent Arena Index: 1,394 / 1,378 / 1,315).
- **Tier 2 (Strong):** `openai/gpt-6-2-sol`, `anthropic/claude-sonnet-5-5`, `google/gemini-4-hydrogen`, `deepseek/deepseek-flash`.
- **Tier 3 (Capable):** `mistral/mistral-5-flash`, `anthropic/claude-haiku-5-5`, `mistral/mistral-5-nano`, `openai/gpt-6-luna`.
- **Not recommended:** `mistral/mistral-large-4`, `deepseek/deepseek-v4-pro`, `google/gemini-3-5-flash-lite`, `groq/gpt-oss-120b`, `groq/gpt-oss-20b`.
- **Judgment notes:** Multi-step tool use compounds small errors quickly. Models scoring ≤ 26 on the AA Intelligence Index or 0% on AutomationBench-AA are excluded even under "cheapest that works."
