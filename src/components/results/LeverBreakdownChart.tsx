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
      barClass: "bg-emerald-600 dark:bg-emerald-500",
      note: "Cheapest model meeting your quality tier",
    },
    {
      label: "Prompt caching",
      value: levers.cachingUsd,
      barClass: "bg-emerald-500/75 dark:bg-emerald-400/75",
      note: "Applied on the recommended model (90% hit rate)",
    },
    {
      label: "Batch pricing",
      value: levers.batchUsd,
      barClass: "bg-zinc-700 dark:bg-zinc-300",
      note: "Applied to 24h-deferrable share",
    },
    {
      label: "Difficulty routing",
      value: levers.routingUsd,
      barClass: "bg-zinc-500 dark:bg-zinc-400",
      note: "Easy prompt share routed to smallest qualifying model",
    },
    {
      label: "Meterline committed (20%)",
      value: levers.committedUsd,
      barClass: "bg-zinc-400 dark:bg-zinc-600",
      note: "Assumed flat 20% off post-optimization list spend",
    },
  ];

  const total = items.reduce((sum, item) => sum + item.value, 0);
  const maxVal = Math.max(...items.map((item) => item.value), 0);

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#141417]">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
          Monthly Savings by Lever
        </h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Each lever applies sequentially to residual spend so savings are never double-counted.
        </p>
      </div>

      <div className="space-y-4" role="list" aria-label="Savings breakdown by lever">
        {items.map((item) => {
          const widthPct =
            maxVal > 0 && item.value > 0 ? Math.max(3, Math.round((item.value / maxVal) * 100)) : 0;
          const sharePct = total > 0 ? Math.round((item.value / total) * 100) : 0;

          return (
            <div key={item.label} role="listitem" className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{item.label}</span>
                <span className="font-mono text-xs font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                  {formatUsd(item.value)}/mo{" "}
                  <span className="font-normal text-zinc-500 dark:text-zinc-400">
                    ({sharePct}%)
                  </span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all ${item.barClass}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.note}</p>
            </div>
          );
        })}
      </div>

      <details className="mt-5 rounded-md border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-[#0c0c0e] dark:text-zinc-300">
        <summary className="cursor-pointer font-medium text-zinc-900 dark:text-zinc-200">
          Why this order? (How we prevent double-counting)
        </summary>
        <ol className="mt-2 list-decimal space-y-1 pl-4 text-zinc-600 dark:text-zinc-400">
          {leverOrder.map((step) => (
            <li key={step}>{step.replace(/^\d+\.\s*/, "")}</li>
          ))}
        </ol>
      </details>
    </section>
  );
}
