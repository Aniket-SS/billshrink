import type { LeverSavings } from "@/lib/engine/types";

interface LeverBreakdownChartProps {
  levers: LeverSavings;
  leverOrder: readonly string[];
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export function LeverBreakdownChart({ levers, leverOrder }: LeverBreakdownChartProps) {
  const items = [
    {
      label: "Model downgrade",
      value: levers.downgradeUsd,
      barClass: "bg-emerald-600",
      note: "Cheapest model meeting your quality tier",
    },
    {
      label: "Prompt caching",
      value: levers.cachingUsd,
      barClass: "bg-teal-600",
      note: "Applied on the recommended model (90% hit rate)",
    },
    {
      label: "Batch pricing",
      value: levers.batchUsd,
      barClass: "bg-cyan-600",
      note: "Applied to 24h-deferrable share",
    },
    {
      label: "Difficulty routing",
      value: levers.routingUsd,
      barClass: "bg-sky-600",
      note: "Easy prompt share routed to smallest qualifying model",
    },
    {
      label: "Meterline committed (20%)",
      value: levers.committedUsd,
      barClass: "bg-slate-800",
      note: "Assumed flat 20% off post-optimization list spend",
    },
  ];

  const total = items.reduce((sum, item) => sum + item.value, 0);
  const maxVal = Math.max(...items.map((item) => item.value), 0);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-950">Monthly Savings by Lever</h3>
        <p className="mt-1 text-xs text-slate-600">
          Levers are applied sequentially on residual spend—never double-counted.
        </p>
      </div>

      <div className="space-y-4" role="list" aria-label="Savings breakdown by lever">
        {items.map((item) => {
          const widthPct =
            maxVal > 0 && item.value > 0 ? Math.max(4, Math.round((item.value / maxVal) * 100)) : 0;
          const sharePct = total > 0 ? Math.round((item.value / total) * 100) : 0;

          return (
            <div key={item.label} role="listitem" className="space-y-1">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-slate-900">{item.label}</span>
                <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {formatUsd(item.value)}/mo{" "}
                  <span className="font-normal text-slate-500">({sharePct}%)</span>
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${item.barClass}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">{item.note}</p>
            </div>
          );
        })}
      </div>

      <details className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
        <summary className="cursor-pointer font-medium text-slate-900">
          Why this order? (How we prevent double-counting)
        </summary>
        <ol className="mt-2 list-decimal space-y-1 pl-4">
          {leverOrder.map((step) => (
            <li key={step}>{step.replace(/^\d+\.\s*/, "")}</li>
          ))}
        </ol>
      </details>
    </section>
  );
}
