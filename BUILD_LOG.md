# Build Log

## Assumptions

- Brief release date treated as 2026-12-16 (Day 1), making the 6-day deadline 2026-12-22 11:59 PM IST.
- DeepSeek and Groq currently list only two priced models each on their official pricing pages, so both have a documented `mid` tier gap rather than invented or unpriced ("Contact Sales") entries.
- All pricing uses standard, global, pay-as-you-go rates (peak rates for DeepSeek) and assumes a flat 20% Meterline committed-capacity discount per the brief.

## Day 1 — 2026-12-16

- **Hours worked:** 4
- **Shipped today:** Initialised the Next.js (App Router) + TypeScript + Tailwind repository, chose the product name **BillShrink**, and added `.env.example` and the initial `README.md` stub.
- **Learned:** Locking in strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`) and the product name upfront keeps downstream schema and copy decisions consistent.
- **Stuck on:** Nothing blocking; kept scope tight to foundation and stack selection.
- **Tomorrow:** Wire up Prettier, ESLint, Vitest, Zod, and GitHub Actions CI.

## Day 2 — 2026-12-17

- **Hours worked:** 3
- **Shipped today:** Configured Prettier + ESLint integration, added Vitest with a Zod smoke test (`src/lib/smoke.test.ts`), added `lint`, `typecheck`, `test`, and `format:check` scripts, and set up `.github/workflows/ci.yml` running on every push to `main`.
- **Learned:** Next.js 16 route types (`LayoutProps`) aren't present on a fresh CI runner until `next typegen` runs before `tsc --noEmit`.
- **Stuck on:** First CI run (`7e1d1b0`) failed type-checking on `LayoutProps`; fixed by updating `typecheck` to `next typegen && tsc --noEmit` (`205fc00`), bringing CI green.
- **Tomorrow:** Build the Zod model catalogue schema, verify official pricing across all six providers, write catalogue tests, and start `BUILD_LOG.md` and `MODEL_TIERS.md`.
