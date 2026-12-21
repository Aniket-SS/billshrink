# Engineering Devlog — BillShrink

A chronological technical log of architecture choices, bugs encountered, root causes, and fixes across the build. For daily hours and summary reflections, see [`BUILD_LOG.md`](BUILD_LOG.md).

## 2026-12-15 (Day 0) — Problem Scoping & Architecture

- Audited official pricing pages across 6 LLM providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq) and mapped how prompt caching, 24h batch APIs, and committed capacity interact.
- Decided to keep all cost calculations 100% deterministic in TypeScript (`src/lib/engine/`) and restrict LLM usage exclusively to optional plain-English form pre-fill.
- Selected **Next.js 16 (App Router) + TypeScript strict + Tailwind CSS v4 + Zod v4 + Vitest + Neon Serverless Postgres + Resend + Vercel** to keep client JS minimal for mobile Lighthouse and avoid connection-pooling overhead on serverless functions.

## 2026-12-16 (Day 1) — Repository & Strict TypeScript Setup

- Bootstrapped the Next.js 16 App Router project with `strict`, `noUncheckedIndexedAccess`, and `noImplicitOverride` enabled in `tsconfig.json`.
- Locked in the **BillShrink** brand name, `.env.example`, and initial `README.md` scaffold.

## 2026-12-17 (Day 2) — CI Pipeline & Next.js 16 Typegen Fix

- Wired Prettier, ESLint, Vitest, and `.github/workflows/ci.yml` (`format:check`, `lint`, `typecheck`, `test`, `build`) on every push to `main`.
- **Bug & Fix:** First CI run (`7e1d1b0`) failed `tsc --noEmit` because Next.js 16 route helper types (`LayoutProps`) are generated lazily and absent on a clean runner. Updated the `typecheck` script to `next typegen && tsc --noEmit` (`205fc00`), turning CI green.

## 2026-12-18 (Day 3) — Verified Model Catalog & Deterministic Cost Engine

- Built `src/lib/catalog/schema.ts` and `src/data/models.ts` (16 verified models across 6 providers, backed by `PRICING_SOURCES.md`) plus task-specific benchmark tiers (`src/lib/catalog/tiers.ts`, `MODEL_TIERS.md`).
- Modeled provider non-stacking rules explicitly: Groq disallows combining prompt caching with batch discounts, represented via optional `batch.cacheReadPerM` in the Zod schema.
- Split the engine into `pricing.ts`, `optimize.ts`, and `report.ts` with a fixed sequential lever order (`downgrade → caching → batch → routing → 20% Meterline committed`) to mathematically guarantee zero double-counting.
- Documented missing mid-tier SKUs for DeepSeek and Groq in `models.test.ts` and `PRICING_SOURCES.md`; added 15 passing Vitest tests.
- **Git Fix:** Reordered an accidental commit sequence where `optimize.ts` landed ahead of `pricing.ts` using `git reset --soft HEAD~1` and `--force-with-lease`.

## 2026-12-19 (Day 4) — Persisted Workload Form & Results UI

- Implemented Zod-validated `localStorage` persistence (`src/lib/storage/workload.ts`) using React 19's `useSyncExternalStore` with a cached snapshot, preventing SSR hydration mismatches and Next.js 16 `react-hooks/set-state-in-effect` lint warnings.
- Built `WorkloadLineCard.tsx`, `WorkloadForm.tsx`, and the Results suite (`ResultsView.tsx`, `LeverBreakdownChart.tsx`, `LineResultCard.tsx`, `ReportCallout.tsx`) using semantic HTML/Tailwind instead of a heavy charting library to protect mobile Lighthouse performance.

## 2026-12-20 (Day 5) — AI Intake, Neon Postgres, Resend & Shareable `/r/[id]`

- Built `POST /api/intake` with Zod schema validation, 1,500-char input cap, `max_tokens: 900`, `AbortSignal.timeout(12_000)`, inferred-field review banner, and graceful fallback to the manual form.
- Provisioned **Neon Serverless Postgres** (`db/schema.sql`) with four tables: `reports` (public, zero PII), `leads` (isolated email/company/role), `rate_limits` (atomic IP upserts), and `llm_daily_usage` (fail-closed 400 calls/day cap, keeping worst-case daily LLM spend < $2/day).
- Wired `POST /api/reports` with server-side report recomputation (preventing client-side tampering), honeypot spam protection, and transactional emails via **Resend**.
- Built `/r/[id]` and `/r/[id]/opengraph-image.tsx` (`1200×630` dynamic PNG).
- **Bugs & Fixes:**
  1. HTML5 `<input type="number">` with `min={1}` and `step={100}` rejected round values like `400` and `5000`; fixed by changing to `step={1}`.
  2. Next.js 16 `cacheComponents` rejected `export const dynamic = "force-dynamic"` and uncached DB reads outside `<Suspense>` on `/r/[id]`; removed legacy exports and wrapped `ReportContent` in `<Suspense>` for Partial Prerendering (`◐`).
  3. `next/og` (Satori) returned `ERR_EMPTY_RESPONSE` on multi-child `<div>` nodes without explicit `display: "flex"` and multi-expression JSX strings; added explicit flex styles and single template literals.

## 2026-12-21 (Day 6) — Vercel Deployment, Editorial Light/Dark UI & Usage CSV Bonus

- Deployed to **Vercel** and passed all Mobile Lighthouse thresholds (Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90).
- **Deployment Fixes:** Vercel rejected `NEXT_PUBLIC_APP_URL` as a Secret (re-added as **Config**), and resolved a subdomain collision on `billshrink.vercel.app` by pointing `NEXT_PUBLIC_APP_URL` to my own Vercel production domain.
- Redesigned the UI into a clean Light/Dark editorial theme (`ThemeToggle.tsx`, `SiteHeader.tsx`, Tailwind v4 `@custom-variant dark`, no-flash `<head>` init script) and restored pointer cursors on interactive controls via `@layer base` in `globals.css` (Tailwind v4 defaults `<button>` to `cursor: default`).
- Added the **OpenAI & Anthropic Usage CSV Import** bonus (`src/lib/import/usageCsv.ts`, `UsageCsvImport.tsx`, 100% client-side parsing + 4 new Vitest tests → **22 passing tests**).
- Completed 3 real customer interviews (`CUSTOMER_CONVERSATIONS.md`), upgraded `ARCHITECTURE.md` with layered subgraphs, and finalized all 14 root documentation files, screenshots, and demo video.
