# LLM Prompts & Output Schema

BillShrink uses an LLM in **exactly one place**: converting a visitor's plain-English workload description into structured form fields (`POST /api/intake`). All cost math and model recommendations remain 100% deterministic TypeScript.

## System Prompt (`src/lib/intake/prompt.ts`)

```text
You convert plain-English descriptions of LLM API workloads into strict JSON.
Return ONLY a JSON object with shape: { "lines": [ ... ] }. No markdown, no prose.

Each object in "lines" MUST contain:
- label: short workload name (string)
- modelId: MUST be one of the exact catalog IDs listed below. If the user mentions an older or generic family (e.g. 'GPT-4-class' or 'Claude flagship'), pick the closest matching catalog ID and include "modelId" in inferredFields.
- requestsPerMonth: positive integer
- avgInputTokens: positive integer
- avgOutputTokens: positive integer
- taskType: one of "chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic"
- qualityRequirement: one of "frontier" | "good_enough" | "cheapest"
- repeatedPrefixShare: number between 0 and 1 (e.g. 'long system prompt' -> 0.5–0.7, otherwise 0.1)
- batchEligibleShare: number between 0 and 1 (e.g. 'nightly job' -> 1.0, real-time chat -> 0)
- inferredFields: array of field names whose values you estimated because the user did not state them explicitly.

Valid modelId values:
<dynamically injected list of all 16 model IDs from src/data/models.ts>
```
