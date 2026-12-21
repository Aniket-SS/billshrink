# Build Log

## Assumptions

- Brief release date treated as 2026-12-16 (Day 1), making the 6-day deadline 2026-12-22 11:59 PM IST.
- DeepSeek and Groq currently list only two priced models each on their official pricing pages, so both have a documented `mid` tier gap rather than invented or unpriced ("Contact Sales") entries.
- All pricing uses standard, global, pay-as-you-go rates (peak rates for DeepSeek) and assumes a flat 20% Meterline committed-capacity discount per the brief.

## Day 1 — 2026-12-16

**Hours worked:** 5

**Shipped today:** Initialised the Next.js (App Router) + TypeScript + Tailwind repository, chose the product name **BillShrink**, and added `.env.example` and the initial `README.md` stub.

**Learned:** Locking in strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`) and the product name upfront keeps downstream schema and copy decisions consistent.

**Stuck on:** Nothing blocking; kept scope tight to foundation and stack selection.

**Tomorrow:** Wire up Prettier, ESLint, Vitest, Zod, and GitHub Actions CI.

## Day 2 — 2026-12-17

**Hours worked:** 4

**Shipped today:** Configured Prettier + ESLint integration, added Vitest with a Zod smoke test (`src/lib/smoke.test.ts`), added `lint`, `typecheck`, `test`, and `format:check` scripts, and set up `.github/workflows/ci.yml` running on every push to `main`.

**Learned:** Next.js 16 route types (`LayoutProps`) aren't present on a fresh CI runner until `next typegen` runs before `tsc --noEmit`.

**Stuck on:** First CI run (`7e1d1b0`) failed type-checking on `LayoutProps`; fixed by updating `typecheck` to `next typegen && tsc --noEmit` (`205fc00`), bringing CI green.

**Tomorrow:** Build the Zod model catalogue schema, verify official pricing across all six providers, write catalogue tests, and start `BUILD_LOG.md` and `MODEL_TIERS.md`.

## Day 3 — 2026-12-18

**Hours worked:** 7

**Shipped today:** Built the Zod model catalogue (`src/lib/catalog/schema.ts`, `src/data/models.ts` with 16 models across 6 providers, `PRICING_SOURCES.md`), populated benchmark-backed quality tiers across all 6 task types (`src/lib/catalog/tiers.ts`, `MODEL_TIERS.md`), implemented the modular deterministic cost engine (`pricing.ts`, `optimize.ts`, `report.ts`), and added 15 passing Vitest tests (8 on the cost engine, including the no-double-count proof) documented in `TESTS.md`.

**Learned:** Provider pricing and quality don't map cleanly to size labels—Groq forbids stacking prompt caching with batch pricing (captured via optional `batch.cacheReadPerM`), and newer small models (`deepseek-flash`, `mistral-5-flash`) outscore older flagships on live benchmarks. Splitting the engine into pure pricing helpers, a single-line lever optimizer, and a report aggregator made every invariant much cleaner to test.

**Stuck on:** DeepSeek and Groq don't publish a priced mid-tier model (resolved by documenting the gap in `models.test.ts` and `PRICING_SOURCES.md`), and I accidentally pushed `optimize.ts`/`report.ts` before `pricing.ts` (fixed cleanly via `git reset --soft HEAD~1` and `--force-with-lease`).

**Tomorrow:** Build the persisted multi-line workload input form (`localStorage`), landing shell, and Results page v1 (headline numbers, per-line breakdown, top-3 comparison table, lever chart, and conditional CTAs), plus run customer interviews.

## Day 4 — 2026-12-19

**Hours worked:** 3

**Shipped today:** Built the Zod-validated `localStorage` workload store (`src/lib/storage/workload.ts`), the multi-line workload input form (`WorkloadLineCard.tsx`, `WorkloadForm.tsx`), the BillShrink landing shell and metadata (`page.tsx`, `layout.tsx`), and the full Results Page v1 (`ResultsView.tsx`, `LeverBreakdownChart.tsx`, `LineResultCard.tsx`, `ReportCallout.tsx`) with headline KPIs, sequential lever bar chart, per-line Top-3 model comparisons, and conditional Meterline (> $1,000/mo) and already-efficient (< $50/mo) callouts.

**Learned:** Using React 19's `useSyncExternalStore` with a cached snapshot for `localStorage` persistence avoids SSR hydration mismatches and Next.js 16's `set-state-in-effect` lint warnings. Building the lever chart with semantic HTML/Tailwind instead of a heavy charting bundle keeps client JS tiny for mobile Lighthouse scores.

**Stuck on:** Nothing major—kept commits split cleanly across persistence, form UI, results components, and page wiring so every step built cleanly on its own.

**Tomorrow:** Build the Plain-English AI intake endpoint (`/api/intake`) with Zod validation, IP rate limiting, a hard daily spend cap (< $5/day), graceful fallback to the manual form, and 2+ LLM output validation tests, then wire up Postgres storage and Resend email lead capture.

## Day 5 — 2026-12-20

**Hours worked:** 10

**Shipped today:** Built the Plain-English AI intake pipeline (`POST /api/intake`, `PlainEnglishIntake.tsx`, Zod schema validation, inferred-field review banner, graceful fallback, 3 LLM/guard tests bringing total to 18 passing tests, and `PROMPTS.md`). Connected **Neon Serverless Postgres** (`db/schema.sql`, `reports`, `leads`, `rate_limits`, `llm_daily_usage`) and **Resend** transactional emails via `POST /api/reports` (with server-side report recomputation, honeypot, and PII isolation) plus `SaveReportForm.tsx`. Built the public shareable report route (`/r/[id]`) with PII stripped and a dynamic `1200×630` Open Graph / Twitter card image (`/r/[id]/opengraph-image.tsx`).

**Learned:** Next.js 16 `cacheComponents` (Partial Prerendering) forbids legacy `dynamic` and `runtime` route exports and requires wrapping dynamic `params` + DB reads inside `<Suspense>` so the outer shell prerenders statically (`◐ /r/[id]`). Also learned that `next/og` (Satori) crashes with `ERR_EMPTY_RESPONSE` if any `<div>` has multiple JSX child nodes without explicit `display: "flex"`, and that HTML5 `<input type="number">` validates against `min + k * step` (so `min={1}` with `step={100}` rejected `400`).

**Stuck on:** Hit three real bugs during local QA and builds—numeric input `step` rejecting round values (`5000`/`400`/`100`), Next.js 16 `cacheComponents` prerender errors on `/r/[id]`, and Satori crashing on `opengraph-image.tsx`—plus a quick Prettier CI failure after the last-minute OG fix. Resolved all four and verified end-to-end with Neon, Resend, and green CI.

**Tomorrow:** Deploy BillShrink to Vercel, run mobile Lighthouse audits (Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90), complete all remaining engineering and entrepreneurial Markdown files (`ARCHITECTURE.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`, `README.md` with screenshots and demo video), and wrap up Day 6.

## Day 6 — 2026-12-21

**What I built / completed:** Deployed BillShrink to Vercel with production environment variables (`DATABASE_URL`, LLM API keys, Resend, and `NEXT_PUBLIC_APP_URL`), verified Mobile Lighthouse scores above all required benchmarks (Performance >= 85, Accessibility >= 90, Best Practices >= 90), and redesigned the entire UI into a clean Light/Dark editorial layout (`ThemeToggle`, `SiteHeader`, Tailwind v4 `@custom-variant dark`, and restored pointer cursors on interactive controls). Completed all remaining engineering and entrepreneurial documentation: `ARCHITECTURE.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`, and `README.md`.

**What broke / surprised me:** Vercel rejected `NEXT_PUBLIC_APP_URL` when initially entered as a Secret instead of a Config variable, and the `billshrink.vercel.app` subdomain was already claimed by another project—fixed by re-adding `NEXT_PUBLIC_APP_URL` as Config pointing to my own Vercel deployment URL. Also noticed that Tailwind CSS v4 removes `cursor: pointer` from `<button>` elements by default; fixed globally via `@layer base` in `globals.css`.

**Decisions made:** Replaced the initial dark-only neon/gradient styling with a neutral Light + Dark theme (high-contrast paper-light and charcoal-dark surfaces, reserving emerald strictly for savings figures) using React 19 `useSyncExternalStore` + a tiny `<head>` init script to prevent theme flash and avoid ESLint `set-state-in-effect` warnings.

**Next up:** Finish adding my 3 real customer interviews to `CUSTOMER_CONVERSATIONS.md`, attach the 3 screenshots and demo video link to `README.md`, and run the final pre-submission audit before the Dec 22 deadline.
