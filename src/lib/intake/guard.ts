export const MAX_REQUESTS_PER_IP_PER_HOUR = 10;
export const WINDOW_MS = 60 * 60 * 1000;
export const DAILY_SPEND_CAP_USD = 2.0;
export const ESTIMATED_MAX_COST_PER_CALL_USD = 0.005;

interface DailyBudget {
  dateKey: string;
  spentUsd: number;
}

const ipHits = new Map<string, number[]>();
let dailyBudget: DailyBudget = {
  dateKey: utcDateKey(),
  spentUsd: 0,
};

function utcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function syncDailyBudget(): void {
  const today = utcDateKey();
  if (dailyBudget.dateKey !== today) {
    dailyBudget = { dateKey: today, spentUsd: 0 };
  }
}

export type GuardDecision =
  | { allowed: true }
  | { allowed: false; status: 429; reason: "rate_limit" | "daily_cap"; message: string };

export function checkIntakeGuard(ip: string, now = Date.now()): GuardDecision {
  syncDailyBudget();

  if (dailyBudget.spentUsd + ESTIMATED_MAX_COST_PER_CALL_USD > DAILY_SPEND_CAP_USD) {
    return {
      allowed: false,
      status: 429,
      reason: "daily_cap",
      message:
        "Daily AI intake limit reached to keep the tool free. Please enter your workload manually below.",
    };
  }

  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_IP_PER_HOUR) {
    ipHits.set(ip, recent);
    return {
      allowed: false,
      status: 429,
      reason: "rate_limit",
      message:
        "Too many AI intake requests from your network. Please wait a bit or use the manual form below.",
    };
  }

  recent.push(now);
  ipHits.set(ip, recent);
  return { allowed: true };
}

export function recordIntakeSpend(costUsd = ESTIMATED_MAX_COST_PER_CALL_USD): void {
  syncDailyBudget();
  dailyBudget.spentUsd += Math.max(costUsd, ESTIMATED_MAX_COST_PER_CALL_USD);
}

export function resetGuardForTests(): void {
  ipHits.clear();
  dailyBudget = { dateKey: utcDateKey(), spentUsd: 0 };
}
