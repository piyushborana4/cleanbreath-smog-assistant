import { LIMITS, TIMEOUTS_MS } from '../../shared/constants';

/**
 * Configuration options for bounded timeout and exponential backoff retries.
 */
export interface RetryOptions {
  timeoutMs?: number;
  retries?: number;
  baseDelayMs?: number;
}

async function runAttemptWithTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        const timeoutErr = new Error('Request timed out');
        controller.abort(timeoutErr);
        reject(timeoutErr);
      }, timeoutMs);
    });
    return await Promise.race([fn(controller.signal), timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Executes an async operation with a per-attempt AbortSignal timeout and exponential backoff.
 */
export async function withTimeoutAndRetry<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? TIMEOUTS_MS.HTTP_REQUEST;
  const retries = options.retries ?? LIMITS.RETRY_DEFAULT_ATTEMPTS;
  const baseDelayMs = options.baseDelayMs ?? TIMEOUTS_MS.RETRY_BASE_DELAY;

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await runAttemptWithTimeout(fn, timeoutMs);
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        const jitter = Math.floor(Math.random() * 80);
        const delay = baseDelayMs * 2 ** attempt + jitter;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}
