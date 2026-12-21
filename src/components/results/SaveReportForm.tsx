"use client";

import { useState } from "react";
import type { OptimizationReport, WorkloadLine } from "@/lib/engine/types";
import type { SPEND_BANDS } from "@/lib/leads/schema";

const SPEND_BAND_LABELS: Record<(typeof SPEND_BANDS)[number], string> = {
  under_500: "Under $500 / mo",
  "500_to_2k": "$500 – $2,000 / mo",
  "2k_to_10k": "$2,000 – $10,000 / mo",
  "10k_to_50k": "$10,000 – $50,000 / mo",
  over_50k: "Over $50,000 / mo",
};

const INPUT_CLASS =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/15 focus:outline-none dark:border-zinc-700/80 dark:bg-[#0c0c0e] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20";

interface SaveReportFormProps {
  lines: WorkloadLine[];
  report: OptimizationReport;
}

export function SaveReportForm({ lines, report }: SaveReportFormProps) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const heading = report.isAlreadyEfficient
    ? "Get notified when prices drop for your stack"
    : report.isHighSavings
      ? "Save report & request a Meterline call"
      : "Email me this report & unlock a shareable link";

  const buttonLabel = report.isAlreadyEfficient
    ? "Notify me on price drops"
    : report.isHighSavings
      ? "Save report & book Meterline call"
      : "Save & get shareable URL";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName,
          role,
          spendBand: spendBand || undefined,
          wantsPriceAlerts: report.isAlreadyEfficient,
          wantsMeterlineCall: report.isHighSavings,
          website,
          lines,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        shareUrl?: string;
        emailSent?: boolean;
        message?: string;
      };

      if (!res.ok || !data.ok || !data.shareUrl) {
        setError(data.message ?? "Could not save report. Please try again.");
        return;
      }

      setSavedUrl(data.shareUrl);
      setEmailSent(Boolean(data.emailSent));
    } catch {
      setError("Network error saving your report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!savedUrl) return;
    await navigator.clipboard.writeText(savedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (savedUrl) {
    return (
      <section
        id="save-report"
        className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900/70 dark:bg-emerald-950/30"
      >
        <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
          Report saved
        </h3>
        <p className="mt-1 text-sm text-emerald-900/80 dark:text-zinc-300">
          {emailSent
            ? "We emailed your link and stripped your email and company name from the public page so you can share it safely."
            : "Your public report link is ready (email and company name are stripped from the public page)."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            type="text"
            readOnly
            value={savedUrl}
            aria-label="Shareable report URL"
            className="min-w-[240px] flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-[#0c0c0e] dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-md bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
          <a
            href={savedUrl}
            className="rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Open report
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      id="save-report"
      className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#141417]"
    >
      <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{heading}</h3>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
        Your email and company name are never shown on the public shareable URL.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="hidden" aria-hidden="true">
          <label htmlFor="lead-website">Website</label>
          <input
            id="lead-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-email"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Email address *
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="lead-company"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Company name (optional)
            </label>
            <input
              id="lead-company"
              type="text"
              maxLength={120}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Inc."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="lead-role"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Your role (optional)
            </label>
            <input
              id="lead-role"
              type="text"
              maxLength={80}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="CTO, Staff Engineer, Founder..."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="lead-spend"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Monthly LLM spend band (optional)
            </label>
            <select
              id="lead-spend"
              value={spendBand}
              onChange={(e) => setSpendBand(e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">Prefer not to say</option>
              {(Object.keys(SPEND_BAND_LABELS) as Array<(typeof SPEND_BANDS)[number]>).map(
                (band) => (
                  <option key={band} value={band}>
                    {SPEND_BAND_LABELS[band]}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-emerald-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          {submitting ? "Saving report..." : buttonLabel}
        </button>
      </form>
    </section>
  );
}
