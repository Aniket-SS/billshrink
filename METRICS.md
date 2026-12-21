# Product Metrics — BillShrink

## North Star Metric

**Qualified High-Savings Leads Created per Week** — defined as the weekly count of saved reports with **> $1,000/month** in estimated savings where the user submits an email and requests a Meterline call (or shares the report internally).

**Why this (and not DAU):** BillShrink is a high-intent diagnostic and lead-generation tool that an engineering team runs 2–4 times a year (after a surprise bill or a major model release). Daily Active Users would reward gimmicks instead of business value. Qualified high-savings leads directly measure both user trust (engineers only give a work email when they believe the math) and Meterline pipeline creation.

## 3 Input Metrics That Drive It

1. **Visitor-to-Calculation Completion Rate (`reports_calculated / unique_visitors`):** Measures whether cold visitors understand the value proposition and make it through either Plain-English AI intake or the manual form without dropping off.
2. **High-Savings Email Capture Rate (`leads_saved_high / reports_calculated_high`):** Measures trust in the results page—specifically whether teams seeing > $1,000/mo in savings believe the recommendations enough to save, share, or book a Meterline call.
3. **Share-Loop Expansion Rate (`new_calculations_from_r_links / saved_reports`):** Measures how effectively public `/r/[id]` URLs and dynamic Open Graph savings cards bring in teammates and peer founders organically.

## What I'd Instrument First

Five lightweight, privacy-safe funnel events (no PII in analytics—just anonymous session IDs and coarse spend buckets):

1. `landing_viewed` (with `utm_source` / referrer)
2. `intake_attempted` (with `outcome: success | fallback | rate_limited`)
3. `report_calculated` (with `line_count`, `spend_bucket`, `savings_bucket`, `is_high_savings`)
4. `report_saved` (with `wants_meterline_call`, `wants_price_alerts`, `email_sent`)
5. `shared_report_viewed` & `shared_report_cta_clicked` (on `/r/[id]`)

## What Number Would Make Me Change Direction

- **Visitor-to-Calculation Completion < 25%** after 200+ visitors: signals token-count entry is still too much friction → make Plain-English intake the primary hero input and add OpenAI/Anthropic usage CSV upload.
- **High-Savings Email Capture < 8%**: signals engineers doubt that cheaper models match their quality → add a tightly capped side-by-side prompt spot-check directly on the results page.
- **> 70% of calculated workloads under $500/mo spend**: signals distribution is attracting hobbyists rather than Seed/Series A teams → shift outreach from general dev feeds to Series A CTO communities and Meterline's benchmark newsletter.
