"use client";

import { useState } from "react";
import { PlainEnglishIntake } from "@/components/PlainEnglishIntake";
import { ResultsView } from "@/components/results/ResultsView";
import { WorkloadForm } from "@/components/WorkloadForm";
import {
  calculateOptimizationReport,
  type OptimizationReport,
  type WorkloadLine,
} from "@/lib/engine";
import type { ParsedIntakeLine } from "@/lib/intake/schema";
import { saveWorkloadLines } from "@/lib/storage/workload";

export function OptimizerWorkspace() {
  const [report, setReport] = useState<OptimizationReport | null>(null);
  const [calculatedLines, setCalculatedLines] = useState<WorkloadLine[]>([]);
  const [inferredSummary, setInferredSummary] = useState<
    Array<{ label: string; fields: string[] }>
  >([]);

  const handleExtracted = (extracted: ParsedIntakeLine[]) => {
    saveWorkloadLines(extracted.map((item) => item.line));
    setInferredSummary(
      extracted.map((item) => ({
        label: item.line.label,
        fields: item.inferredFields,
      })),
    );
    // Require user review before running any cost calculation.
    setReport(null);
    setCalculatedLines([]);
  };

  const handleCalculate = (lines: WorkloadLine[]) => {
    setCalculatedLines(lines);
    setReport(calculateOptimizationReport(lines));
  };

  return (
    <div className="space-y-8">
      <PlainEnglishIntake onExtracted={handleExtracted} />

      {inferredSummary.length > 0 && (
        <aside
          aria-live="polite"
          className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950"
        >
          <p className="font-semibold">Review extracted fields before calculating</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-indigo-900">
            {inferredSummary.map((item) => (
              <li key={item.label}>
                <strong>{item.label}:</strong>{" "}
                {item.fields.length > 0
                  ? `inferred ${item.fields.join(", ")}`
                  : "all fields explicitly stated"}
              </li>
            ))}
          </ul>
        </aside>
      )}

      <WorkloadForm onCalculate={handleCalculate} />
      {report && <ResultsView report={report} lines={calculatedLines} />}
    </div>
  );
}
