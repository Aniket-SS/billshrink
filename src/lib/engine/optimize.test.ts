import { describe, expect, it } from "vitest";
import { MODELS } from "@/data/models";
import { optimizeWorkloadLine } from "@/lib/engine/optimize";
import { baseMonthlyCost, cachedMonthlyCost } from "@/lib/engine/pricing";
import { calculateOptimizationReport } from "@/lib/engine/report";
import type { WorkloadLine } from "@/lib/engine/types";

function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    label: "Support assistant",
    provider: "openai",
    modelId: "openai/gpt-6-3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.6,
    batchEligibleShare: 0.5,
    ...overrides,
  };
}

describe("cost optimization engine", () => {
  it("never double-counts levers when downgrade, caching, batch, routing, and committed capacity all apply", () => {
    const line = makeLine({
      taskType: "chat",
      qualityRequirement: "frontier",
      repeatedPrefixShare: 0.6,
      batchEligibleShare: 0.5,
    });

    const result = optimizeWorkloadLine(line);
    const currentModel = MODELS.find((m) => m.id === line.modelId)!;

    // Caching savings must be calculated on the recommended model, NOT the replaced flagship.
    const naiveOldCachingSavings =
      baseMonthlyCost(currentModel, line) - cachedMonthlyCost(currentModel, line);
    expect(result.recommendedModel.id).not.toBe(currentModel.id);
    expect(result.levers.cachingUsd).toBeLessThan(naiveOldCachingSavings);

    // Sum of list-price levers must reconcile with total list savings (within $0.02 rounding).
    const listLeverSum =
      result.levers.downgradeUsd +
      result.levers.cachingUsd +
      result.levers.batchUsd +
      result.levers.routingUsd;
    expect(
      Math.abs(listLeverSum - (result.currentMonthlyUsd - result.optimizedListMonthlyUsd)),
    ).toBeLessThanOrEqual(0.02);

    // Total savings including Meterline 20% can never exceed current spend.
    const totalLeverSum = listLeverSum + result.levers.committedUsd;
    expect(totalLeverSum).toBeLessThanOrEqual(result.currentMonthlyUsd);
    expect(
      Math.abs(totalLeverSum - result.totalMonthlySavingsWithMeterlineUsd),
    ).toBeLessThanOrEqual(0.02);
  });

  it("downgrades frontier classification workloads to a cheaper qualifying model and returns 3 candidates", () => {
    const line = makeLine({
      label: "Nightly ticket tagging",
      taskType: "classification_extraction",
      qualityRequirement: "cheapest",
      requestsPerMonth: 200_000,
      avgInputTokens: 500,
      avgOutputTokens: 50,
    });

    const result = optimizeWorkloadLine(line);
    expect(result.recommendedModel.id).not.toBe("openai/gpt-6-3-astra");
    expect(result.levers.downgradeUsd).toBeGreaterThan(0);
    expect(result.topCandidates).toHaveLength(3);
  });

  it("respects task-specific exclusions and never recommends Groq gpt-oss for agentic workloads", () => {
    const line = makeLine({
      taskType: "agentic",
      qualityRequirement: "cheapest",
    });

    const result = optimizeWorkloadLine(line);
    const candidateIds = result.topCandidates.map((c) => c.model.id);
    expect(result.recommendedModel.id).not.toContain("gpt-oss");
    expect(candidateIds.every((id) => !id.includes("gpt-oss"))).toBe(true);
  });

  it("flags already-efficient workloads under $50/mo honestly without inventing downgrade savings", () => {
    const leanLine = makeLine({
      provider: "mistral",
      modelId: "mistral/mistral-5-nano",
      requestsPerMonth: 5_000,
      avgInputTokens: 400,
      avgOutputTokens: 100,
      taskType: "classification_extraction",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    });

    const report = calculateOptimizationReport([leanLine]);
    expect(report.isAlreadyEfficient).toBe(true);
    expect(report.isHighSavings).toBe(false);
    expect(report.leverTotals.downgradeUsd).toBe(0);
  });

  it("aggregates multi-line workloads and flags high-savings accounts over $1,000/mo", () => {
    const supportBot = makeLine({
      id: "support",
      requestsPerMonth: 120_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
    });
    const nightlyTagger = makeLine({
      id: "tagger",
      label: "Nightly ticket tagging",
      requestsPerMonth: 250_000,
      avgInputTokens: 600,
      avgOutputTokens: 100,
      taskType: "classification_extraction",
      qualityRequirement: "cheapest",
      batchEligibleShare: 1,
    });

    const report = calculateOptimizationReport([supportBot, nightlyTagger]);
    expect(report.lines).toHaveLength(2);
    expect(report.isHighSavings).toBe(true);
    expect(report.isAlreadyEfficient).toBe(false);
    expect(report.totalAnnualSavingsUsd).toBeCloseTo(report.totalMonthlySavingsUsd * 12, 2);
  });
});
