import type { Model } from "@/lib/catalog/schema";
import type { WorkloadLine } from "@/lib/engine/types";

export const CACHE_HIT_RATE = 0.9;
export const CACHE_WRITE_SHARE = 1 - CACHE_HIT_RATE;

export function roundUsd(value: number): number {
  return Math.round(value * 100) / 100;
}

function tokenMillions(line: WorkloadLine): { inputM: number; outputM: number } {
  return {
    inputM: (line.requestsPerMonth * line.avgInputTokens) / 1_000_000,
    outputM: (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000,
  };
}

export function baseMonthlyCost(model: Model, line: WorkloadLine): number {
  const { inputM, outputM } = tokenMillions(line);
  return inputM * model.inputPerM + outputM * model.outputPerM;
}

export function cachedMonthlyCost(model: Model, line: WorkloadLine): number {
  const base = baseMonthlyCost(model, line);
  if (!model.cache || line.repeatedPrefixShare <= 0) {
    return base;
  }

  const { inputM, outputM } = tokenMillions(line);
  const prefixM = inputM * line.repeatedPrefixShare;
  const dynamicM = inputM - prefixM;

  const prefixRate =
    CACHE_WRITE_SHARE * model.cache.writePerM + CACHE_HIT_RATE * model.cache.readPerM;

  const cached = dynamicM * model.inputPerM + prefixM * prefixRate + outputM * model.outputPerM;

  return Math.min(cached, base);
}

export function cachedAndBatchedMonthlyCost(model: Model, line: WorkloadLine): number {
  const cached = cachedMonthlyCost(model, line);
  if (!model.batch || line.batchEligibleShare <= 0) {
    return cached;
  }

  const { inputM, outputM } = tokenMillions(line);
  const batchOnly = inputM * model.batch.inputPerM + outputM * model.batch.outputPerM;

  let batchRate = Math.min(batchOnly, cached);

  // Only stack caching on batch when the provider defines a batch cache-read rate.
  if (model.cache && line.repeatedPrefixShare > 0 && model.batch.cacheReadPerM !== undefined) {
    const prefixM = inputM * line.repeatedPrefixShare;
    const dynamicM = inputM - prefixM;
    const batchPrefixRate =
      CACHE_WRITE_SHARE * model.batch.inputPerM + CACHE_HIT_RATE * model.batch.cacheReadPerM;

    const stacked =
      dynamicM * model.batch.inputPerM +
      prefixM * batchPrefixRate +
      outputM * model.batch.outputPerM;

    batchRate = Math.min(stacked, batchRate);
  }

  const realtimeShare = 1 - line.batchEligibleShare;
  return realtimeShare * cached + line.batchEligibleShare * batchRate;
}
