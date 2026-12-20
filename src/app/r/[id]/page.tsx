import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ResultsView } from "@/components/results/ResultsView";
import { getPublicReportById } from "@/lib/db/reports";

function fmtUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const record = await getPublicReportById(id);

  if (!record) {
    return {
      title: "Report Not Found — BillShrink",
      description: "This LLM cost report could not be found.",
    };
  }

  const { report } = record;
  const title = report.isAlreadyEfficient
    ? "BillShrink Report: Already-Lean LLM Stack"
    : `Save ${fmtUsd(report.totalAnnualSavingsUsd)}/yr on LLM APIs — BillShrink`;

  const description = `Current spend ${fmtUsd(report.currentMonthlyUsd)}/mo → Optimized ${fmtUsd(report.optimizedListMonthlyUsd)}/mo across ${record.lines.length} workload${record.lines.length === 1 ? "" : "s"}.`;
  const ogImageUrl = `/r/${id}/opengraph-image`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: `/r/${id}`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

async function ReportContent({ params }: PageProps) {
  const { id } = await params;
  const record = await getPublicReportById(id);

  if (!record) {
    notFound();
  }

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(new Date(record.createdAt));

  return (
    <>
      <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-5 shadow-lg shadow-black/20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold tracking-tight text-white">
            Shared LLM Cost Optimization Report
          </h1>
          <span className="text-xs text-zinc-400">Generated {formattedDate} · PII stripped</span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2 pr-3 font-medium">Workload</th>
                <th className="px-3 py-2 font-medium">Current Model</th>
                <th className="px-3 py-2 text-right font-medium">Requests / mo</th>
                <th className="py-2 pl-3 text-right font-medium">Avg In / Out Tokens</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70 text-zinc-200">
              {record.lines.map((line) => (
                <tr key={line.id}>
                  <td className="py-2 pr-3 font-medium text-white">{line.label}</td>
                  <td className="px-3 py-2 font-mono text-zinc-300">{line.modelId}</td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">
                    {line.requestsPerMonth.toLocaleString()}
                  </td>
                  <td className="py-2 pl-3 text-right font-mono tabular-nums">
                    {line.avgInputTokens.toLocaleString()} / {line.avgOutputTokens.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ResultsView report={record.report} />
    </>
  );
}

function ReportFallback() {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-sm text-zinc-400">
      Loading shared cost report…
    </div>
  );
}

export default function PublicReportPage({ params }: PageProps) {
  return (
    <div className="min-h-screen bg-[#070b10] bg-[radial-gradient(ellipse_80%_40%_at_50%_-10%,rgba(16,185,129,0.14),transparent)] text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-[#070b10]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
            />
            <span className="text-lg font-bold tracking-tight text-white">
              Bill<span className="text-emerald-400">Shrink</span>
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-lg bg-emerald-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
          >
            Analyze your own stack →
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
        <Suspense fallback={<ReportFallback />}>
          <ReportContent params={params} />
        </Suspense>

        <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
          <h2 className="text-lg font-bold text-white">
            How much is your team overpaying for LLM tokens?
          </h2>
          <p className="mt-1 text-sm text-zinc-300">
            Run your own workload in 30 seconds across 16 models and 6 providers—no login required.
          </p>
          <div className="mt-4">
            <Link
              href="/"
              className="inline-block rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"
            >
              Calculate my LLM savings →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
