# Automated Tests

## How to Run

Run the full test suite locally:

```bash
npm test
```

Run in watch mode during development:

```bash
npm run test:watch
```

All tests also run automatically on every push to `main` via `.github/workflows/ci.yml`.

## Test Inventory

| File                              | Tests | What It Covers                                                                                                                                                                                                                                                                                   |
| --------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/smoke.test.ts`           | 1     | Verifies Vitest runner and Zod schema validation wiring.                                                                                                                                                                                                                                         |
| `src/data/models.test.ts`         | 4     | Validates all 16 models against `ModelSchema`, unique IDs, provider tier coverage (with documented gaps), and pricing invariants (`cache.readPerM < inputPerM`, `batch <= list`).                                                                                                                |
| `src/lib/catalog/tiers.test.ts`   | 2     | Confirms every model in `MODELS` is mapped across all 6 task types with no orphan IDs, and every `(taskType, qualityRequirement)` pair has at least 3 eligible candidates.                                                                                                                       |
| `src/lib/engine/pricing.test.ts`  | 3     | Verifies exact baseline token math, 90/10 prompt caching math, and provider-specific batch stacking (Anthropic stacks cache + batch; Groq does not).                                                                                                                                             |
| `src/lib/engine/optimize.test.ts` | 5     | Proves sequential levers never double-count savings, validates model downgrade + top-3 candidates, enforces task-specific exclusions (`agentic` excludes `gpt-oss`), flags already-efficient workloads (< $50/mo), and verifies multi-line report aggregation + high-savings flag (> $1,000/mo). |
| `src/lib/intake/schema.test.ts`   | 3     | Parses fenced JSON LLM output into catalog-backed workload lines, rejects malformed JSON / unknown model IDs / out-of-range shares cleanly for manual fallback, and enforces per-IP rate limiting plus the hard daily spend cap.                                                                 |
| `src/lib/import/usageCsv.test.ts` | 4     | Parses and extrapolates OpenAI console usage CSVs to monthly volume, extracts Anthropic cache-read shares, maps legacy OpenAI/Anthropic model names to the verified catalog with warnings, and rejects malformed CSVs missing required token columns.                                            |

**Total:** 22 passing tests (8 on the cost engine, 3 on LLM intake validation and abuse guards, 4 on usage CSV import, and 7 on catalog/schema/tier integrity).
