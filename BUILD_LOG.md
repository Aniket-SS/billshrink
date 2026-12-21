# Build Log

## Day 0: 15-12-2026

**Hours worked:** 2

**Shipped today:** Received the assignment brief, I researched the LLM API cost-optimization problem space and Meterline's business model. I then reviewed official provider pricing mechanics (prompt caching, batch discounts, etc.) and mapped out a 6-day architecture and build schedule before writing code.

**Learned:** Most existing LLM cost calculators either rely on an LLM to estimate math or add percentage discounts independently (creating double-counted savings). Scoping a deterministic sequential-lever engine and strict separation between public reports and PII leads upfront avoids late refactors.

**Stuck on:** Nothing blocking; focused on choosing a lean stack (Next.js App Router, Neon Serverless Postgres, Resend, Vitest) that keeps mobile Lighthouse scores high and enforces the < $5/day LLM spend cap reliably.

**Tomorrow:** Initialize the Next.js + strict TypeScript + Tailwind repository, pick the product name and commit the initial project scaffold.

## Day 1: 16-12-2026

**Hours worked:** 5

**Shipped today:** Initialised the Next.js (App Router) + TypeScript + Tailwind repository, chose the product name **BillShrink**, and added `.env.example` and the initial `README.md` stub.

**Learned:** Locking in strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`) and the product name upfront keeps downstream schema and copy decisions consistent.

**Stuck on:** Nothing blocking; kept scope tight to foundation and stack selection.

**Tomorrow:** Wire up Prettier, ESLint, Vitest, Zod, and GitHub Actions CI.

## Day 2: 17-12-2026

**Hours worked:** 4

**Shipped today:** Configured Prettier + ESLint integration, added Vitest with a Zod smoke test (`src/lib/smoke.test.ts`), added `lint`, `typecheck`, `test`, and `format:check` scripts, and set up `.github/workflows/ci.yml` running on every push to `main`.

**Learned:** Next.js 16 route types (`LayoutProps`) aren't present on a fresh CI runner until `next typegen` runs before `tsc --noEmit`.

**Stuck on:** First CI run (`7e1d1b0`) failed type-checking on `LayoutProps`; fixed by updating `typecheck` to `next typegen && tsc --noEmit` (`205fc00`), bringing CI green.

**Tomorrow:** Build the Zod model catalogue schema, verify official pricing across all six providers, write catalogue tests, and start `BUILD_LOG.md` and `MODEL_TIERS.md`.

## Day 3: 18-12-2026

**Hours worked:** 7

**Shipped today:** Built the Zod model catalogue (`src/lib/catalog/schema.ts`, `src/data/models.ts` with 16 models across 6 providers, `PRICING_SOURCES.md`), populated benchmark-backed quality tiers across all 6 task types (`src/lib/catalog/tiers.ts`, `MODEL_TIERS.md`), implemented the modular deterministic cost engine (`pricing.ts`, `optimize.ts`, `report.ts`), and added 15 passing Vitest tests (8 on the cost engine, including the no-double-count proof) documented in `TESTS.md`.

**Learned:** Provider pricing and quality don't map cleanly to size labels—Groq forbids stacking prompt caching with batch pricing (captured via optional `batch.cacheReadPerM`), and newer small models (`deepseek-flash`, `mistral-5-flash`) outscore older flagships on live benchmarks. Splitting the engine into pure pricing helpers, a single-line lever optimizer, and a report aggregator made every invariant much cleaner to test.

**Stuck on:** DeepSeek and Groq don't publish a priced mid-tier model (resolved by documenting the gap in `models.test.ts` and `PRICING_SOURCES.md`), and I accidentally pushed `optimize.ts`/`report.ts` before `pricing.ts` (fixed cleanly via `git reset --soft HEAD~1` and `--force-with-lease`).

**Tomorrow:** Build the persisted multi-line workload input form (`localStorage`), landing shell, and Results page v1 (headline numbers, per-line breakdown, top-3 comparison table, lever chart, and conditional CTAs), plus run customer interviews.

## Day 4: 19-12-2026

**Hours worked:** 3

**Shipped today:** Built the Zod-validated `localStorage` workload store (`src/lib/storage/workload.ts`), the multi-line workload input form (`WorkloadLineCard.tsx`, `WorkloadForm.tsx`), the BillShrink landing shell and metadata (`page.tsx`, `layout.tsx`), and the full Results Page v1 (`ResultsView.tsx`, `LeverBreakdownChart.tsx`, `LineResultCard.tsx`, `ReportCallout.tsx`) with headline KPIs, sequential lever bar chart, per-line Top-3 model comparisons, and conditional Meterline (> $1,000/mo) and already-efficient (< $50/mo) callouts.

**Learned:** Using React 19's `useSyncExternalStore` with a cached snapshot for `localStorage` persistence avoids SSR hydration mismatches and Next.js 16's `set-state-in-effect` lint warnings. Building the lever chart with semantic HTML/Tailwind instead of a heavy charting bundle keeps client JS tiny for mobile Lighthouse scores.

**Stuck on:** Nothing major but tried to keep commits split cleanly across persistence, form UI, results components and page wiring so every step built cleanly on its own.

**Tomorrow:** Build the Plain-English AI intake endpoint (`/api/intake`) with Zod validation, IP rate limiting, a hard daily spend cap (< $5/day), graceful fallback to the manual form, and 2+ LLM output validation tests, then wire up Postgres storage and Resend email lead capture.

## Day 5: 20-12-2026

**Hours worked:** 10

**Shipped today:** Built the Plain-English AI intake pipeline (`POST /api/intake`, `PlainEnglishIntake.tsx`, Zod schema validation, inferred-field review banner, graceful fallback, 3 LLM/guard tests bringing total to 18 passing tests, and `PROMPTS.md`). Connected **Neon Serverless Postgres** (`db/schema.sql`, `reports`, `leads`, `rate_limits`, `llm_daily_usage`) and **Resend** transactional emails via `POST /api/reports` (with server-side report recomputation, honeypot, and PII isolation) plus `SaveReportForm.tsx`. Built the public shareable report route (`/r/[id]`) with PII stripped and a dynamic `1200×630` Open Graph / Twitter card image (`/r/[id]/opengraph-image.tsx`).

**Learned:** Next.js 16 `cacheComponents` (Partial Prerendering) forbids legacy `dynamic` and `runtime` route exports and requires wrapping dynamic `params` + DB reads inside `<Suspense>` so the outer shell prerenders statically (`◐ /r/[id]`). Also learned that `next/og` (Satori) crashes with `ERR_EMPTY_RESPONSE` if any `<div>` has multiple JSX child nodes without explicit `display: "flex"`, and that HTML5 `<input type="number">` validates against `min + k * step` (so `min={1}` with `step={100}` rejected `400`).

**Stuck on:** Hit three real bugs during local QA and builds—numeric input `step` rejecting round values (`5000`/`400`/`100`), Next.js 16 `cacheComponents` prerender errors on `/r/[id]`, and Satori crashing on `opengraph-image.tsx`—plus a quick Prettier CI failure after the last-minute OG fix. Resolved all four and verified end-to-end with Neon, Resend, and green CI.

**Tomorrow:** Deploy BillShrink to Vercel, run mobile Lighthouse audits (Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90), complete all remaining engineering and entrepreneurial Markdown files (`ARCHITECTURE.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`, `README.md` with screenshots and demo video) and wrap up Day 6.

## Day 6: 21-12-2026

**Hours worked:** 9

**Shipped today:** Deployed BillShrink to Vercel with production environment variables (`DATABASE_URL`, LLM API keys, Resend, and `NEXT_PUBLIC_APP_URL`) and verified Mobile Lighthouse scores above all required benchmarks (Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90). Redesigned the UI into a clean Light/Dark editorial layout (`ThemeToggle.tsx`, `SiteHeader.tsx`, Tailwind v4 `@custom-variant dark`, restored pointer cursors). Built the OpenAI & Anthropic **Usage CSV Import** bonus feature (`src/lib/import/usageCsv.ts`, `UsageCsvImport.tsx`, plus 4 new unit tests bringing the suite to 22 passing tests). Completed all remaining engineering and entrepreneurial documentation: `ARCHITECTURE.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`, `TESTS.md`, `CUSTOMER_CONVERSATIONS.md` and `README.md` with screenshots and demo video.

**Learned:** Vercel rejects `NEXT_PUBLIC_*` environment variables entered as Secrets (they must be added as Config), and Tailwind CSS v4 removes `cursor: pointer` from `<button>` elements by default (fixed globally via `@layer base` in `globals.css`). Combining `useSyncExternalStore` with a small `<head>` init script delivers zero-flash Light/Dark theming without React 19 `set-state-in-effect` lint warnings. The 3 customer interviews confirmed that builders care just as much about per-feature/per-client visibility and avoiding unreliable downgrades as raw headline savings.

**Stuck on:** Hit a subdomain collision on `billshrink.vercel.app` (already claimed by another project) and a Vercel Secret validation error on `NEXT_PUBLIC_APP_URL`; fixed both by switching `NEXT_PUBLIC_APP_URL` to Config pointing to my own Vercel deployment domain and redeploying.
