import { getSql } from "@/lib/db/neon";

/**
 * 400 calls/day × conservative $0.005 worst-case cost = $2.00/day ceiling
 * (well under the brief's $5/day limit).
 */
export const DAILY_LLM_CALL_CAP = 400;

export async function hitRateLimitDb(
  key: string,
  windowSeconds: number,
  limit: number,
): Promise<boolean> {
  try {
    const sql = getSql();
    const rows = await sql`
      INSERT INTO rate_limits (key, window_start, count)
      VALUES (
        ${key},
        to_timestamp(floor(extract(epoch FROM NOW()) / ${windowSeconds}) * ${windowSeconds}),
        1
      )
      ON CONFLICT (key, window_start)
      DO UPDATE SET count = rate_limits.count + 1
      RETURNING count
    `;
    const count = Number((rows[0] as { count?: number | string } | undefined)?.count ?? Infinity);
    return count <= limit;
  } catch {
    // Fail closed so a DB outage never bypasses abuse protection.
    return false;
  }
}

export async function consumeDailyLlmQuotaDb(dailyCap = DAILY_LLM_CALL_CAP): Promise<boolean> {
  try {
    const sql = getSql();
    const rows = await sql`
      INSERT INTO llm_daily_usage (day, calls)
      VALUES (CURRENT_DATE, 1)
      ON CONFLICT (day)
      DO UPDATE SET calls = llm_daily_usage.calls + 1
      RETURNING calls
    `;
    const calls = Number((rows[0] as { calls?: number | string } | undefined)?.calls ?? Infinity);
    return calls <= dailyCap;
  } catch {
    // Fail closed so a DB outage never bypasses the < $5/day spend cap.
    return false;
  }
}
