import { optimizeWorkloadLine } from "@/lib/engine/optimize";
import { roundUsd } from "@/lib/engine/pricing";
import type { LeverSavings, OptimizationReport, WorkloadLine } from "@/lib/engine/types";

export const ALREADY_EFFICIENT_THRESHOLD_USD = 50;
export const HIGH_SAVINGS_THRESHOLD_USD = 1000;

export const LEVER_ORDER = [
  "1. Model downgrade (cheapest model meeting your task quality tier)",
  "2. Prompt caching on the recommended model (90% hit / 10% write on repeated prefix)",
  "3. Batch pricing on batch-eligible share (stacked only where provider permits)",
  "4. Difficulty routing (easy request share routed to cheapest qualifying Tier 3 model)",
  "5. Meterline committed capacity (assumed flat 20% discount on post-optimization list spend)",
] as const;

export function calculateOptimizationReport(lines: WorkloadLine[]): OptimizationReport {
  const results = lines.map(optimizeWorkloadLine);

  const sumBy = (fn: (r: (typeof results)[number]) => number) =>
    roundUsd(results.reduce((acc, r) => acc + fn(r), 0));

  const currentMonthlyUsd = sumBy((r) => r.currentMonthlyUsd);
  const optimizedListMonthlyUsd = sumBy((r) => r.optimizedListMonthlyUsd);
  const withMeterlineMonthlyUsd = sumBy((r) => r.withMeterlineMonthlyUsd);

  const leverTotals: LeverSavings = {
    downgradeUsd: sumBy((r) => r.levers.downgradeUsd),
    cachingUsd: sumBy((r) => r.levers.cachingUsd),
    batchUsd: sumBy((r) => r.levers.batchUsd),
    routingUsd: sumBy((r) => r.levers.routingUsd),
    committedUsd: sumBy((r) => r.levers.committedUsd),
  };

  const totalMonthlySavingsUsd = roundUsd(Math.max(0, currentMonthlyUsd - optimizedListMonthlyUsd));
  const totalMonthlySavingsWithMeterlineUsd = roundUsd(
    Math.max(0, currentMonthlyUsd - withMeterlineMonthlyUsd),
  );

  return {
    lines: results,
    currentMonthlyUsd,
    optimizedListMonthlyUsd,
    withMeterlineMonthlyUsd,
    totalMonthlySavingsUsd,
    totalAnnualSavingsUsd: roundUsd(totalMonthlySavingsUsd * 12),
    totalAnnualSavingsWithMeterlineUsd: roundUsd(totalMonthlySavingsWithMeterlineUsd * 12),
    leverTotals,
    isAlreadyEfficient: totalMonthlySavingsUsd < ALREADY_EFFICIENT_THRESHOLD_USD,
    isHighSavings: totalMonthlySavingsWithMeterlineUsd > HIGH_SAVINGS_THRESHOLD_USD,
    leverOrder: LEVER_ORDER,
  };
}
