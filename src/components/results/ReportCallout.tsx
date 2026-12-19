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
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-6">
        <h3 className="text-base font-semibold text-amber-950">
          Your setup is already lean (under $50/mo in list savings)
        </h3>
        <p className="mt-1.5 text-sm text-amber-900">
          We won&apos;t invent fake savings—switching providers right now likely isn&apos;t worth
          the engineering time. Providers cut prices often, though; leave your email once lead
          capture is enabled and we&apos;ll alert you when prices drop for your stack.
        </p>
      </section>
    );
  }

  if (report.isHighSavings) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-950 p-6 text-white shadow-sm">
        <p className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
          High-savings workload (&gt; $1,000/mo)
        </p>
        <h3 className="mt-1 text-xl font-bold tracking-tight">
          Capture up to {formatUsd(report.totalAnnualSavingsWithMeterlineUsd)}
          /yr with Meterline
        </h3>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Beyond list-price model switches, Meterline combines a routing gateway with committed-use
          capacity (assumed 20% discount) to bring your bill down to{" "}
          <strong className="font-mono text-white">
            {formatUsd(report.withMeterlineMonthlyUsd)}/mo
          </strong>
          .
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href="#save-report"
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Book a call with Meterline
          </a>
          <span className="text-xs text-slate-400">
            Save your report below to unlock a shareable link and call slot.
          </span>
        </div>
      </section>
    );
  }

  return (
    <section id="save-report" className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
      <h3 className="text-sm font-semibold text-emerald-950">
        Want to share this breakdown with your team?
      </h3>
      <p className="mt-1 text-sm text-emerald-900">
        Email report saving and public shareable URLs are up next—your workload inputs are saved
        locally in your browser in the meantime.
      </p>
    </section>
  );
}
