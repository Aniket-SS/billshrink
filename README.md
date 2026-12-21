# BillShrink

BillShrink is a deterministic LLM API cost optimizer that shows engineering teams how much they can cut from their monthly AI bill across 16 models and 6 providers. Users can describe their stack in plain English (pre-filling an editable form via a schema-validated LLM intake) or enter workloads manually, then get exact, non-overlapping savings from model tiering, prompt caching, batch pricing, difficulty routing, and committed capacity. Reports can be saved to Postgres, emailed via Resend, and shared via a PII-stripped public `/r/[id]` link with a dynamic Open Graph preview card.

- **Live App:** `[YOUR_PRODUCTION_VERCEL_URL]`
- **Demo Video (2–3 min):** `[YOUR_DEMO_VIDEO_URL]`
- **CI Status:** GitHub Actions (`.github/workflows/ci.yml`) — `format:check`, `lint`, `typecheck`, `test`, `build`

## Screenshots

| Calculator (Light Mode)                    | Results Breakdown (Dark Mode)          |
| ------------------------------------------ | -------------------------------------- |
| [docs/screenshots/01-calculator-light.png] | [docs/screenshots/02-results-dark.png] |

| Public Shareable Report (`/r/[id]`, PII Stripped) |
| ------------------------------------------------- |
| [docs/screenshots/03-public-report.png]           |

## Quick Start (Local Development)

### Prerequisites

- Node.js 20+ and npm
- A [Neon](https://neon.tech) Postgres database
- An OpenAI-compatible LLM endpoint (e.g., Gemini OpenAI-compatible API) for optional plain-English intake
- A [Resend](https://resend.com) API key for transactional report emails

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```env
DATABASE_URL="postgresql://user:password@host/neondb?sslmode=require"
LLM_API_URL="[https://generativelanguage.googleapis.com/v1beta/openai/chat/completions](https://generativelanguage.googleapis.com/v1beta/openai/chat/completions)"
LLM_API_KEY="your-llm-api-key"
LLM_MODEL="gemini-2.5-flash"
RESEND_API_KEY="re_your_resend_key"
RESEND_FROM_EMAIL="BillShrink <onboarding@resend.dev>"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Initialize the database schema

Run `db/schema.sql` against your Neon database (via the Neon SQL Editor or `psql`) to create the `reports`, `leads`, `rate_limits`, and `llm_daily_usage` tables.

### 4. Run locally & verify

```bash
npm run dev
```

Run the full verification suite:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

## Deploying to Vercel

1. Import this GitHub repository into Vercel (Next.js preset auto-detected).
2. Add all 7 environment variables above in **Project Settings → Environment Variables** (`NEXT_PUBLIC_APP_URL` must be added as **Config**, not Secret, and set to your production `https://...` URL).
3. Deploy from `main`. Every push triggers GitHub Actions CI and a Vercel production deployment.

## Decisions

Five key engineering and product trade-offs made while building BillShrink:

1. **Deterministic TypeScript cost engine instead of LLM-generated math.**
   All pricing, tier filtering, and lever savings run synchronously in pure TypeScript (`src/lib/engine/`) from verified list prices. Restricting the LLM strictly to optional plain-English form pre-fill keeps cost calculations 100% reproducible, unit-testable, and free of hallucinations or per-calculation token spend.

2. **Sequential residual-spend lever ordering instead of additive percentage discounts.**
   Levers apply in a fixed non-overlapping order (`downgrade → caching → batch → routing → 20% Meterline committed`), and provider-specific non-stacking rules (such as Groq disallowing cache + batch stacking) are enforced explicitly. This produces more conservative headline numbers than naive additive math, but guarantees total savings can never exceed current spend.

3. **Neon serverless HTTP driver + explicit `db/schema.sql` instead of an ORM or in-memory rate limits.**
   Serverless functions on Vercel reset memory between cold starts, making in-memory rate limits unreliable. Using `@neondatabase/serverless` with atomic Postgres `INSERT ... ON CONFLICT` counters gives durable IP rate limiting and a hard fail-closed 400 calls/day LLM spend cap (< $5/day) with minimal bundle weight and zero connection-pool overhead, trading ORM auto-migrations for a readable SQL schema file.

4. **Server-side recomputation and strict PII table isolation (`reports` vs. `leads`).**
   `POST /api/reports` ignores client-computed numbers, recomputes the report on the server from raw workload lines, and writes public report payloads to `reports` while isolating email, company, and role in `leads`. Public `/r/[id]` pages only query `reports`, making accidental PII leakage structurally impossible at the negligible cost of running the sub-millisecond engine twice.

5. **Static verified pricing catalog (`src/data/models.ts`) instead of live web scraping.**
   Model pricing and benchmark tiers are stored in a Zod-validated static catalog backed by `PRICING_SOURCES.md` and `MODEL_TIERS.md`. This avoids runtime scraping fragility, latency, and broken vendor HTML parsers while making every number auditable in Git, accepting periodic manual updates as the trade-off.

## Documentation Index

- **Engineering:** [`ARCHITECTURE.md`](ARCHITECTURE.md) · [`TESTS.md`](TESTS.md) · [`PROMPTS.md`](PROMPTS.md) · [`PRICING_SOURCES.md`](PRICING_SOURCES.md) · [`MODEL_TIERS.md`](MODEL_TIERS.md)
- **Process:** [`BUILD_LOG.md`](BUILD_LOG.md) · [`RETRO.md`](RETRO.md)
- **Product & GTM:** [`GTM.md`](GTM.md) · [`UNIT_ECONOMICS.md`](UNIT_ECONOMICS.md) · [`LANDING_COPY.md`](LANDING_COPY.md) · [`METRICS.md`](METRICS.md) · [`CUSTOMER_CONVERSATIONS.md`](CUSTOMER_CONVERSATIONS.md)
