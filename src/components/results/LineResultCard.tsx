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
      className: "bg-indigo-50 text-indigo-800 border-indigo-200",
    };
  }
  if (tier === 2) {
    return {
      label: "Tier 2 · Strong",
      className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    };
  }
  return {
    label: "Tier 3 · Capable",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  };
}

export function LineResultCard({ result }: LineResultCardProps) {
  const switched = result.recommendedModel.id !== result.currentModel.id;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h4 className="text-base font-semibold text-slate-950">{result.label}</h4>
          <p className="mt-1 text-sm text-slate-700">{result.reason}</p>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Monthly savings (list)
          </p>
          <p className="font-mono text-xl font-bold text-emerald-700 tabular-nums">
            {formatUsd(result.totalMonthlySavingsUsd)}/mo
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-3">
        <div>
          <p className="text-xs text-slate-500">Current setup</p>
          <p className="font-semibold text-slate-900">{result.currentModel.name}</p>
          <p className="font-mono text-xs text-slate-600 tabular-nums">
            {formatUsd(result.currentMonthlyUsd)}/mo
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Recommended change</p>
          <p className="font-semibold text-slate-900">
            {switched
              ? `Switch to ${result.recommendedModel.name}`
              : `Keep ${result.recommendedModel.name}`}
          </p>
          <p className="font-mono text-xs text-emerald-700 tabular-nums">
            {formatUsd(result.optimizedListMonthlyUsd)}/mo optimized
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">With Meterline (20% off)</p>
          <p className="font-mono font-semibold text-slate-900 tabular-nums">
            {formatUsd(result.withMeterlineMonthlyUsd)}/mo
          </p>
          <p className="font-mono text-xs text-slate-600 tabular-nums">
            Saves {formatUsd(result.totalMonthlySavingsWithMeterlineUsd)}/mo
          </p>
        </div>
      </div>

      <div className="mt-5">
        <h5 className="mb-2 text-xs font-semibold tracking-wide text-slate-600 uppercase">
          Top 3 Qualifying Models (List Price Baseline)
        </h5>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2 pr-3 font-medium">Model</th>
                <th className="px-3 py-2 font-medium">Quality Tier</th>
                <th className="px-3 py-2 text-right font-medium">Est. Cost</th>
                <th className="py-2 pl-3 font-medium">Trade-off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.topCandidates.map((candidate, idx) => {
                const badge = tierBadge(candidate.tier);
                return (
                  <tr key={candidate.model.id}>
                    <td className="py-2.5 pr-3 font-medium text-slate-900">
                      {candidate.model.name}
                      {idx === 0 && (
                        <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">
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
                    <td className="px-3 py-2.5 text-right font-mono text-slate-900 tabular-nums">
                      {formatUsd(candidate.monthlyCostUsd)}/mo
                    </td>
                    <td className="py-2.5 pl-3 text-xs text-slate-600">{candidate.tradeoffNote}</td>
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
