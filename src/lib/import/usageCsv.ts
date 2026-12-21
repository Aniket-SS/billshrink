import { MODELS } from "@/data/models";
import type { WorkloadLine } from "@/lib/engine/types";

export type CsvSourceFormat = "openai" | "anthropic" | "generic";

export interface CsvImportResult {
  source: CsvSourceFormat;
  lines: WorkloadLine[];
  rowsParsed: number;
  daysDetected: number;
  scaledToMonthly: boolean;
  warnings: string[];
}

export const SAMPLE_OPENAI_CSV = `date,snapshot_id,n_requests,n_context_tokens_total,n_generated_tokens_total,input_cached_tokens
2026-12-01,gpt-6-3-astra,1400,2100000,420000,1260000
2026-12-02,gpt-6-3-astra,1350,2025000,405000,1215000
2026-12-01,gpt-6-2-sol,6500,5200000,975000,1040000
2026-12-02,gpt-6-2-sol,6800,5440000,1020000,1088000`;

export const SAMPLE_ANTHROPIC_CSV = `usage_date,model,requests,input_tokens,output_tokens,cache_read_input_tokens
2026-12-01,claude-opus-5-5,900,1800000,360000,1080000
2026-12-02,claude-opus-5-5,950,1900000,380000,1140000
2026-12-01,claude-sonnet-5-5,4200,4200000,840000,1260000
2026-12-02,claude-sonnet-5-5,4100,4100000,820000,1230000`;

const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB cap

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else if (ch !== undefined) {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");
}

function findColumnIndex(headers: string[], candidates: string[]): number {
  for (const candidate of candidates) {
    const idx = headers.indexOf(candidate);
    if (idx !== -1) return idx;
  }
  return -1;
}

