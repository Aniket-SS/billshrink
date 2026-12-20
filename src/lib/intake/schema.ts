import { z } from "zod";
import { MODELS } from "@/data/models";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type WorkloadLine } from "@/lib/engine/types";

export const MAX_INTAKE_CHARS = 1500;

const MODEL_PROVIDER_BY_ID = new Map<string, string>(MODELS.map((m) => [m.id, m.provider]));

export const IntakeRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Please describe your workload in at least 10 characters.")
    .max(MAX_INTAKE_CHARS, `Description must be ${MAX_INTAKE_CHARS} characters or fewer.`),
});

export const ExtractedLineSchema = z.object({
  label: z.string().trim().min(1).max(120),
  modelId: z.string().refine((id) => MODEL_PROVIDER_BY_ID.has(id), "Unknown catalog model ID"),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  avgInputTokens: z.number().int().positive().max(1_000_000),
  avgOutputTokens: z.number().int().positive().max(200_000),
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string().min(1)).default([]),
});

export const IntakeLLMResponseSchema = z.object({
  lines: z.array(ExtractedLineSchema).min(1).max(10),
});

export interface ParsedIntakeLine {
  line: WorkloadLine;
  inferredFields: string[];
}

export type ParseIntakeResult =
  { ok: true; lines: ParsedIntakeLine[] } | { ok: false; error: string };

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch?.[1] ? fenceMatch[1].trim() : trimmed;
}

export function parseIntakePayload(rawText: string): ParseIntakeResult {
  let json: unknown;
  try {
    json = JSON.parse(stripCodeFences(rawText));
  } catch {
    return { ok: false, error: "LLM response was not valid JSON." };
  }

  const parsed = IntakeLLMResponseSchema.safeParse(json);
  if (!parsed.success) {
    return {
      ok: false,
      error: "LLM output did not match the workload schema.",
    };
  }

  const lines: ParsedIntakeLine[] = parsed.data.lines.map((item, idx) => ({
    line: {
      id: `ai-line-${Date.now()}-${idx + 1}`,
      label: item.label,
      provider: MODEL_PROVIDER_BY_ID.get(item.modelId) ?? "openai",
      modelId: item.modelId,
      requestsPerMonth: item.requestsPerMonth,
      avgInputTokens: item.avgInputTokens,
      avgOutputTokens: item.avgOutputTokens,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      repeatedPrefixShare: item.repeatedPrefixShare,
      batchEligibleShare: item.batchEligibleShare,
    },
    inferredFields: item.inferredFields,
  }));

  return { ok: true, lines };
}
