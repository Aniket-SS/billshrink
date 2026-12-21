# Retrospective — BillShrink

## 1. The Hardest Bug I Hit and How I Found It

The hardest bug was a two-part failure when shipping the shareable `/r/[id]` route and its dynamic Open Graph image (`/r/[id]/opengraph-image.tsx`). First, `npm run build` failed under Next.js 16's `cacheComponents` (Partial Prerendering) mode, rejecting both `export const dynamic = "force-dynamic"` and `export const runtime = "nodejs"`, and then failing prerendering because `await params` and the Neon query ran outside a `<Suspense>` boundary. I initially assumed removing `force-dynamic` alone would make the route work, just like in Next.js 14/15. Reading the prerender trace showed that Next.js 16 requires splitting dynamic data access into a child component wrapped in `<Suspense>` so the outer shell prerenders statically (`◐ /r/[id]`).

Right after the build turned green, visiting `/r/<id>/opengraph-image` locally failed with Chrome's `ERR_EMPTY_RESPONSE`. At first I suspected a Neon query failure or missing environment variable, but `/r/<id>` rendered the exact same DB record fine. Inspecting the `ImageResponse` JSX revealed the real root cause: Satori (which powers `next/og`) throws when any `<div>` contains multiple JSX child nodes without an explicit `display: "flex"`. Expressions like `{lines.length} workload{...}` compiled into multiple text children inside plain `<div>`s. Converting all interpolated labels into single template strings and adding `display: "flex"` to every `<div>` fixed the PNG immediately.

## 2. A Decision I Reversed During the Week

Mid-week, I reversed two tightly coupled backend and architecture decisions. Initially, I wrote the entire deterministic cost engine in a single `calculate.ts` file and planned to enforce `/api/intake` rate limits and the `< $5/day` spend cap using an in-memory JavaScript `Map`.

Two realizations changed my mind. First, looking at a ~270-line monolithic `calculate.ts`, it was harder to reason about and test individual pricing invariants (like Groq's non-stacking cache/batch rule) separately from sequential lever ordering. I split it into three focused modules: `pricing.ts` (pure per-model math), `optimize.ts` (sequential 5-lever orchestration), and `report.ts` (multi-line aggregation and threshold flags).

Second, once I deployed to Vercel serverless, an in-memory `Map` becomes unreliable: cold starts wipe counters and concurrent instances don't share memory, which would silently weaken the hard `< $5/day` spend cap. Rather than adding Redis for MVP scale, I added two tiny tables (`rate_limits` and `llm_daily_usage`) to Neon Postgres and used atomic `INSERT ... ON CONFLICT DO UPDATE` queries that fail closed on database errors. Keeping the in-memory guard solely as a local fallback when `DATABASE_URL` is unset preserved fast, zero-mock Vitest runs while making production quotas durable.

## 3. How My Intake Prompt Evolved

Early versions of the intake system prompt simply asked the LLM to extract provider, model, token counts, and volumes into JSON. When tested against the brief's own example—_"We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets"_—two things broke immediately:

1. The model returned `"gpt-4o"` or `"gpt-4-turbo"` instead of an ID present in `src/data/models.ts`, which would throw an `Unknown model ID` error in the deterministic cost engine.
2. Some providers occasionally wrapped valid JSON in markdown code fences (` ```json ... ``` `), breaking raw `JSON.parse`.

To fix both permanently, I made `buildIntakeSystemPrompt()` dynamically inject all 16 exact catalog IDs from `src/data/models.ts` directly into the system prompt, explicitly instructing the LLM to map generic families like `"GPT-4-class"` to the closest catalog ID and record `"modelId"` inside `inferredFields`. On the validation side (`src/lib/intake/schema.ts`), I added `stripCodeFences()` before `JSON.parse` and a Zod `.refine()` check against `MODEL_PROVIDER_BY_ID.has(id)`. Now an uncatalogued model ID can never reach the cost engine, and any invalid payload cleanly triggers the manual-form fallback.

## 4. How I Used AI Coding Tools

I used Gemini as an interactive pair-programmer throughout the week to plan daily blocks, scaffold React/Tailwind components, draft initial Vitest test cases, and troubleshoot Next.js 16 and Neon deployment errors. I kept commits incremental and verified every file locally with `format`, `lint`, `typecheck`, `test`, and `build` before pushing.

There were three areas I deliberately did not trust AI with: (1) live model pricing and provider cache/batch stacking rules—I checked every official pricing page manually on `2026-12-18` and recorded URLs in `PRICING_SOURCES.md`; (2) quality tier rankings—I verified live December 2026 Artificial Analysis, Arena Leaderboard, and SWE-bench-Live scores before writing `MODEL_TIERS.md`; and (3) real customer interviews.

I caught AI being wrong multiple times during the build. The clearest example was in `WorkloadLineCard.tsx`: the generated numeric inputs had `min={1}` combined with `step={1000}`, `step={100}`, and `step={50}`. During manual testing in `npm run dev`, HTML5 form validation rejected round numbers like `5000`, `400`, and `100` (demanding `5001`, `401`, `101`). I also caught dead code (`void getModelTier(...)`) in the initial engine draft and the Satori multi-child `<div>` bug in `opengraph-image.tsx`.

## 5. Self-Rating (1–10)

- **Discipline — 8/10:** I spread meaningful Conventional Commits across 5+ distinct calendar days, maintained a daily build log aligned with `git log`, and kept CI green on `main`, though Day 1–2 slipped slightly behind my original morning schedule before I caught up.
- **Code Quality — 9/10:** Strict TypeScript (`noUncheckedIndexedAccess`), modular engine separation (`pricing.ts`, `optimize.ts`, `report.ts`), Zod validation at every boundary, and 18 passing tests make the codebase readable and easy to walk through, though adding automated API integration tests would raise it further.
- **Design Sense — 9/10:** Upgrading to a cohesive dark obsidian and emerald developer-tool theme matched the dynamic OG image and cleared mobile Lighthouse benchmarks cleanly, while keeping the focus on scannable numbers rather than decorative clutter.
- **Problem-Solving — 9/10:** I systematically diagnosed and resolved real production issues—Next.js 16 `next typegen` CI failures, `cacheComponents` `<Suspense>` prerendering, Satori OG crashes, Groq's non-stacking pricing rules, and durable Postgres rate limits—without workarounds or hacks.
- **Product Thinking — 8.5/10:** Keeping AI strictly to intake with explicit inferred-field review, isolating PII from public `/r/[id]` URLs, recomputing reports server-side, and refusing to invent savings below $50/mo all prioritize real engineer trust over flashy gimmicks.
