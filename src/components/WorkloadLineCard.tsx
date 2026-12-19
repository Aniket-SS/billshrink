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
    <fieldset className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between gap-3">
        <legend className="text-sm font-semibold text-slate-900">Workload #{index + 1}</legend>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs font-medium text-rose-700 hover:text-rose-900 hover:underline"
          >
            Remove
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-1">
          <label
            htmlFor={`${idPrefix}-label`}
            className="mb-1 block text-xs font-medium text-slate-700"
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
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-provider`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Current provider
          </label>
          <select
            id={`${idPrefix}-provider`}
            value={line.provider}
            onChange={(e) => handleProviderChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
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
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Current model
          </label>
          <select
            id={`${idPrefix}-model`}
            value={line.modelId}
            onChange={(e) => onChange({ ...line, modelId: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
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
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Requests / month
          </label>
          <input
            id={`${idPrefix}-requests`}
            type="number"
            min={1}
            step={1000}
            value={line.requestsPerMonth}
            onChange={(e) =>
              onChange({
                ...line,
                requestsPerMonth: parsePositiveInt(e.target.value, 1),
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-input-tokens`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Avg input tokens / req
          </label>
          <input
            id={`${idPrefix}-input-tokens`}
            type="number"
            min={1}
            step={100}
            value={line.avgInputTokens}
            onChange={(e) =>
              onChange({
                ...line,
                avgInputTokens: parsePositiveInt(e.target.value, 1),
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-output-tokens`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Avg output tokens / req
          </label>
          <input
            id={`${idPrefix}-output-tokens`}
            type="number"
            min={1}
            step={50}
            value={line.avgOutputTokens}
            onChange={(e) =>
              onChange({
                ...line,
                avgOutputTokens: parsePositiveInt(e.target.value, 1),
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-task`}
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Task type
          </label>
          <select
            id={`${idPrefix}-task`}
            value={line.taskType}
            onChange={(e) => onChange({ ...line, taskType: e.target.value as TaskType })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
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
            className="mb-1 block text-xs font-medium text-slate-700"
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
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          >
            {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map((q) => (
              <option key={q} value={q}>
                {QUALITY_LABELS[q]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <label htmlFor={`${idPrefix}-prefix`} className="font-medium text-slate-700">
              Repeated prompt prefix (caching)
            </label>
            <span className="font-mono font-semibold text-slate-900">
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
            className="w-full accent-emerald-700"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <label htmlFor={`${idPrefix}-batch`} className="font-medium text-slate-700">
              Can wait up to 24h (batch pricing)
            </label>
            <span className="font-mono font-semibold text-slate-900">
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
            className="w-full accent-emerald-700"
          />
        </div>
      </div>
    </fieldset>
  );
}
