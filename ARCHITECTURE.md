# Architecture — BillShrink

## System Diagram

```mermaid
flowchart LR
  U["Visitor Browser"] -->|"1. Plain-English text (optional)"| I["POST /api/intake"]
  I -->|"Check IP limit & daily cap"| DB[("Neon Serverless Postgres")]
  I -->|"Structured JSON request (12s timeout)"| LLM["OpenAI-Compatible LLM API"]
  LLM -->|"Validated by Zod + 16-model catalog"| U

  U <-->|"Persist form state"| LS[("localStorage")]
  U -->|"2. Review & run deterministic engine"| ENG["src/lib/engine (pricing + optimize + report)"]
  ENG -->|"Instant breakdown (no login)"| U

  U -->|"3. Save report + email (post-results)"| R["POST /api/reports"]
  R -->|"Recompute deterministically + rate limit"| ENG
  R -->|"Store public report (zero PII) & private lead"| DB
  R -->|"Send share link"| EM["Resend Email API"]

  V["Shared Link Visitor / Crawler"] -->|"GET /r/[id]"| PUB["/r/[id] (Partial Prerender)"]
  V -->|"GET /r/[id]/opengraph-image"| OG["next/og ImageResponse (1200x630)"]
  PUB -->|"Read reports table only"| DB
  OG -->|"Read reports table only"| DB
```

## Data Flow: Plain-English Input to Final Report

1. **Optional Plain-English Intake (`POST /api/intake`):** A visitor describes their workload in natural language (capped at 1,500 characters). The server route checks durable per-IP rate limits (`10 req/hr`) and the global daily call cap in Neon Postgres, calls an OpenAI-compatible LLM endpoint with a system prompt listing the 16 exact catalog IDs from `src/data/models.ts`, strips code fences, and validates the response against `IntakeLLMResponseSchema` (Zod).
2. **Human Review Before Calculation:** Extracted lines populate the manual form (`localStorage`-backed via React 19's `useSyncExternalStore`) alongside an explicit review banner listing every `inferredFields` entry. **No cost math runs automatically**—the user edits any estimate and clicks **Calculate my savings**. If the LLM fails, times out, hits a cap, or is unconfigured, the route returns a graceful fallback message and the manual form works normally.
3. **Deterministic Cost Engine (`src/lib/engine/`):** Runs purely in TypeScript with zero LLM involvement. `pricing.ts` calculates per-model base, prompt-cached (90% hit / 10% write), and batch costs (stacking cache + batch only where the provider defines `batch.cacheReadPerM`, never on Groq). `optimize.ts` applies levers sequentially—downgrade → caching → batch → difficulty routing → Meterline 20% committed capacity—so savings are never double-counted. `report.ts` aggregates multi-line totals and sets the honest `< $50/mo` and `> $1,000/mo` flags.
4. **Lead Capture & PII Isolation (`POST /api/reports`):** Only shown _after_ results render. The server validates inputs with Zod, checks a hidden honeypot field and a `5 req/hr/IP` Neon rate limit, **recomputes the entire report server-side** (preventing forged savings claims), writes sanitized workload/report JSON to `reports`, writes contact details to a separate `leads` table, and emails the `/r/[id]` link via Resend.
5. **Public Shareable Report & OG Preview (`/r/[id]`):** Reads exclusively from `reports` (never touching `leads`), wrapped in `<Suspense>` for Next.js 16 Partial Prerendering (`◐`), and pairs with a dynamic `1200×630` PNG generated on demand by `/r/[id]/opengraph-image`.

## Why This Stack

- **Next.js 16 (App Router) + TypeScript (strict):** Keeps the UI, server-only API routes (protecting `LLM_API_KEY`, `DATABASE_URL`, `RESEND_API_KEY`), Partial Prerendering, and `next/og` dynamic Open Graph images in one deployable unit. Strict TypeScript (`noUncheckedIndexedAccess`, `noImplicitOverride`) catches catalog and null-index bugs at compile time.
- **Tailwind CSS v4 (zero charting libraries):** Semantic HTML/Tailwind lever bars and tables keep client JavaScript minimal, clearing mobile Lighthouse thresholds without heavy bundle overhead.
- **Zod v4 + Vitest:** One schema language validates the model catalog (`src/lib/catalog/schema.ts`), `localStorage` hydration, LLM intake JSON, and lead submissions.
- **Neon Serverless Postgres (`@neondatabase/serverless`):** Runs over HTTP with zero connection-pooling headaches on Vercel serverless, requires a single `DATABASE_URL`, avoids Supabase's 7-day free-tier auto-pause risk, and gives full relational SQL (`JSONB`, foreign keys, atomic `ON CONFLICT` upserts) with no unnecessary auth/RLS ceremony for a no-login app.
- **Resend + Vercel:** Zero-config HTTPS deployment on `main` pushes and a clean `fetch`-based transactional email API with no extra SDK dependency.

## Bounding LLM Cost and Latency

- **Strict input/output bounds:** Intake text is capped at `1,500` characters (`IntakeRequestSchema`), `max_tokens` is capped at `900`, and `temperature` is set to `0.1` for deterministic JSON structure.
- **Hard latency ceiling:** Every upstream LLM request uses `AbortSignal.timeout(12_000)` (12 seconds); timeouts return HTTP 504 with `{ fallback: true }` so the user moves straight to the manual form.
- **Durable per-IP rate limiting:** `hitRateLimitDb("intake:<ip>", 3600, 10)` enforces 10 requests/hour/IP via an atomic Postgres upsert that survives serverless cold starts.
- **Hard daily spend cap (< $5/day):** `consumeDailyLlmQuotaDb(400)` caps global LLM intake calls at `400/day` in `llm_daily_usage`. At a conservative `$0.005` worst-case cost per call, maximum daily spend is `$2.00/day`—less than half the `$5/day` ceiling. Both DB guards **fail closed** on error so an outage can never bypass the cap.

## What Would Change at 10,000 Reports / Day

1. **Move rate limiting & daily quota to Redis (Upstash):** At 10k reports/day plus intake traffic, writing to Postgres `rate_limits` on every request creates unnecessary write amplification and row bloat. Moving counters to Redis gives sub-millisecond sliding-window rate limits with automatic key TTLs.
2. **Cache immutable `/r/[id]` pages & OG images at the CDN edge:** Saved reports are immutable snapshots. Adding `Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800` (and Next.js `"use cache"` on `getPublicReportById`) would offload >95% of viral social-link reads and `ImageResponse` renders from Neon and serverless compute.
3. **Async email queue + verified domain:** Offload Resend calls to a durable background queue (e.g., QStash or Inngest) with retries and move from `onboarding@resend.dev` to a verified custom domain with SPF/DKIM/DMARC.
4. **Scheduled cleanup & read replicas:** Add a daily cron job to prune expired `rate_limits` rows and monitor Neon autoscaling CU limits, plus structured telemetry (OpenTelemetry / PostHog) on funnel drop-offs.
