import { describe, expect, it } from "vitest";
import { MODELS } from "@/data/models";
import type { Model } from "@/lib/catalog/schema";
import {
  baseMonthlyCost,
  cachedAndBatchedMonthlyCost,
  cachedMonthlyCost,
} from "@/lib/engine/pricing";
import type { WorkloadLine } from "@/lib/engine/types";

function getModel(id: string): Model {
  const found = MODELS.find((m) => m.id === id);
  if (!found) {
    throw new Error(`Missing test fixture model: ${id}`);
  }
  return found;
}

const sampleLine: WorkloadLine = {
  id: "line-1",
  label: "Support bot",
  provider: "openai",
  modelId: "openai/gpt-6-3-astra",
  requestsPerMonth: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.5,
  batchEligibleShare: 0,
};

describe("engine pricing helpers", () => {
  it("computes exact baseline monthly cost from published per-token prices", () => {
    const astra = getModel("openai/gpt-6-3-astra");
    // 100M input * $8/M + 50M output * $40/M = $800 + $2000 = $2800
    expect(baseMonthlyCost(astra, sampleLine)).toBeCloseTo(2800, 6);
  });

  it("applies 90% cache hit / 10% write rate to repeated prefix tokens", () => {
    const astra = getModel("openai/gpt-6-3-astra");
    // 50M dynamic * $8 + 50M prefix * (0.1 * $10 + 0.9 * $0.40) + 50M out * $40 = $2468
    expect(cachedMonthlyCost(astra, sampleLine)).toBeCloseTo(2468, 6);
  });

  it("stacks cache + batch on Anthropic but never stacks them on Groq", () => {
    const fullBatchLine: WorkloadLine = {
      ...sampleLine,
      requestsPerMonth: 1_000_000,
      repeatedPrefixShare: 0.8,
      batchEligibleShare: 1,
    };

    const opus = getModel("anthropic/claude-opus-5-5");
    const opusBatchOnly = 1000 * opus.batch!.inputPerM + 500 * opus.batch!.outputPerM;
    const opusCombined = cachedAndBatchedMonthlyCost(opus, fullBatchLine);
    expect(opusCombined).toBeLessThan(opusBatchOnly);
    expect(opusCombined).toBeCloseTo(5632, 6);

    const groq120b = getModel("groq/gpt-oss-120b");
    const groqBatchOnly = 1000 * groq120b.batch!.inputPerM + 500 * groq120b.batch!.outputPerM;
    const groqCombined = cachedAndBatchedMonthlyCost(groq120b, fullBatchLine);
    // Groq forbids stacking cache + batch, so result must equal batch-only ($342.50)
    expect(groqCombined).toBeCloseTo(groqBatchOnly, 6);
    expect(groqCombined).toBeCloseTo(342.5, 6);
  });
});
