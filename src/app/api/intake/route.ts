import { NextResponse } from "next/server";
import { checkIntakeGuard, recordIntakeSpend } from "@/lib/intake/guard";
import { buildIntakeSystemPrompt } from "@/lib/intake/prompt";
import { IntakeRequestSchema, parseIntakePayload } from "@/lib/intake/schema";

const DEFAULT_API_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";
const REQUEST_TIMEOUT_MS = 12_000;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request body." }, { status: 400 });
  }

  const input = IntakeRequestSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json(
      {
        ok: false,
        message: input.error.issues[0]?.message ?? "Invalid description.",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        fallback: true,
        message: "AI intake is currently offline. Please fill in your workload manually below.",
      },
      { status: 503 },
    );
  }

  const decision = checkIntakeGuard(getClientIp(request));
  if (!decision.allowed) {
    return NextResponse.json(
      { ok: false, fallback: true, message: decision.message },
      { status: decision.status },
    );
  }

  const apiUrl = process.env.LLM_API_URL || DEFAULT_API_URL;
  const model = process.env.LLM_MODEL || DEFAULT_MODEL;

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 900,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildIntakeSystemPrompt() },
          { role: "user", content: input.data.description },
        ],
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    recordIntakeSpend();

    if (!response.ok) {
      return NextResponse.json(
        {
          ok: false,
          fallback: true,
          message: "AI intake service returned an error. Please use the manual form below.",
        },
        { status: 502 },
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json(
        {
          ok: false,
          fallback: true,
          message: "AI intake returned an empty response. Please use the manual form below.",
        },
        { status: 502 },
      );
    }

    const parsed = parseIntakePayload(rawContent);
    if (!parsed.ok) {
      return NextResponse.json(
        {
          ok: false,
          fallback: true,
          message:
            "We couldn't safely parse that description into workload fields. Please enter them manually below.",
        },
        { status: 422 },
      );
    }

    return NextResponse.json({ ok: true, lines: parsed.lines });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        fallback: true,
        message: "AI intake timed out. Your calculator still works—fill in the manual form below.",
      },
      { status: 504 },
    );
  }
}
