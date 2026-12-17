import { describe, expect, it } from "vitest";
import { z } from "zod";

describe("tooling smoke test", () => {
  it("runs vitest and resolves zod", () => {
    const schema = z.object({ name: z.string() });
    expect(schema.safeParse({ name: "BillShrink" }).success).toBe(true);
    expect(schema.safeParse({ name: 42 }).success).toBe(false);
  });
});
