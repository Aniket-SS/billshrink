import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ResultsView } from "@/components/results/ResultsView";
import { SiteHeader } from "@/components/SiteHeader";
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
      <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#141417]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Shared LLM Cost Optimization Report
          </h1>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Generated {formattedDate} · PII stripped
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="py-2 pr-3 font-medium">Workload</th>
                <th className="px-3 py-2 font-medium">Current Model</th>
                <th className="px-3 py-2 text-right font-medium">Requests / mo</th>
                <th className="py-2 pl-3 text-right font-medium">Avg In / Out Tokens</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-zinc-700 dark:divide-zinc-800/70 dark:text-zinc-300">
              {record.lines.map((line) => (
                <tr key={line.id}>
                  <td className="py-2 pr-3 font-medium text-zinc-950 dark:text-zinc-100">
                    {line.label}
                  </td>
                  <td className="px-3 py-2 font-mono text-zinc-600 dark:text-zinc-300">
                    {line.modelId}
                  </td>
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
    <div className="rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-[#141417] dark:text-zinc-400">
      Loading shared cost report…
    </div>
  );
}

export default function PublicReportPage({ params }: PageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader rightNote="Shared public report" />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            ← Analyze your own stack
          </Link>
        </div>

        <Suspense fallback={<ReportFallback />}>
          <ReportContent params={params} />
        </Suspense>

        <section className="rounded-lg border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-[#141417]">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            How much is your team spending on LLM tokens?
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Run your own workload in 30 seconds across 16 models and 6 providers with no login
            required.
          </p>
          <div className="mt-4">
            <Link
              href="/"
              className="inline-block rounded-md bg-emerald-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              Calculate my LLM savings
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
