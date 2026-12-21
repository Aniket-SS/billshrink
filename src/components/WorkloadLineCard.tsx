"use client";

import { MODELS } from "@/data/models";
import { PROVIDERS, type Provider } from "@/lib/catalog/schema";
import type { QualityRequirement, TaskType, WorkloadLine } from "@/lib/engine/types";

const PROVIDER_LABELS: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (Open-Weight)",
};

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / Assistant",
  classification_extraction: "Classification / Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / Multi-step",
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

interface WorkloadLineCardProps {
  line: WorkloadLine;
  index: number;
  canRemove: boolean;
  onChange: (updated: WorkloadLine) => void;
  onRemove: () => void;
}

const INPUT_CLASS =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/15 focus:outline-none dark:border-zinc-700/80 dark:bg-[#0c0c0e] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20";

export function WorkloadLineCard({
  line,
  index,
  canRemove,
  onChange,
  onRemove,
}: WorkloadLineCardProps) {
  const providerModels = MODELS.filter((m) => m.provider === line.provider);

  const handleProviderChange = (nextProvider: string) => {
    const modelsForProvider = MODELS.filter((m) => m.provider === nextProvider);
    const firstModel = modelsForProvider[0];
    if (!firstModel) return;
    onChange({
      ...line,
      provider: nextProvider,
      modelId: firstModel.id,
    });
  };

  const parsePositiveInt = (raw: string, fallback: number) => {
    const num = Number.parseInt(raw, 10);
    return Number.isFinite(num) && num > 0 ? num : fallback;
  };

  const idPrefix = `line-${line.id}`;

  return (
    <fieldset className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#141417]">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800/80">
        <legend className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Workload {index + 1}
        </legend>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs font-medium text-zinc-500 transition-colors hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400"
          >
            Remove
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-1">
          <label
            htmlFor={`${idPrefix}-label`}
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Workload name
          </label>
          <input
            id={`${idPrefix}-label`}
            type="text"
            value={line.label}
            maxLength={120}
            onChange={(e) => onChange({ ...line, label: e.target.value })}
            placeholder="e.g. Support chatbot"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-provider`}
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Current provider
          </label>
          <select
            id={`${idPrefix}-provider`}
            value={line.provider}
            onChange={(e) => handleProviderChange(e.target.value)}
            className={INPUT_CLASS}
          >
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {PROVIDER_LABELS[p]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-model`}
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Current model
          </label>
          <select
            id={`${idPrefix}-model`}
            value={line.modelId}
            onChange={(e) => onChange({ ...line, modelId: e.target.value })}
            className={INPUT_CLASS}
          >
            {providerModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} (${m.inputPerM}/${m.outputPerM})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-requests`}
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Requests / month
          </label>
          <input
            id={`${idPrefix}-requests`}
            type="number"
            min={1}
            step={1}
            value={line.requestsPerMonth}
            onChange={(e) =>
              onChange({
                ...line,
                requestsPerMonth: parsePositiveInt(e.target.value, 1),
              })
            }
            className={`${INPUT_CLASS} font-mono tabular-nums`}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-input-tokens`}
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Avg input tokens / req
          </label>
          <input
            id={`${idPrefix}-input-tokens`}
            type="number"
            min={1}
            step={1}
            value={line.avgInputTokens}
            onChange={(e) =>
              onChange({
                ...line,
                avgInputTokens: parsePositiveInt(e.target.value, 1),
              })
            }
            className={`${INPUT_CLASS} font-mono tabular-nums`}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-output-tokens`}
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Avg output tokens / req
          </label>
          <input
            id={`${idPrefix}-output-tokens`}
            type="number"
            min={1}
            step={1}
            value={line.avgOutputTokens}
            onChange={(e) =>
              onChange({
                ...line,
                avgOutputTokens: parsePositiveInt(e.target.value, 1),
              })
            }
            className={`${INPUT_CLASS} font-mono tabular-nums`}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-task`}
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Task type
          </label>
          <select
            id={`${idPrefix}-task`}
            value={line.taskType}
            onChange={(e) => onChange({ ...line, taskType: e.target.value as TaskType })}
            className={INPUT_CLASS}
          >
            {(Object.keys(TASK_LABELS) as TaskType[]).map((t) => (
              <option key={t} value={t}>
                {TASK_LABELS[t]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`${idPrefix}-quality`}
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Quality requirement
          </label>
          <select
            id={`${idPrefix}-quality`}
            value={line.qualityRequirement}
            onChange={(e) =>
              onChange({
                ...line,
                qualityRequirement: e.target.value as QualityRequirement,
              })
            }
            className={INPUT_CLASS}
          >
            {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map((q) => (
              <option key={q} value={q}>
                {QUALITY_LABELS[q]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 grid gap-5 border-t border-zinc-100 pt-4 sm:grid-cols-2 dark:border-zinc-800/80">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label
              htmlFor={`${idPrefix}-prefix`}
              className="font-medium text-zinc-700 dark:text-zinc-300"
            >
              Repeated prompt prefix (caching)
            </label>
            <span className="font-mono font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
              {Math.round(line.repeatedPrefixShare * 100)}%
            </span>
          </div>
          <input
            id={`${idPrefix}-prefix`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(line.repeatedPrefixShare * 100)}
            onChange={(e) =>
              onChange({
                ...line,
                repeatedPrefixShare: Number(e.target.value) / 100,
              })
            }
            className="w-full accent-zinc-900 dark:accent-emerald-400"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label
              htmlFor={`${idPrefix}-batch`}
              className="font-medium text-zinc-700 dark:text-zinc-300"
            >
              Can wait up to 24h (batch pricing)
            </label>
            <span className="font-mono font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
              {Math.round(line.batchEligibleShare * 100)}%
            </span>
          </div>
          <input
            id={`${idPrefix}-batch`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(line.batchEligibleShare * 100)}
            onChange={(e) =>
              onChange({
                ...line,
                batchEligibleShare: Number(e.target.value) / 100,
              })
            }
            className="w-full accent-zinc-900 dark:accent-emerald-400"
          />
        </div>
      </div>
    </fieldset>
  );
}
