import { describe, expect, it } from "vitest";
import { MODELS } from "@/data/models";
import {
  ModelSchema,
  PROVIDERS,
  SIZE_CLASSES,
  type Provider,
  type SizeClass,
} from "@/lib/catalog/schema";

// Gaps below are deliberate: the provider does not list a model for that tier.
// Explain each one in PRICING_SOURCES.md.
const DOCUMENTED_GAPS: Partial<Record<Provider, SizeClass[]>> = {
  deepseek: ["mid"], // DeepSeek lists only two models
  groq: ["mid"], // only two priced open-weight models on Groq
};

describe("model catalogue", () => {
  it("every entry matches the schema (so no placeholder prices remain)", () => {
    for (const model of MODELS) {
      const result = ModelSchema.safeParse(model);
      expect(result.success, `${model.id} failed schema validation`).toBe(true);
    }
  });

  it("has unique ids", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has a flagship, mid and small model for every provider (documented gaps aside)", () => {
    for (const provider of PROVIDERS) {
      for (const sizeClass of SIZE_CLASSES) {
        if (DOCUMENTED_GAPS[provider]?.includes(sizeClass)) continue;
        const found = MODELS.some((m) => m.provider === provider && m.sizeClass === sizeClass);
        expect(found, `${provider} is missing a ${sizeClass} model`).toBe(true);
      }
    }
  });

  it("has cache reads and batch prices cheaper than standard prices", () => {
    for (const m of MODELS) {
      if (m.cache) {
        expect(m.cache.readPerM, `${m.id} cache read`).toBeLessThan(m.inputPerM);
      }
      if (m.batch) {
        expect(m.batch.inputPerM, `${m.id} batch input`).toBeLessThanOrEqual(m.inputPerM);
        expect(m.batch.outputPerM, `${m.id} batch output`).toBeLessThanOrEqual(m.outputPerM);
        if (m.batch.cacheReadPerM !== undefined) {
          expect(m.batch.cacheReadPerM, `${m.id} batch cache read`).toBeLessThan(m.batch.inputPerM);
        }
      }
    }
  });
});
