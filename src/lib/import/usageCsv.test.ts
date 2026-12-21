import { describe, expect, it } from "vitest";
import { parseUsageCsv, SAMPLE_ANTHROPIC_CSV, SAMPLE_OPENAI_CSV } from "@/lib/import/usageCsv";

describe("parseUsageCsv", () => {
  it("parses and extrapolates OpenAI console usage CSV rows", () => {
    const result = parseUsageCsv(SAMPLE_OPENAI_CSV);

    expect(result.source).toBe("openai");
    expect(result.rowsParsed).toBe(4);
    expect(result.daysDetected).toBe(2);
    expect(result.scaledToMonthly).toBe(true);
    expect(result.lines).toHaveLength(2);

    const astra = result.lines.find((l) => l.modelId === "openai/gpt-6-3-astra");
    expect(astra).toBeDefined();
    expect(astra?.requestsPerMonth).toBe(Math.round((1400 + 1350) * (30 / 2)));
    expect(astra?.avgInputTokens).toBe(1500);
    expect(astra?.avgOutputTokens).toBe(300);
    expect(astra?.repeatedPrefixShare).toBeGreaterThan(0);
  });

  it("parses Anthropic console usage CSV with cache read share", () => {
    const result = parseUsageCsv(SAMPLE_ANTHROPIC_CSV);

    expect(result.source).toBe("anthropic");
    expect(result.lines).toHaveLength(2);

    const opus = result.lines.find((l) => l.modelId === "anthropic/claude-opus-5-5");
    expect(opus).toBeDefined();
    expect(opus?.provider).toBe("anthropic");
    expect(opus?.avgInputTokens).toBe(2000);
    expect(opus?.avgOutputTokens).toBe(400);
    expect(opus?.repeatedPrefixShare).toBeGreaterThan(0.3);
  });

  it("maps legacy OpenAI and Anthropic model names with a warning", () => {
    const csv = `model,requests,input_tokens,output_tokens
gpt-4o,1000,1000000,200000
claude-3-5-sonnet-20241022,500,500000,100000`;

    const result = parseUsageCsv(csv);
    expect(result.lines[0]?.modelId).toBe("openai/gpt-6-2-sol");
    expect(result.lines[1]?.modelId).toBe("anthropic/claude-sonnet-5-5");
    expect(result.warnings.length).toBeGreaterThanOrEqual(2);
  });

  it("rejects CSVs missing required token columns", () => {
    expect(() => parseUsageCsv("foo,bar\n1,2")).toThrow(
      /Could not detect OpenAI or Anthropic usage columns/i,
    );
  });
});
