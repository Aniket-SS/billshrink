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
    <section
      aria-live="polite"
      className="space-y-6 border-t border-zinc-200 pt-8 dark:border-zinc-800/80"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Cost Breakdown
        </h2>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Published provider list prices checked Dec 18, 2026
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#141417]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Current monthly spend
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-zinc-950 tabular-nums sm:text-3xl dark:text-zinc-50">
            {formatUsd(report.currentMonthlyUsd)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">per month at list price</p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#141417]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Optimized monthly spend
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-zinc-950 tabular-nums sm:text-3xl dark:text-zinc-50">
            {formatUsd(report.optimizedListMonthlyUsd)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {formatUsd(report.withMeterlineMonthlyUsd)}/mo with Meterline 20%
          </p>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900/70 dark:bg-emerald-950/30">
          <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
            Annual savings (list)
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-emerald-700 tabular-nums sm:text-3xl dark:text-emerald-400">
            {formatUsd(report.totalAnnualSavingsUsd)}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-800/80 dark:text-emerald-300/90">
            {pctSaved}% reduction ({formatUsd(report.totalMonthlySavingsUsd)}/mo)
          </p>
        </div>
      </div>

      <ReportCallout report={report} />

      {lines && lines.length > 0 && <SaveReportForm lines={lines} report={report} />}

      <LeverBreakdownChart levers={report.leverTotals} leverOrder={report.leverOrder} />

      <div className="space-y-4">
        <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-100">
          Per-Line Breakdown
        </h3>
        {report.lines.map((line) => (
          <LineResultCard key={line.lineId} result={line} />
        ))}
      </div>
    </section>
  );
}
