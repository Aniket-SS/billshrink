# Unit Economics — BillShrink for Meterline

## What a Converted Customer Is Worth (LTV)

- **Target converted customer spend:** A Seed/Series A SaaS team spending **$10,000/month** on list-price LLM APIs, which drops to **$8,000/month** ($96,000/year) after Meterline's 20% committed-capacity discount.
- **Meterline net revenue (take rate):** Assume Meterline purchases wholesale committed capacity at 32–35% off list and passes 20% to the customer, retaining a **12.5% net margin** on customer spend (plus routing gateway value).
  - Net ARR per customer = `$96,000 × 12.5% = $12,000/year` (`$1,000/month`).
- **Gross margin & retention:** Assuming **75% contribution margin** after gateway hosting and support, and a conservative **24-month average customer lifetime** (annual churn ~50% early-stage, offset by expansion):
  - **LTV** = `$12,000 × 0.75 × 2 years = $18,000 per customer`.

## Customer Acquisition Cost (CAC) by GTM Channel

Even with $0 paid ad spend, engineering and content time have real opportunity cost (valued at **$100/hour** loaded), plus ~$0.02/report in variable infra (LLM intake ≤ $0.005/call + Neon/Vercel/Resend):

- **`Show HN` & technical teardowns:** ~12 hours ($1,200) generating ~150 completed reports → **$8.02/report**. At 1.0% report-to-paid conversion, **CAC ≈ $802**.
- **Community replies & direct CTO outreach:** ~10 hours ($1,000) generating ~40 high-intent reports → **$25.02/report**. At 2.5% conversion (higher ICP match), **CAC ≈ $1,001**.
- **Viral `/r/[id]` shared links & OG cards:** **$0** incremental acquisition cost beyond ~$0.02 infra/report.
- **Sales-assisted onboarding:** Add ~15 hours of founder/solutions-engineer time per closed deal (~$1,500).
- **Blended fully-loaded CAC:** **$2,000–$2,500 per paying customer**, giving a healthy **LTV:CAC of 7.2:1 to 9:1** and a **~3-month CAC payback**.

## Conversion Rates Needed for Profitability

At a fully-loaded **$2,500 CAC** and **$18,000 LTV**, the funnel is profitable as long as variable + content cost per closed customer stays well below LTV:

- **Baseline healthy funnel:**
  - `100` completed reports → **20% email capture** (`20` saved reports) → **25% qualify (> $1,000/mo) & book a call** (`5` calls) → **20% close rate** (`1` paying customer).
  - End-to-end conversion: **1.0% (`report → paying customer`)**.
- **Break-even floor:** Even if conversion drops 5× to **0.2% (`report → customer`)**—e.g., 10% email × 10% call × 20% close—500 reports cost ~$4,010 in content/infra plus $1,500 sales time ($5,510 total) against **$18,000 LTV**, still returning >3×.

## Path to $1M ARR in 18 Months

- **Customers required:** `$1,000,000 / $12,000 ARR = 84 paying customers` over 18 months (**~4.7 new customers/month**).
- **Reports required (at 1% end-to-end conversion):** `8,400` completed reports over 18 months (**~470 reports/month**, or ~16/day).
- **What must be true to hit this:**
  1. **Repeatable top-of-funnel (~1,100+ monthly visitors):** Compounding SEO for _"LLM API cost calculator"_ and provider-comparison queries, refreshed pricing teardowns whenever OpenAI/Anthropic/Google cut prices, and a ≥15% `/r/[id]` share-to-new-report loop.
  2. **ICP concentration:** At least 25% of saved reports come from teams spending ≥ $3,000/month (not hobbyists).
  3. **Price-drop re-engagement:** Emailing past saved reports whenever a major provider cuts prices turns one-time visitors into repeat touchpoints.
  4. **Frictionless Meterline onboarding:** Drop-in OpenAI/Anthropic-compatible proxy setup in under 1 day so booked calls convert at ≥20%.
