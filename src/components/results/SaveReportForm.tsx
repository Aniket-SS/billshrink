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
      <section id="save-report" className="rounded-xl border border-emerald-300 bg-emerald-50 p-6">
        <h3 className="text-base font-semibold text-emerald-950">Report saved!</h3>
        <p className="mt-1 text-sm text-emerald-900">
          {emailSent
            ? "We emailed your link—and stripped your email and company name from the public page so you can share it safely."
            : "Your public report link is ready (email and company name are stripped from the public page)."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            type="text"
            readOnly
            value={savedUrl}
            aria-label="Shareable report URL"
            className="min-w-[240px] flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-2 font-mono text-xs text-slate-900"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
          <a
            href={savedUrl}
            className="rounded-lg border border-emerald-700 px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
          >
            Open report
          </a>
        </div>
      </section>
    );
  }

  return (
    <section id="save-report" className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <h3 className="text-base font-semibold text-slate-950">{heading}</h3>
      <p className="mt-1 text-xs text-slate-600">
        Your email and company name are never shown on the public shareable URL.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {/* Hidden honeypot for spam bots */}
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
            <label htmlFor="lead-email" className="mb-1 block text-xs font-medium text-slate-700">
              Email address *
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lead-company" className="mb-1 block text-xs font-medium text-slate-700">
              Company name (optional)
            </label>
            <input
              id="lead-company"
              type="text"
              maxLength={120}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Inc."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lead-role" className="mb-1 block text-xs font-medium text-slate-700">
              Your role (optional)
            </label>
            <input
              id="lead-role"
              type="text"
              maxLength={80}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="CTO, Staff Engineer, Founder..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lead-spend" className="mb-1 block text-xs font-medium text-slate-700">
              Monthly LLM spend band (optional)
            </label>
            <select
              id="lead-spend"
              value={spendBand}
              onChange={(e) => setSpendBand(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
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
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {submitting ? "Saving report..." : buttonLabel}
        </button>
      </form>
    </section>
  );
}
