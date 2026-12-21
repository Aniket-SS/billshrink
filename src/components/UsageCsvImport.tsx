"use client";

import { useRef, useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";
import {
  type CsvImportResult,
  parseUsageCsv,
  SAMPLE_ANTHROPIC_CSV,
  SAMPLE_OPENAI_CSV,
} from "@/lib/import/usageCsv";

interface UsageCsvImportProps {
  onImported: (lines: WorkloadLine[], summary: CsvImportResult) => void;
}

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function UsageCsvImport({ onImported }: UsageCsvImportProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseUsageCsv(text);
      onImported(parsed.lines, parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not parse the uploaded CSV.");
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <section className="rounded-lg border border-zinc-200 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-[#141417]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
            Import OpenAI or Anthropic usage CSV{" "}
            <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Parsed locally in your browser — raw billing files never leave your device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
            id="usage-csv-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Upload usage CSV
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile("openai-usage-sample.csv", SAMPLE_OPENAI_CSV)}
            className="text-xs text-zinc-500 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-100"
          >
            Sample OpenAI CSV
          </button>
          <span className="text-zinc-300 dark:text-zinc-700">·</span>
          <button
            type="button"
            onClick={() => downloadTextFile("anthropic-usage-sample.csv", SAMPLE_ANTHROPIC_CSV)}
            className="text-xs text-zinc-500 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-100"
          >
            Sample Anthropic CSV
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {error}
        </p>
      )}
    </section>
  );
}
