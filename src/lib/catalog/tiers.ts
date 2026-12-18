import { MODELS } from "@/data/models";
import type { Model } from "@/lib/catalog/schema";
import type { QualityRequirement, QualityTier, TaskType } from "@/lib/engine/types";

export const MAX_TIER_FOR_REQUIREMENT: Record<QualityRequirement, QualityTier> = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

/**
 * Task-specific quality tier per model ID.
 * 1 = Frontier, 2 = Strong, 3 = Capable, null = not recommended for this task.
 * Sources and judgment notes are documented in MODEL_TIERS.md.
 */
export const MODEL_TIERS: Record<TaskType, Record<string, QualityTier | null>> = {
  chat: {
    "openai/gpt-6-3-astra": 1,
    "google/gemini-4-carbon": 1,
    "anthropic/claude-opus-5-5": 1,
    "openai/gpt-6-2-sol": 1,
    "anthropic/claude-sonnet-5-5": 1,
    "google/gemini-4-hydrogen": 1,
    "deepseek/deepseek-flash": 2,
    "mistral/mistral-5-flash": 2,
    "anthropic/claude-haiku-5-5": 2,
    "mistral/mistral-5-nano": 2,
    "openai/gpt-6-luna": 3,
    "mistral/mistral-large-4": 3,
    "deepseek/deepseek-v4-pro": 3,
    "google/gemini-3-5-flash-lite": 3,
    "groq/gpt-oss-120b": 3,
    "groq/gpt-oss-20b": 3,
  },
  classification_extraction: {
    "openai/gpt-6-3-astra": 1,
    "google/gemini-4-carbon": 1,
    "anthropic/claude-opus-5-5": 1,
    "openai/gpt-6-2-sol": 1,
    "anthropic/claude-sonnet-5-5": 1,
    "google/gemini-4-hydrogen": 1,
    "deepseek/deepseek-flash": 2,
    "mistral/mistral-5-flash": 2,
    "anthropic/claude-haiku-5-5": 2,
    "mistral/mistral-5-nano": 2,
    "openai/gpt-6-luna": 2,
    "mistral/mistral-large-4": 3,
    "deepseek/deepseek-v4-pro": 3,
    "google/gemini-3-5-flash-lite": 3,
    "groq/gpt-oss-120b": 3,
    "groq/gpt-oss-20b": 3,
  },
  summarisation: {
    "openai/gpt-6-3-astra": 1,
    "google/gemini-4-carbon": 1,
    "anthropic/claude-opus-5-5": 1,
    "openai/gpt-6-2-sol": 1,
    "anthropic/claude-sonnet-5-5": 1,
    "google/gemini-4-hydrogen": 1,
    "deepseek/deepseek-flash": 2,
    "mistral/mistral-5-flash": 2,
    "anthropic/claude-haiku-5-5": 2,
    "mistral/mistral-5-nano": 2,
    "openai/gpt-6-luna": 2,
    "mistral/mistral-large-4": 3,
    "deepseek/deepseek-v4-pro": 3,
    "google/gemini-3-5-flash-lite": 3,
    "groq/gpt-oss-120b": 3,
    "groq/gpt-oss-20b": 3,
  },
  code_generation: {
    "openai/gpt-6-3-astra": 1,
    "anthropic/claude-opus-5-5": 1,
    "google/gemini-4-carbon": 1,
    "openai/gpt-6-2-sol": 2,
    "anthropic/claude-sonnet-5-5": 2,
    "google/gemini-4-hydrogen": 2,
    "deepseek/deepseek-flash": 2,
    "mistral/mistral-5-flash": 2,
    "anthropic/claude-haiku-5-5": 3,
    "mistral/mistral-5-nano": 3,
    "openai/gpt-6-luna": 3,
    "mistral/mistral-large-4": 3,
    "deepseek/deepseek-v4-pro": 3,
    "google/gemini-3-5-flash-lite": null,
    "groq/gpt-oss-120b": null,
    "groq/gpt-oss-20b": null,
  },
  rag_qa: {
    "openai/gpt-6-3-astra": 1,
    "google/gemini-4-carbon": 1,
    "anthropic/claude-opus-5-5": 1,
    "openai/gpt-6-2-sol": 2,
    "anthropic/claude-sonnet-5-5": 2,
    "google/gemini-4-hydrogen": 2,
    "deepseek/deepseek-flash": 2,
    "mistral/mistral-5-flash": 2,
    "anthropic/claude-haiku-5-5": 2,
    "mistral/mistral-5-nano": 3,
    "openai/gpt-6-luna": 3,
    "mistral/mistral-large-4": 3,
    "deepseek/deepseek-v4-pro": 3,
    "google/gemini-3-5-flash-lite": 3,
    "groq/gpt-oss-120b": null,
    "groq/gpt-oss-20b": null,
  },
  agentic: {
    "openai/gpt-6-3-astra": 1,
    "anthropic/claude-opus-5-5": 1,
    "google/gemini-4-carbon": 1,
    "openai/gpt-6-2-sol": 2,
    "anthropic/claude-sonnet-5-5": 2,
    "google/gemini-4-hydrogen": 2,
    "deepseek/deepseek-flash": 2,
    "mistral/mistral-5-flash": 3,
    "anthropic/claude-haiku-5-5": 3,
    "mistral/mistral-5-nano": 3,
    "openai/gpt-6-luna": 3,
    "mistral/mistral-large-4": null,
    "deepseek/deepseek-v4-pro": null,
    "google/gemini-3-5-flash-lite": null,
    "groq/gpt-oss-120b": null,
    "groq/gpt-oss-20b": null,
  },
};

export function getModelTier(taskType: TaskType, modelId: string): QualityTier | null {
  return MODEL_TIERS[taskType][modelId] ?? null;
}

export function getEligibleModels(
  taskType: TaskType,
  qualityRequirement: QualityRequirement,
): Array<{ model: Model; tier: QualityTier }> {
  const maxTier = MAX_TIER_FOR_REQUIREMENT[qualityRequirement];

  return MODELS.flatMap((model) => {
    const tier = getModelTier(taskType, model.id);
    if (tier === null || tier > maxTier) {
      return [];
    }
    return [{ model, tier }];
  });
}
