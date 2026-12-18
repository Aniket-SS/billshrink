import { MODELS } from "@/data/models";
import type { Model } from "@/lib/catalog/schema";
import { getEligibleModels } from "@/lib/catalog/tiers";
import {
  baseMonthlyCost,
  cachedAndBatchedMonthlyCost,
  cachedMonthlyCost,
  roundUsd,
} from "@/lib/engine/pricing";
import type {
  LeverSavings,
  LineOptimizationResult,
  ModelCandidate,
  QualityTier,
  TaskType,
  WorkloadLine,
} from "@/lib/engine/types";

export const METERLINE_COMMITTED_DISCOUNT = 0.2;

export const ROUTING_EASY_SHARE_BY_TASK: Record<TaskType, number> = {
  chat: 0.4,
  classification_extraction: 0.5,
  summarisation: 0.4,
  code_generation: 0.3,
  rag_qa: 0.45,
  agentic: 0.25,
};

const MODEL_BY_ID = new Map<string, Model>(MODELS.map((m) => [m.id, m]));

function tradeoffNote(model: Model, tier: QualityTier, isCurrent: boolean): string {
  const tierLabel =
    tier === 1 ? "Frontier (Tier 1)" : tier === 2 ? "Strong (Tier 2)" : "Capable (Tier 3)";
  const features: string[] = [];
  if (model.cache) features.push("caching");
  if (model.batch) {
    features.push(
      model.batch.cacheReadPerM !== undefined ? "stackable batch" : "non-stacking batch",
    );
  } else {
    features.push("no batch API");
  }
  return `${tierLabel}; ${features.join(", ")}${isCurrent ? " (current)" : ""}.`;
}

function summarizeReason(
  current: Model,
  recommended: Model,
  levers: LeverSavings,
  easyShare: number,
): string {
  const actions: string[] = [];
  if (recommended.id !== current.id) {
    actions.push(`Switch from ${current.name} to ${recommended.name}`);
  } else {
    actions.push(`Keep ${current.name}`);
  }
  if (levers.cachingUsd > 0.01) actions.push("enable prompt caching");
  if (levers.batchUsd > 0.01) actions.push("shift deferrable traffic to batch");
  if (levers.routingUsd > 0.01) {
    actions.push(`route ${Math.round(easyShare * 100)}% of easy prompts to a smaller model`);
  }

  if (actions.length === 1 && recommended.id === current.id) {
    return `${current.name} is already the lowest-cost qualifying model for this workload.`;
  }
  return actions.length === 1
    ? `${actions[0]} to meet your quality tier at the lowest list price.`
    : `${actions[0]}, then ${actions.slice(1).join(" and ")}.`;
}

export function optimizeWorkloadLine(line: WorkloadLine): LineOptimizationResult {
  const currentModel = MODEL_BY_ID.get(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown model ID: ${line.modelId}`);
  }

  const currentRaw = baseMonthlyCost(currentModel, line);

  const ranked = getEligibleModels(line.taskType, line.qualityRequirement)
    .map(({ model, tier }) => ({
      model,
      tier,
      monthlyCostRaw: baseMonthlyCost(model, line),
    }))
    .sort((a, b) => a.monthlyCostRaw - b.monthlyCostRaw);

  const best = ranked[0];
  const recommendedModel = best && best.monthlyCostRaw < currentRaw ? best.model : currentModel;

  // Apply levers sequentially so each operates only on residual spend.
  const afterDowngrade = baseMonthlyCost(recommendedModel, line);
  const downgradeRaw = Math.max(0, currentRaw - afterDowngrade);

  const afterCaching = cachedMonthlyCost(recommendedModel, line);
  const cachingRaw = Math.max(0, afterDowngrade - afterCaching);

  const afterBatch = cachedAndBatchedMonthlyCost(recommendedModel, line);
  const batchRaw = Math.max(0, afterCaching - afterBatch);

  const easyShare = ROUTING_EASY_SHARE_BY_TASK[line.taskType];
  const routingTarget = getEligibleModels(line.taskType, "cheapest")
    .map(({ model }) => ({
      model,
      optimizedRaw: cachedAndBatchedMonthlyCost(model, line),
    }))
    .sort((a, b) => a.optimizedRaw - b.optimizedRaw)[0];

  let routingRaw = 0;
  if (
    routingTarget &&
    routingTarget.model.id !== recommendedModel.id &&
    routingTarget.optimizedRaw < afterBatch &&
    easyShare > 0
  ) {
    const routedCost = (1 - easyShare) * afterBatch + easyShare * routingTarget.optimizedRaw;
    routingRaw = Math.max(0, afterBatch - routedCost);
  }

  const optimizedListRaw = Math.max(0, afterBatch - routingRaw);
  const committedRaw = optimizedListRaw * METERLINE_COMMITTED_DISCOUNT;
  const withMeterlineRaw = Math.max(0, optimizedListRaw - committedRaw);

  const levers: LeverSavings = {
    downgradeUsd: roundUsd(downgradeRaw),
    cachingUsd: roundUsd(cachingRaw),
    batchUsd: roundUsd(batchRaw),
    routingUsd: roundUsd(routingRaw),
    committedUsd: roundUsd(committedRaw),
  };

  const topCandidates: ModelCandidate[] = ranked.slice(0, 3).map((item) => ({
    model: item.model,
    tier: item.tier,
    monthlyCostUsd: roundUsd(item.monthlyCostRaw),
    monthlySavingsUsd: roundUsd(Math.max(0, currentRaw - item.monthlyCostRaw)),
    tradeoffNote: tradeoffNote(item.model, item.tier, item.model.id === currentModel.id),
  }));

  return {
    lineId: line.id,
    label: line.label,
    currentModel,
    recommendedModel,
    currentMonthlyUsd: roundUsd(currentRaw),
    optimizedListMonthlyUsd: roundUsd(optimizedListRaw),
    withMeterlineMonthlyUsd: roundUsd(withMeterlineRaw),
    levers,
    totalMonthlySavingsUsd: roundUsd(Math.max(0, currentRaw - optimizedListRaw)),
    totalMonthlySavingsWithMeterlineUsd: roundUsd(Math.max(0, currentRaw - withMeterlineRaw)),
    reason: summarizeReason(currentModel, recommendedModel, levers, easyShare),
    topCandidates,
    routingAssumedEasyShare: routingRaw > 0 ? easyShare : 0,
  };
}
