import { logInfo } from './logger';

let dailyCount = 0;
let lastResetDate = new Date().toDateString();

/**
 * Checks and increments the per-instance daily AI-call budget.
 * Returns true if allowed, false if budget exceeded.
 */
export function checkAndIncrementAiBudget(): boolean {
  const maxBudget = Number(process.env.AI_DAILY_BUDGET ?? 300);
  const today = new Date().toDateString();

  if (today !== lastResetDate) {
    dailyCount = 0;
    lastResetDate = today;
  }

  if (dailyCount >= maxBudget) {
    logInfo('ai_daily_budget_exceeded', { detail: `count=${dailyCount}, max=${maxBudget}` });
    return false;
  }

  dailyCount += 1;
  return true;
}