function parseNumber(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replaceAll(",", "").trim();
  const value = Number(cleaned);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function mapRawModelToCatalog(rawModel: string): {
  modelId: string;
  provider: string;
  displayName: string;
  mappedFromLegacy: boolean;
} {
  const normalized = rawModel.trim().toLowerCase();

  const exact = MODELS.find(
    (m) =>
      m.id.toLowerCase() === normalized ||
      m.id.toLowerCase().endsWith(`/${normalized}`) ||
      m.name.toLowerCase() === normalized,
  );
  if (exact) {
    return {
      modelId: exact.id,
      provider: exact.provider,
      displayName: exact.name,
      mappedFromLegacy: false,
    };
  }

  // Map common OpenAI / Anthropic console model IDs to closest catalog tier.
  if (normalized.includes("opus")) {
    return {
      modelId: "anthropic/claude-opus-5-5",
      provider: "anthropic",
      displayName: "Claude Opus 5.5",
      mappedFromLegacy: true,
    };
  }
  if (normalized.includes("sonnet")) {
    return {
      modelId: "anthropic/claude-sonnet-5-5",
      provider: "anthropic",
      displayName: "Claude Sonnet 5.5",
      mappedFromLegacy: true,
    };
  }
  if (normalized.includes("haiku")) {
    return {
      modelId: "anthropic/claude-haiku-5-5",
      provider: "anthropic",
      displayName: "Claude Haiku 5.5",
      mappedFromLegacy: true,
    };
  }
  if (
    normalized.includes("mini") ||
    normalized.includes("nano") ||
    normalized.includes("luna") ||
    normalized.includes("3.5")
  ) {
    return {
      modelId: "openai/gpt-6-luna",
      provider: "openai",
      displayName: "GPT-6 Luna",
      mappedFromLegacy: true,
    };
  }
  if (
    normalized.includes("gpt-4o") ||
    normalized.includes("gpt-4.1") ||
    normalized.includes("gpt-5") ||
    normalized.includes("sol")
  ) {
    return {
      modelId: "openai/gpt-6-2-sol",
      provider: "openai",
      displayName: "GPT-6.2 Sol",
      mappedFromLegacy: true,
    };
  }
  if (
    normalized.includes("gpt") ||
    normalized.includes("o1") ||
    normalized.includes("o3") ||
    normalized.includes("astra")
  ) {
    return {
      modelId: "openai/gpt-6-3-astra",
      provider: "openai",
      displayName: "GPT-6.3 Astra",
      mappedFromLegacy: true,
    };
  }

  // Default fallback to OpenAI flagship if unrecognized.
  return {
    modelId: "openai/gpt-6-2-sol",
    provider: "openai",
    displayName: "GPT-6.2 Sol",
    mappedFromLegacy: true,
  };
}

interface AggregatedModel {
  rawModel: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
}

export function parseUsageCsv(csvText: string): CsvImportResult {
  if (csvText.length > MAX_CSV_BYTES) {
    throw new Error("CSV file is too large (max 2 MB).");
  }

  const rawLines = csvText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (rawLines.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  const headerLine = rawLines[0];
  if (!headerLine) {
    throw new Error("CSV header row is missing.");
  }
  const headers = parseCsvLine(headerLine).map(normalizeHeader);

  const modelIdx = findColumnIndex(headers, ["snapshot_id", "model", "model_id", "model_name"]);
  const inputIdx = findColumnIndex(headers, [
    "n_context_tokens_total",
    "input_tokens",
    "prompt_tokens",
    "uncached_input_tokens",
    "input_tokens_total",
  ]);
  const outputIdx = findColumnIndex(headers, [
    "n_generated_tokens_total",
    "output_tokens",
    "completion_tokens",
    "output_tokens_total",
  ]);
  const requestsIdx = findColumnIndex(headers, [
    "n_requests",
    "num_model_requests",
    "requests",
    "request_count",
  ]);
  const cachedIdx = findColumnIndex(headers, [
    "input_cached_tokens",
    "cache_read_input_tokens",
    "cached_tokens",
  ]);
  const dateIdx = findColumnIndex(headers, [
    "date",
    "usage_date",
    "timestamp",
    "day",
    "aggregation_timestamp",
  ]);

  if (modelIdx === -1 || inputIdx === -1 || outputIdx === -1) {
    throw new Error(
      "Could not detect OpenAI or Anthropic usage columns. Expected model, input tokens, and output tokens columns.",
    );
  }

  const source: CsvSourceFormat =
    headers.includes("snapshot_id") || headers.includes("n_context_tokens_total")
      ? "openai"
      : headers.includes("cache_read_input_tokens") || headers.includes("usage_date")
        ? "anthropic"
        : "generic";

  const byModel = new Map<string, AggregatedModel>();
  const distinctDates = new Set<string>();
  let rowsParsed = 0;

  for (let i = 1; i < rawLines.length; i += 1) {
    const rowText = rawLines[i];
    if (!rowText) continue;
    const cells = parseCsvLine(rowText);

    const rawModel = cells[modelIdx]?.trim();
    if (!rawModel) continue;

    const inputTokens = parseNumber(cells[inputIdx]);
    const outputTokens = parseNumber(cells[outputIdx]);
    const cachedTokens = cachedIdx !== -1 ? parseNumber(cells[cachedIdx]) : 0;
    const requests = requestsIdx !== -1 ? parseNumber(cells[requestsIdx]) : 1;

    if (inputTokens === 0 && outputTokens === 0) continue;

    if (dateIdx !== -1) {
      const dateVal = cells[dateIdx]?.slice(0, 10);
      if (dateVal) distinctDates.add(dateVal);
    }

    const existing = byModel.get(rawModel) ?? {
      rawModel,
      requests: 0,
      inputTokens: 0,
      outputTokens: 0,
      cachedInputTokens: 0,
    };

    existing.requests += requests > 0 ? requests : 1;
    existing.inputTokens += inputTokens;
    existing.outputTokens += outputTokens;
    existing.cachedInputTokens += cachedTokens;
    byModel.set(rawModel, existing);
    rowsParsed += 1;
  }

  if (byModel.size === 0) {
    throw new Error("No valid usage rows with token counts were found in the CSV.");
  }

  const daysDetected = distinctDates.size;
  const scaledToMonthly = daysDetected > 0 && daysDetected < 28;
  const scaleFactor = scaledToMonthly ? 30 / daysDetected : 1;

  const warnings: string[] = [];
  if (scaledToMonthly) {
    warnings.push(
      `Detected ${daysDetected} day${daysDetected === 1 ? "" : "s"} of usage; extrapolated request counts to a 30-day month.`,
    );
  }

  const lines: WorkloadLine[] = [];
  let idx = 0;

  for (const agg of byModel.values()) {
    idx += 1;
    const mapped = mapRawModelToCatalog(agg.rawModel);
    if (mapped.mappedFromLegacy) {
      warnings.push(`Mapped "${agg.rawModel}" to closest catalog model ${mapped.displayName}.`);
    }

    const monthlyRequests = Math.max(1, Math.round(agg.requests * scaleFactor));
    const avgInputTokens = Math.max(1, Math.round(agg.inputTokens / agg.requests));
    const avgOutputTokens = Math.max(1, Math.round(agg.outputTokens / agg.requests));

    const totalInputWithCache = agg.inputTokens + agg.cachedInputTokens;
    const rawCacheShare = totalInputWithCache > 0 ? agg.cachedInputTokens / totalInputWithCache : 0;
    const roundedCacheShare = Math.min(0.95, Math.round(rawCacheShare * 20) / 20);

    lines.push({
      id: `csv-${idx}-${mapped.modelId.replace(/[^a-z0-9]/gi, "")}`,
      label: `${mapped.displayName} workload`,
      provider: mapped.provider,
      modelId: mapped.modelId,
      requestsPerMonth: monthlyRequests,
      avgInputTokens,
      avgOutputTokens,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: roundedCacheShare,
      batchEligibleShare: 0,
    });
  }

  return {
    source,
    lines,
    rowsParsed,
    daysDetected,
    scaledToMonthly,
    warnings,
  };
}
