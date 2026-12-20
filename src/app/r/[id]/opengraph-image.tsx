import { ImageResponse } from "next/og";
import { getPublicReportById } from "@/lib/db/reports";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function fmtUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const record = await getPublicReportById(id);

  if (!record) {
    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "64px",
            backgroundColor: "#0f172a",
            color: "#ffffff",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 32,
              fontWeight: 700,
              color: "#34d399",
            }}
          >
            BillShrink
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 54,
              fontWeight: 800,
              marginTop: 16,
            }}
          >
            Cut your LLM API bill without losing quality.
          </div>
        </div>
      ),
      size,
    );
  }

  const { report, lines } = record;
  const pctSaved =
    report.currentMonthlyUsd > 0
      ? Math.round(
          (report.totalMonthlySavingsUsd / report.currentMonthlyUsd) * 100,
        )
      : 0;

  const badgeText = `${lines.length} workload${lines.length === 1 ? "" : "s"} analyzed · 16 models`;
  const eyebrowText = report.isAlreadyEfficient
    ? "LLM Cost Audit Result"
    : "Estimated Annual LLM Savings";
  const headlineText = report.isAlreadyEfficient
    ? "Already Lean"
    : `${fmtUsd(report.totalAnnualSavingsUsd)}/yr`;
  const sublineText = `${fmtUsd(report.currentMonthlyUsd)}/mo → ${fmtUsd(report.optimizedListMonthlyUsd)}/mo (${pctSaved}% list reduction)`;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: "#0f172a",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", fontSize: 30, fontWeight: 800 }}>
            <span>Bill</span>
            <span style={{ color: "#34d399" }}>Shrink</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              color: "#94a3b8",
              border: "1px solid #334155",
              borderRadius: 999,
              padding: "8px 18px",
            }}
          >
            {badgeText}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              display: "flex",
              fontSize: 24,
              textTransform: "uppercase",
              letterSpacing: 2,
              color: "#34d399",
              fontWeight: 700,
            }}
          >
            {eyebrowText}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 88,
              fontWeight: 800,
              lineHeight: 1.05,
              color: "#ffffff",
            }}
          >
            {headlineText}
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#cbd5e1" }}>
            {sublineText}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #1e293b",
            paddingTop: 24,
            fontSize: 22,
            color: "#94a3b8",
          }}
        >
          <span>Model downgrade · Prompt caching · Batch · Routing</span>
          <span style={{ color: "#34d399", fontWeight: 700 }}>
            Try your stack free →
          </span>
        </div>
      </div>
    ),
    size,
  );
}