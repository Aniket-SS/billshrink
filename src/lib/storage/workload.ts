import { z } from "zod";
import { WorkloadLineSchema, type WorkloadLine } from "@/lib/engine/types";

const STORAGE_KEY = "billshrink.workload.v1";
const WorkloadListSchema = z.array(WorkloadLineSchema).min(1);

export const DEFAULT_WORKLOAD_LINES: WorkloadLine[] = [
  {
    id: "line-support-bot",
    label: "Customer support bot",
    provider: "openai",
    modelId: "openai/gpt-6-3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.6,
    batchEligibleShare: 0,
  },
  {
    id: "line-ticket-tagging",
    label: "Nightly ticket tagging",
    provider: "anthropic",
    modelId: "anthropic/claude-opus-5-5",
    requestsPerMonth: 200_000,
    avgInputTokens: 600,
    avgOutputTokens: 80,
    taskType: "classification_extraction",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0.3,
    batchEligibleShare: 1,
  },
];

export function createNewWorkloadLine(): WorkloadLine {
  return {
    id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: "New workload",
    provider: "openai",
    modelId: "openai/gpt-6-2-sol",
    requestsPerMonth: 25_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 300,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.25,
    batchEligibleShare: 0,
  };
}

let cachedRaw: string | null = null;
let cachedLines: WorkloadLine[] = DEFAULT_WORKLOAD_LINES;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeWorkload(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = null;
      emitChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getWorkloadSnapshot(): WorkloadLine[] {
  if (typeof window === "undefined") {
    return DEFAULT_WORKLOAD_LINES;
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) {
    return cachedLines;
  }
  cachedRaw = raw;
  if (!raw) {
    cachedLines = DEFAULT_WORKLOAD_LINES;
    return cachedLines;
  }
  try {
    const parsed = WorkloadListSchema.safeParse(JSON.parse(raw));
    cachedLines = parsed.success ? parsed.data : DEFAULT_WORKLOAD_LINES;
  } catch {
    cachedLines = DEFAULT_WORKLOAD_LINES;
  }
  return cachedLines;
}

export function getServerWorkloadSnapshot(): WorkloadLine[] {
  return DEFAULT_WORKLOAD_LINES;
}

export function saveWorkloadLines(lines: WorkloadLine[]): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(lines);
  window.localStorage.setItem(STORAGE_KEY, serialized);
  cachedRaw = serialized;
  cachedLines = lines;
  emitChange();
}
