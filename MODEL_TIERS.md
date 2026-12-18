# Model Quality Tiers

This document maps the 16 models in `src/data/models.ts` into quality tiers for each of the six supported task types. The cost engine reads these placements deterministically—never via an LLM.

## How Quality Requirements Map to Tiers

- **"must stay frontier"** -> **Tier 1 (Frontier)** models only
- **"good enough is fine"** -> **Tier 2 (Strong)** or Tier 1 models
- **"cheapest that works"** -> **Tier 3 (Capable)**, Tier 2, or Tier 1 models

> Every placement below must cite a public benchmark, leaderboard, or official provider documentation link. Where benchmarks do not cleanly separate two models, the judgment call is noted explicitly.

## 1. Chat

- **Tier 1 (Frontier):** _TBD — benchmark link_
- **Tier 2 (Strong):** _TBD — benchmark link_
- **Tier 3 (Capable):** _TBD — benchmark link_
- **Judgment notes:** _TBD_

## 2. Classification / Extraction

- **Tier 1 (Frontier):** _TBD — benchmark link_
- **Tier 2 (Strong):** _TBD — benchmark link_
- **Tier 3 (Capable):** _TBD — benchmark link_
- **Judgment notes:** _TBD_

## 3. Summarisation

- **Tier 1 (Frontier):** _TBD — benchmark link_
- **Tier 2 (Strong):** _TBD — benchmark link_
- **Tier 3 (Capable):** _TBD — benchmark link_
- **Judgment notes:** _TBD_

## 4. Code Generation

- **Tier 1 (Frontier):** _TBD — benchmark link_
- **Tier 2 (Strong):** _TBD — benchmark link_
- **Tier 3 (Capable):** _TBD — benchmark link_
- **Judgment notes:** _TBD_

## 5. RAG / Q&A

- **Tier 1 (Frontier):** _TBD — benchmark link_
- **Tier 2 (Strong):** _TBD — benchmark link_
- **Tier 3 (Capable):** _TBD — benchmark link_
- **Judgment notes:** _TBD_

## 6. Agentic / Multi-step

- **Tier 1 (Frontier):** _TBD — benchmark link_
- **Tier 2 (Strong):** _TBD — benchmark link_
- **Tier 3 (Capable):** _TBD — benchmark link_
- **Judgment notes:** _TBD_
