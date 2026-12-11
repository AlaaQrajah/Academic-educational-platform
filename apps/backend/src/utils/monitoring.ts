import { env } from "@/config/env";
import { logger } from "./logger";

/**
 * Reports unhandled server exceptions to Pino logger and optionally
 * forwards them to Sentry's lightweight envelope API when SENTRY_DSN is set.
 */
export async function captureServerException(
  error: unknown,
  context?: Record<string, unknown>
): Promise<void> {
  logger.error({ err: error, ...context }, "Unhandled server exception");

  if (!env.SENTRY_DSN) return;

  try {
    const parsed = new URL(env.SENTRY_DSN);
    const publicKey = parsed.username;
    const projectId = parsed.pathname.replace(/\//g, "");
    if (!publicKey || !projectId) return;

    const endpoint = `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/`;
    const errObj = error instanceof Error ? error : new Error(String(error));

    const header = JSON.stringify({
      sent_at: new Date().toISOString(),
      dsn: env.SENTRY_DSN,
    });
    const itemHeader = JSON.stringify({ type: "event" });
    const eventPayload = JSON.stringify({
      platform: "node",
      environment: env.NODE_ENV,
      level: "error",
      message: errObj.message,
      exception: {
        values: [
          {
            type: errObj.name,
            value: errObj.message,
          },
        ],
      },
      extra: context ?? {},
    });

    await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-sentry-envelope",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${publicKey}`,
      },
      body: `${header}\n${itemHeader}\n${eventPayload}\n`,
    });
  } catch {
    // Never throw from error reporter
  }
}
