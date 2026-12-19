"use client";

import { useState } from "react";
import { ResultsView } from "@/components/results/ResultsView";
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
      {report && <ResultsView report={report} />}
    </div>
  );
}
