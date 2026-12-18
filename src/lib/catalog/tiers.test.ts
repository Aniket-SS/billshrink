import { describe, expect, it } from "vitest";
import { MODELS } from "@/data/models";
import { getEligibleModels, MODEL_TIERS } from "@/lib/catalog/tiers";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "@/lib/engine/types";

describe("model quality tiers", () => {
  it("maps every model in MODELS for every task type with no orphan IDs", () => {
    const validIds = new Set(MODELS.map((m) => m.id));

    for (const taskType of TASK_TYPES) {
      const taskMap = MODEL_TIERS[taskType];
      expect(Object.keys(taskMap).sort()).toEqual([...validIds].sort());
    }
  });

  it("provides at least 3 eligible models for every task and quality requirement", () => {
    for (const taskType of TASK_TYPES) {
      for (const req of QUALITY_REQUIREMENTS) {
        const eligible = getEligibleModels(taskType, req);
        expect(
          eligible.length,
          `${taskType} / ${req} should have >= 3 candidates`,
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
