import { LeverBreakdownChart } from "@/components/results/LeverBreakdownChart";
import { LineResultCard } from "@/components/results/LineResultCard";
import { ReportCallout } from "@/components/results/ReportCallout";
import { SaveReportForm } from "@/components/results/SaveReportForm";
import type { OptimizationReport, WorkloadLine } from "@/lib/engine/types";

interface ResultsViewProps {
  report: OptimizationReport;
  /** Pass lines on the interactive calculator page; omit on public /r/[id] pages. */
  lines?: WorkloadLine[];
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export function ResultsView({ report, lines }: ResultsViewProps) {
  const pctSaved =
    report.currentMonthlyUsd > 0
      ? Math.round((report.totalMonthlySavingsUsd / report.currentMonthlyUsd) * 100)
      : 0;

  return (
    <section aria-live="polite" className="space-y-6 pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold tracking-tight text-slate-950">Your Cost Breakdown</h2>
        <span className="text-xs text-slate-600">
          Deterministic math · official list prices checked Dec 18, 2026
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Current monthly spend
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-950 tabular-nums">
            {formatUsd(report.currentMonthlyUsd)}
          </p>
          <p className="mt-1 text-xs text-slate-500">per month at list price</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Optimized monthly spend
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-950 tabular-nums">
            {formatUsd(report.optimizedListMonthlyUsd)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {formatUsd(report.withMeterlineMonthlyUsd)}/mo with Meterline 20%
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-emerald-800 uppercase">
            Annual savings (list)
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-800 tabular-nums">
            {formatUsd(report.totalAnnualSavingsUsd)}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">
            {pctSaved}% reduction ({formatUsd(report.totalMonthlySavingsUsd)}/mo)
          </p>
        </div>
      </div>

      <ReportCallout report={report} />

      {lines && lines.length > 0 && <SaveReportForm lines={lines} report={report} />}

      <LeverBreakdownChart levers={report.leverTotals} leverOrder={report.leverOrder} />

      <div className="space-y-4">
        <h3 className="text-base font-semibold text-slate-950">Per-Line Breakdown</h3>
        {report.lines.map((line) => (
          <LineResultCard key={line.lineId} result={line} />
        ))}
      </div>
    </section>
  );
}
