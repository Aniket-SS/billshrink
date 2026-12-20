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
      className: "border-indigo-400/30 bg-indigo-500/15 text-indigo-200",
    };
  }
  if (tier === 2) {
    return {
      label: "Tier 2 · Strong",
      className: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
    };
  }
  return {
    label: "Tier 3 · Capable",
    className: "border-zinc-700 bg-zinc-800/80 text-zinc-300",
  };
}

export function LineResultCard({ result }: LineResultCardProps) {
  const switched = result.recommendedModel.id !== result.currentModel.id;

  return (
    <article className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-6 shadow-lg shadow-black/20">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div>
          <h4 className="text-base font-semibold text-white">{result.label}</h4>
          <p className="mt-1 text-sm text-zinc-300">{result.reason}</p>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
            Monthly savings (list)
          </p>
          <p className="font-mono text-xl font-bold text-emerald-400 tabular-nums">
            {formatUsd(result.totalMonthlySavingsUsd)}/mo
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-4 text-sm sm:grid-cols-3">
        <div>
          <p className="text-xs text-zinc-400">Current setup</p>
          <p className="font-semibold text-white">{result.currentModel.name}</p>
          <p className="font-mono text-xs text-zinc-400 tabular-nums">
            {formatUsd(result.currentMonthlyUsd)}/mo
          </p>
        </div>

        <div>
          <p className="text-xs text-zinc-400">Recommended change</p>
          <p className="font-semibold text-white">
            {switched
              ? `Switch to ${result.recommendedModel.name}`
              : `Keep ${result.recommendedModel.name}`}
          </p>
          <p className="font-mono text-xs text-emerald-400 tabular-nums">
            {formatUsd(result.optimizedListMonthlyUsd)}/mo optimized
          </p>
        </div>

        <div>
          <p className="text-xs text-zinc-400">With Meterline (20% off)</p>
          <p className="font-mono font-semibold text-white tabular-nums">
            {formatUsd(result.withMeterlineMonthlyUsd)}/mo
          </p>
          <p className="font-mono text-xs text-zinc-400 tabular-nums">
            Saves {formatUsd(result.totalMonthlySavingsWithMeterlineUsd)}/mo
          </p>
        </div>
      </div>

      <div className="mt-5">
        <h5 className="mb-2 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
          Top 3 Qualifying Models (List Price Baseline)
        </h5>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-xs text-zinc-400">
                <th className="py-2 pr-3 font-medium">Model</th>
                <th className="px-3 py-2 font-medium">Quality Tier</th>
                <th className="px-3 py-2 text-right font-medium">Est. Cost</th>
                <th className="py-2 pl-3 font-medium">Trade-off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {result.topCandidates.map((candidate, idx) => {
                const badge = tierBadge(candidate.tier);
                return (
                  <tr key={candidate.model.id}>
                    <td className="py-2.5 pr-3 font-medium text-zinc-100">
                      {candidate.model.name}
                      {idx === 0 && (
                        <span className="ml-2 rounded border border-emerald-400/30 bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          Best value
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-white tabular-nums">
                      {formatUsd(candidate.monthlyCostUsd)}/mo
                    </td>
                    <td className="py-2.5 pl-3 text-xs text-zinc-400">{candidate.tradeoffNote}</td>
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
