import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hitRateLimitDb } from "@/lib/db/limits";
import { getSql, hasDatabase } from "@/lib/db/neon";
import { sendReportEmail } from "@/lib/email/resend";
import { calculateOptimizationReport } from "@/lib/engine";
import { SaveReportRequestSchema } from "@/lib/leads/schema";

const LEAD_LIMIT_PER_HOUR = 5;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

function getBaseUrl(request: Request): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export async function POST(request: Request) {
  if (!hasDatabase()) {
    return NextResponse.json(
      { ok: false, message: "Database is not configured." },
      { status: 503 },
    );
  }

  const ip = getClientIp(request);
  const allowed = await hitRateLimitDb(`lead:${ip}`, 3600, LEAD_LIMIT_PER_HOUR);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many submissions. Please try again later." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = SaveReportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid form input.",
      },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Honeypot triggered by a bot: return 200 silently without saving or emailing.
  if (data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, emailSent: false });
  }

  // Always recompute on the server so public shareable reports cannot be forged.
  let report;
  try {
    report = calculateOptimizationReport(data.lines);
  } catch {
    return NextResponse.json(
      { ok: false, message: "One or more selected models are invalid." },
      { status: 400 },
    );
  }

  const reportId = crypto.randomBytes(6).toString("base64url");
  const shareUrl = `${getBaseUrl(request)}/r/${reportId}`;

  try {
    const sql = getSql();
    await sql`
      INSERT INTO reports (id, workload_lines, report_data)
      VALUES (${reportId}, ${JSON.stringify(data.lines)}::jsonb, ${JSON.stringify(report)}::jsonb)
    `;

    await sql`
      INSERT INTO leads (
        report_id, email, company_name, role, spend_band,
        wants_price_alerts, wants_meterline_call
      )
      VALUES (
        ${reportId},
        ${data.email},
        ${data.companyName || null},
        ${data.role || null},
        ${data.spendBand ?? null},
        ${data.wantsPriceAlerts},
        ${data.wantsMeterlineCall}
      )
    `;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: "Could not save your report right now. Please try again.",
      },
      { status: 500 },
    );
  }

  const { sent } = await sendReportEmail({
    to: data.email,
    shareUrl,
    annualSavingsUsd: report.totalAnnualSavingsUsd,
    currentMonthlyUsd: report.currentMonthlyUsd,
    optimizedMonthlyUsd: report.optimizedListMonthlyUsd,
    isAlreadyEfficient: report.isAlreadyEfficient,
  });

  return NextResponse.json({
    ok: true,
    reportId,
    shareUrl,
    emailSent: sent,
  });
}
