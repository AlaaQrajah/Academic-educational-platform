import { render } from "@react-email/components";
import { Resend } from "resend";
import { env } from "@/config/env";
import {
  CertificateIssuedEmail,
  EnrollmentWelcomeEmail,
  OrderConfirmationEmail,
  ResetPasswordEmail,
} from "@/emails/templates";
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

export async function sendResetPasswordEmail(params: {
  to: string;
  userName: string;
  resetLink: string;
}) {
  const html = await render(
    ResetPasswordEmail({ userName: params.userName, resetLink: params.resetLink })
  );
  return sendEmail({
    to: params.to,
    subject: "إعادة تعيين كلمة المرور — منصة CloudSoft Pro",
    html,
  });
}

export async function sendEnrollmentEmail(params: {
  to: string;
  studentName: string;
  courseTitle: string;
  courseId: string;
}) {
  const courseLink = `${env.FRONTEND_URL.replace(/\/$/, "")}/student/courses/${params.courseId}/learn`;
  const html = await render(
    EnrollmentWelcomeEmail({
      studentName: params.studentName,
      courseTitle: params.courseTitle,
      courseLink,
    })
  );
  return sendEmail({
    to: params.to,
    subject: `تأكيد التسجيل في دورة ${params.courseTitle}`,
    html,
  });
}

export async function sendCertificateEmail(params: {
  to: string;
  studentName: string;
  courseTitle: string;
  certificateCode: string;
}) {
  const verifyLink = `${env.FRONTEND_URL.replace(/\/$/, "")}/verify/${params.certificateCode}`;
  const html = await render(
    CertificateIssuedEmail({
      studentName: params.studentName,
      courseTitle: params.courseTitle,
      certificateCode: params.certificateCode,
      verifyLink,
    })
  );
  return sendEmail({
    to: params.to,
    subject: `تهانينا! صدرت شهادتك (${params.certificateCode})`,
    html,
  });
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalAmount: number;
}) {
  const ordersLink = `${env.FRONTEND_URL.replace(/\/$/, "")}/student/orders`;
  const html = await render(
    OrderConfirmationEmail({
      customerName: params.customerName,
      orderNumber: params.orderNumber,
      totalAmount: params.totalAmount,
      ordersLink,
    })
  );
  return sendEmail({
    to: params.to,
    subject: `تأكيد طلبك ${params.orderNumber} — CloudSoft Pro`,
    html,
  });
}
