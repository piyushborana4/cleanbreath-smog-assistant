import { LIMITS } from '../../shared/constants';
import { logInfo } from './logger';

let dailyCount = 0;
let lastResetDate = new Date().toDateString();

/**
 * Checks and increments the per-instance daily AI-call budget.
 * Routes excessive traffic to deterministic fallback before hitting upstream quotas.
 */
export function checkAndIncrementAiBudget(): boolean {
  const maxBudget = Number(process.env.AI_DAILY_BUDGET ?? LIMITS.DEFAULT_AI_DAILY_BUDGET);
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

/**
 * Resets the daily AI budget counter (intended for isolated unit testing).
 */
export function resetAiBudgetForTest(): void {
  dailyCount = 0;
  lastResetDate = new Date().toDateString();
}
