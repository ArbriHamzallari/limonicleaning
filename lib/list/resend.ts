// The Resend client of the email list and how its errors are read.
import { Resend } from "resend";

export function resendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

type ResendError = { name: string; statusCode?: number | null };

/** Errors that hold for every address (quota, key, sender, a lasting rate limit): the run stops, nothing was sent. */
export function stopsRun(e: ResendError): boolean {
  return (
    ["missing_api_key", "restricted_api_key", "invalid_api_key", "invalid_from_address", "monthly_quota_exceeded", "daily_quota_exceeded", "rate_limit_exceeded"].includes(e.name) ||
    e.statusCode === 401 ||
    e.statusCode === 403
  );
}

/** No answer, a server error, or an earlier attempt still in progress: the email may have been sent. */
export function outcomeUnknown(e: ResendError): boolean {
  return ["application_error", "internal_server_error", "concurrent_idempotent_requests"].includes(e.name) || (e.statusCode ?? 0) >= 500;
}

export const errorName = (e: unknown) => (e instanceof Error ? e.name : "unknown");
export const pause = (ms: number) => (ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve());

/** Resend allows a number of requests per second. A refused one did nothing, so wait and ask again. */
export async function withinRateLimit<T extends { error: ResendError | null }>(call: () => Promise<T>, waitMs = 1000): Promise<T> {
  let result = await call();
  for (let tries = 1; tries < 3 && result.error?.name === "rate_limit_exceeded"; tries++) {
    await pause(waitMs);
    result = await call();
  }
  return result;
}
