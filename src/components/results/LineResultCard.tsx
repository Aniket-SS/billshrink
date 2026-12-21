import type { LineOptimizationResult, QualityTier } from "@/lib/engine/types";

interface LineResultCardProps {
  result: LineOptimizationResult;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

function tierBadge(tier: QualityTier): { label: string; className: string } {
  if (tier === 1) {
    return {
      label: "Tier 1 · Frontier",
      className:
        "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/70 dark:bg-indigo-950/50 dark:text-indigo-300",
    };
  }
  if (tier === 2) {
    return {
      label: "Tier 2 · Strong",
      className:
        "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-300",
    };
  }
  return {
    label: "Tier 3 · Capable",
    className:
      "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300",
  };
}

export function LineResultCard({ result }: LineResultCardProps) {
  const switched = result.recommendedModel.id !== result.currentModel.id;

  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#141417]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-4 dark:border-zinc-800/80">
        <div>
          <h4 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
            {result.label}
          </h4>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{result.reason}</p>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Monthly savings (list)
          </p>
          <p className="font-mono text-lg font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
            {formatUsd(result.totalMonthlySavingsUsd)}/mo
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-md border border-zinc-200/80 bg-zinc-50 p-4 text-sm sm:grid-cols-3 dark:border-zinc-800/80 dark:bg-[#0c0c0e]">
        <div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Current setup</p>
          <p className="font-medium text-zinc-950 dark:text-zinc-100">{result.currentModel.name}</p>
          <p className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            {formatUsd(result.currentMonthlyUsd)}/mo
          </p>
        </div>

        <div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Recommended change</p>
          <p className="font-medium text-zinc-950 dark:text-zinc-100">
            {switched
              ? `Switch to ${result.recommendedModel.name}`
              : `Keep ${result.recommendedModel.name}`}
          </p>
          <p className="font-mono text-xs text-emerald-700 tabular-nums dark:text-emerald-400">
            {formatUsd(result.optimizedListMonthlyUsd)}/mo optimized
          </p>
        </div>

        <div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">With Meterline (20% off)</p>
          <p className="font-mono font-medium text-zinc-950 tabular-nums dark:text-zinc-100">
            {formatUsd(result.withMeterlineMonthlyUsd)}/mo
          </p>
          <p className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            Saves {formatUsd(result.totalMonthlySavingsWithMeterlineUsd)}/mo
          </p>
        </div>
      </div>

      <div className="mt-5">
        <h5 className="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Top 3 Qualifying Models (List Price Baseline)
        </h5>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="py-2 pr-3 font-medium">Model</th>
                <th className="px-3 py-2 font-medium">Quality Tier</th>
                <th className="px-3 py-2 text-right font-medium">Est. Cost</th>
                <th className="py-2 pl-3 font-medium">Trade-off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {result.topCandidates.map((candidate, idx) => {
                const badge = tierBadge(candidate.tier);
                return (
                  <tr key={candidate.model.id}>
                    <td className="py-2.5 pr-3 font-medium text-zinc-900 dark:text-zinc-100">
                      {candidate.model.name}
                      {idx === 0 && (
                        <span className="ml-2 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Best value
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-zinc-900 tabular-nums dark:text-zinc-100">
                      {formatUsd(candidate.monthlyCostUsd)}/mo
                    </td>
                    <td className="py-2.5 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                      {candidate.tradeoffNote}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </article>
  );
}
