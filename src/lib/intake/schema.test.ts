import { describe, expect, it } from "vitest";
import {
  checkIntakeGuard,
  DAILY_SPEND_CAP_USD,
  ESTIMATED_MAX_COST_PER_CALL_USD,
  MAX_REQUESTS_PER_IP_PER_HOUR,
  recordIntakeSpend,
  resetGuardForTests,
} from "@/lib/intake/guard";
import { parseIntakePayload } from "@/lib/intake/schema";

describe("LLM intake validation and abuse guards", () => {
  it("parses valid fenced JSON output into catalog-backed workload lines", () => {
    const raw = [
      "```json",
      JSON.stringify({
        lines: [
          {
            label: "Support bot",
            modelId: "openai/gpt-6-3-astra",
            requestsPerMonth: 40000,
            avgInputTokens: 2000,
            avgOutputTokens: 400,
            taskType: "chat",
            qualityRequirement: "good_enough",
            repeatedPrefixShare: 0.6,
            batchEligibleShare: 0,
            inferredFields: ["modelId", "avgInputTokens", "avgOutputTokens"],
          },
        ],
      }),
      "```",
    ].join("\n");

    const parsed = parseIntakePayload(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.lines).toHaveLength(1);
      expect(parsed.lines[0]?.line.provider).toBe("openai");
      expect(parsed.lines[0]?.inferredFields).toContain("modelId");
    }
  });

  it("rejects malformed JSON, unknown model IDs, and out-of-range shares cleanly", () => {
    expect(parseIntakePayload("not json at all").ok).toBe(false);

    const unknownModel = JSON.stringify({
      lines: [
        {
          label: "Bad model",
          modelId: "openai/gpt-4-turbo-nonexistent",
          requestsPerMonth: 10000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: "chat",
          qualityRequirement: "cheapest",
          repeatedPrefixShare: 0.2,
          batchEligibleShare: 0,
          inferredFields: [],
        },
      ],
    });
    expect(parseIntakePayload(unknownModel).ok).toBe(false);

    const outOfRange = JSON.stringify({
      lines: [
        {
          label: "Bad share",
          modelId: "openai/gpt-6-2-sol",
          requestsPerMonth: 10000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: "chat",
          qualityRequirement: "cheapest",
          repeatedPrefixShare: 1.5,
          batchEligibleShare: 0,
          inferredFields: [],
        },
      ],
    });
    expect(parseIntakePayload(outOfRange).ok).toBe(false);
  });

  it("enforces per-IP rate limiting and the hard daily spend cap", () => {
    resetGuardForTests();
    for (let i = 0; i < MAX_REQUESTS_PER_IP_PER_HOUR; i++) {
      expect(checkIntakeGuard("203.0.113.10").allowed).toBe(true);
    }
    const rateLimited = checkIntakeGuard("203.0.113.10");
    expect(rateLimited.allowed).toBe(false);

    resetGuardForTests();
    const callsToExhaust = Math.ceil(DAILY_SPEND_CAP_USD / ESTIMATED_MAX_COST_PER_CALL_USD);
    for (let i = 0; i < callsToExhaust; i++) {
      recordIntakeSpend();
    }
    const capped = checkIntakeGuard("203.0.113.99");
    expect(capped.allowed).toBe(false);
  });
});
