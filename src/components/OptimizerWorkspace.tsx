"use client";

import { useState } from "react";
import { PlainEnglishIntake } from "@/components/PlainEnglishIntake";
import { ResultsView } from "@/components/results/ResultsView";
import { UsageCsvImport } from "@/components/UsageCsvImport";
import { WorkloadForm } from "@/components/WorkloadForm";
import {
  calculateOptimizationReport,
  type OptimizationReport,
  type WorkloadLine,
} from "@/lib/engine";
import type { CsvImportResult } from "@/lib/import/usageCsv";
import type { ParsedIntakeLine } from "@/lib/intake/schema";
import { saveWorkloadLines } from "@/lib/storage/workload";

export function OptimizerWorkspace() {
  const [report, setReport] = useState<OptimizationReport | null>(null);
  const [calculatedLines, setCalculatedLines] = useState<WorkloadLine[]>([]);
  const [inferredSummary, setInferredSummary] = useState<
    Array<{ label: string; fields: string[] }>
  >([]);
  const [csvNotice, setCsvNotice] = useState<string[] | null>(null);

  const handleExtracted = (extracted: ParsedIntakeLine[]) => {
    saveWorkloadLines(extracted.map((item) => item.line));
    setInferredSummary(
      extracted.map((item) => ({
        label: item.line.label,
        fields: item.inferredFields,
      })),
    );
    setCsvNotice(null);
    setReport(null);
    setCalculatedLines([]);
  };

  const handleCsvImported = (lines: WorkloadLine[], summary: CsvImportResult) => {
    saveWorkloadLines(lines);
    setInferredSummary([]);
    setCsvNotice([
      `Imported ${lines.length} workload line${lines.length === 1 ? "" : "s"} from ${summary.rowsParsed} ${summary.source.toUpperCase()} CSV row${summary.rowsParsed === 1 ? "" : "s"}. Review task types and quality bars below before calculating.`,
      ...summary.warnings,
    ]);
    setReport(null);
    setCalculatedLines([]);
  };

  const handleCalculate = (lines: WorkloadLine[]) => {
    setCalculatedLines(lines);
    setReport(calculateOptimizationReport(lines));
  };

  return (
    <div className="space-y-6">
      <PlainEnglishIntake onExtracted={handleExtracted} />
      <UsageCsvImport onImported={handleCsvImported} />

      {inferredSummary.length > 0 && (
        <aside
          aria-live="polite"
          className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100"
        >
          <p className="font-medium text-emerald-900 dark:text-emerald-300">
            Review extracted fields before calculating
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-emerald-900/80 dark:text-zinc-300">
            {inferredSummary.map((item) => (
              <li key={item.label}>
                <strong className="font-semibold text-zinc-950 dark:text-zinc-100">
                  {item.label}:
                </strong>{" "}
                {item.fields.length > 0
                  ? `inferred ${item.fields.join(", ")}`
                  : "all fields explicitly stated"}
              </li>
            ))}
          </ul>
        </aside>
      )}

      {csvNotice && (
        <aside
          aria-live="polite"
          className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100"
        >
          <p className="font-semibold text-emerald-900 dark:text-emerald-300">Usage CSV imported</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-emerald-900/80 dark:text-zinc-300">
            {csvNotice.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </aside>
      )}

      <WorkloadForm onCalculate={handleCalculate} />
      {report && <ResultsView report={report} lines={calculatedLines} />}
    </div>
  );
}
