interface SendReportEmailArgs {
  to: string;
  shareUrl: string;
  annualSavingsUsd: number;
  currentMonthlyUsd: number;
  optimizedMonthlyUsd: number;
  isAlreadyEfficient: boolean;
}

function fmtUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export async function sendReportEmail(args: SendReportEmailArgs): Promise<{ sent: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false };
  }

  const from = process.env.RESEND_FROM_EMAIL || "BillShrink <onboarding@resend.dev>";

  const subject = args.isAlreadyEfficient
    ? "Your BillShrink LLM Cost Report (Your stack is already lean)"
    : `Your BillShrink Report: Save ${fmtUsd(args.annualSavingsUsd)}/yr on LLM APIs`;

  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 560px; line-height: 1.5;">
      <h2 style="margin-bottom: 8px;">Your BillShrink Cost Report is ready</h2>
      <p>Current spend: <strong>${fmtUsd(args.currentMonthlyUsd)}/mo</strong> → Optimized list spend: <strong>${fmtUsd(args.optimizedMonthlyUsd)}/mo</strong>.</p>
      <p>Estimated annual savings: <strong style="color: #047857;">${fmtUsd(args.annualSavingsUsd)}/yr</strong></p>
      <p style="margin: 20px 0;">
        <a href="${args.shareUrl}" style="background: #047857; color: #ffffff; padding: 10px 16px; border-radius: 8px; text-decoration: none; font-weight: 600;">
          View &amp; Share Your Report
        </a>
      </p>
      <p style="font-size: 12px; color: #64748b;">
        Your email and company name are stripped from the public report URL so you can share it safely with your team.
      </p>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: [args.to],
        subject,
        html,
      }),
      signal: AbortSignal.timeout(8_000),
    });

    return { sent: res.ok };
  } catch {
    return { sent: false };
  }
}
