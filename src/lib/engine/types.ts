import { z } from "zod";
import type { Model, Provider } from "@/lib/catalog/schema";

export const TASK_TYPES = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;

export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_REQUIREMENTS = ["frontier", "good_enough", "cheapest"] as const;

export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

/**
 * 1 = Frontier, 2 = Strong, 3 = Capable, null = not recommended for this task.
 */
export type QualityTier = 1 | 2 | 3;

export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(120),
  provider: z.string().min(1),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().positive(),
  avgInputTokens: z.number().int().positive(),
  avgOutputTokens: z.number().int().positive(),
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  /** Share of input tokens that is a repeated prefix (0 to 1, e.g. 0.4 = 40%). */
  repeatedPrefixShare: z.number().min(0).max(1),
  /** Share of requests that can wait up to 24 hours (0 to 1, e.g. 0.5 = 50%). */
  batchEligibleShare: z.number().min(0).max(1),
});

export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;

export interface ModelCandidate {
  model: Model;
  tier: QualityTier;
  monthlyCostUsd: number;
  monthlySavingsUsd: number;
  tradeoffNote: string;
}

export interface LeverSavings {
  downgradeUsd: number;
  cachingUsd: number;
  batchUsd: number;
  routingUsd: number;
  committedUsd: number;
}

export interface LineOptimizationResult {
  lineId: string;
  label: string;
  currentModel: Model;
  recommendedModel: Model;
  currentMonthlyUsd: number;
  /** Cost after downgrade, caching, batch, and routing (before Meterline 20%). */
  optimizedListMonthlyUsd: number;
  /** Cost after applying Meterline's flat 20% committed-capacity discount. */
  withMeterlineMonthlyUsd: number;
  levers: LeverSavings;
  totalMonthlySavingsUsd: number;
  totalMonthlySavingsWithMeterlineUsd: number;
  reason: string;
  topCandidates: ModelCandidate[];
  routingAssumedEasyShare: number;
}

export interface OptimizationReport {
  lines: LineOptimizationResult[];
  currentMonthlyUsd: number;
  optimizedListMonthlyUsd: number;
  withMeterlineMonthlyUsd: number;
  totalMonthlySavingsUsd: number;
  totalAnnualSavingsUsd: number;
  totalAnnualSavingsWithMeterlineUsd: number;
  leverTotals: LeverSavings;
  /** True when total monthly savings (list) are under $50/mo. */
  isAlreadyEfficient: boolean;
  /** True when total monthly savings (list or with Meterline) exceed $1,000/mo. */
  isHighSavings: boolean;
  /** Documented order in which levers were applied to avoid double-counting. */
  leverOrder: readonly string[];
}

export type ProviderFilter = Provider;
