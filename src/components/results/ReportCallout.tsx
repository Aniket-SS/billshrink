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
      <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
        <h3 className="text-base font-semibold text-amber-200">
          Your setup is already lean (under $50/mo in list savings)
        </h3>
        <p className="mt-1.5 text-sm text-zinc-300">
          We won&apos;t invent fake savings—switching providers right now likely isn&apos;t worth
          the engineering time. Providers cut prices often, though; leave your email below and
          we&apos;ll alert you when prices drop for your stack.
        </p>
      </section>
    );
  }

  if (report.isHighSavings) {
    return (
      <section className="rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-950/70 via-zinc-900/90 to-zinc-950 p-6 shadow-lg shadow-black/30">
        <p className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
          High-savings workload (&gt; $1,000/mo)
        </p>
        <h3 className="mt-1 text-xl font-bold tracking-tight text-white">
          Capture up to {formatUsd(report.totalAnnualSavingsWithMeterlineUsd)}
          /yr with Meterline
        </h3>
        <p className="mt-2 max-w-2xl text-sm text-zinc-300">
          Beyond list-price model switches, Meterline combines a routing gateway with committed-use
          capacity (assumed 20% discount) to bring your bill down to{" "}
          <strong className="font-mono text-emerald-300">
            {formatUsd(report.withMeterlineMonthlyUsd)}/mo
          </strong>
          .
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href="#save-report"
            className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"
          >
            Book a call with Meterline
          </a>
          <span className="text-xs text-zinc-400">
            Save your report below to unlock a shareable link and call slot.
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
      <h3 className="text-sm font-semibold text-emerald-300">
        Want to share this breakdown with your team?
      </h3>
      <p className="mt-1 text-sm text-zinc-300">
        Save your report below to get a public URL with your email and company name automatically
        stripped.
      </p>
    </section>
  );
}
