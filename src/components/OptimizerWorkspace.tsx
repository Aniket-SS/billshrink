"use client";

import { useState } from "react";
import { WorkloadForm } from "@/components/WorkloadForm";
import {
  calculateOptimizationReport,
  type OptimizationReport,
  type WorkloadLine,
} from "@/lib/engine";

export function OptimizerWorkspace() {
  const [report, setReport] = useState<OptimizationReport | null>(null);

  const handleCalculate = (lines: WorkloadLine[]) => {
    setReport(calculateOptimizationReport(lines));
  };

  return (
    <div className="space-y-8">
      <WorkloadForm onCalculate={handleCalculate} />

      {report && (
        <section
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-slate-900"
        >
          <p className="text-sm font-semibold text-emerald-900">
            Instant preview (full Results Page coming in Block 2)
          </p>
          <p className="mt-1 text-sm text-slate-700">
            Current spend:{" "}
            <strong className="font-mono">${report.currentMonthlyUsd.toLocaleString()}/mo</strong> →
            Optimized list:{" "}
            <strong className="font-mono">
              ${report.optimizedListMonthlyUsd.toLocaleString()}/mo
            </strong>{" "}
            (saves{" "}
            <strong className="font-mono text-emerald-800">
              ${report.totalAnnualSavingsUsd.toLocaleString()}/yr
            </strong>
            )
          </p>
        </section>
      )}
    </div>
  );
}
