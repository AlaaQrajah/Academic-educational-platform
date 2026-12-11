export function captureFrontendException(error: Error, info?: { componentStack?: string | null }) {
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
  if (!dsn) return;

  try {
    const parsed = new URL(dsn);
    const publicKey = parsed.username;
    const projectId = parsed.pathname.replace(/\//g, "");
    if (!publicKey || !projectId) return;

    const endpoint = `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/`;
    const header = JSON.stringify({ sent_at: new Date().toISOString(), dsn });
    const itemHeader = JSON.stringify({ type: "event" });
    const payload = JSON.stringify({
      platform: "javascript",
      level: "error",
      message: error.message,
      exception: { values: [{ type: error.name, value: error.message }] },
      extra: { componentStack: info?.componentStack ?? "" },
    });

    void fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-sentry-envelope",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${publicKey}`,
      },
      body: `${header}\n${itemHeader}\n${payload}\n`,
    });
  } catch {
    // Ignore reporting failures
  }
}
