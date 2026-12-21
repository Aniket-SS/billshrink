import type { OptimizationReport } from "@/lib/engine/types";

interface ReportCalloutProps {
  report: OptimizationReport;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export function ReportCallout({ report }: ReportCalloutProps) {
  if (report.isAlreadyEfficient) {
    return (
      <section className="rounded-lg border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900/60 dark:bg-amber-950/30">
        <h3 className="text-sm font-semibold text-amber-950 dark:text-amber-200">
          Your setup is already lean (under $50/mo in list savings)
        </h3>
        <p className="mt-1.5 text-sm text-amber-900/80 dark:text-zinc-300">
          Switching providers right now probably isn&apos;t worth the engineering time. Provider
          rates drop frequently, though — leave your email below if you want an alert when pricing
          changes for your stack.
        </p>
      </section>
    );
  }

  if (report.isHighSavings) {
    return (
      <section className="rounded-lg border border-l-4 border-zinc-200 border-l-emerald-600 bg-white p-5 dark:border-zinc-800 dark:border-l-emerald-500 dark:bg-[#141417]">
        <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-400">
          High-savings workload (&gt; $1,000/mo)
        </p>
        <h3 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Capture up to {formatUsd(report.totalAnnualSavingsWithMeterlineUsd)}
          /yr with Meterline
        </h3>
        <p className="mt-1.5 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Beyond list-price model switches, Meterline combines a routing gateway with committed-use
          capacity (assumed 20% discount) to bring your bill down to{" "}
          <strong className="font-mono font-semibold text-zinc-950 dark:text-zinc-100">
            {formatUsd(report.withMeterlineMonthlyUsd)}/mo
          </strong>
          .
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href="#save-report"
            className="rounded-md bg-emerald-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            Book a call with Meterline
          </a>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Save your report below to unlock a shareable link and call slot.
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-[#141417]">
      <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        Want to share this breakdown with your team?
      </h3>
      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
        Save your report below to get a public URL with your email and company name automatically
        stripped.
      </p>
    </section>
  );
}
