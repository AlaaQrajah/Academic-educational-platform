import { Resend } from "resend";
import { env } from "@/config/env";
import { logger } from "@/utils/logger";

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!env.RESEND_API_KEY) {
    logger.warn({ to: params.to }, "RESEND_API_KEY not configured, email skipped");
    return { sent: false };
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to: params.to,
    subject: params.subject,
    html: params.html,
  });

  if (error) {
    logger.error({ err: error }, "Failed to send email via Resend");
    return { sent: false, error };
  }

  return { sent: true, id: data?.id };
}
