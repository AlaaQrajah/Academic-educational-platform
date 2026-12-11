import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

const mainStyle: React.CSSProperties = {
  backgroundColor: "#f1f5f9",
  fontFamily: "Tahoma, Arial, sans-serif",
  padding: "24px 0",
};

const cardStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  padding: "32px",
  maxWidth: "560px",
  margin: "0 auto",
  border: "1px solid #e2e8f0",
};

const headingStyle: React.CSSProperties = {
  fontSize: "22px",
  fontWeight: "bold",
  color: "#0f172a",
  margin: "0 0 12px",
};

const textStyle: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "24px",
  color: "#334155",
  margin: "0 0 14px",
};

const buttonStyle: React.CSSProperties = {
  backgroundColor: "#2563eb",
  borderRadius: "10px",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center",
  display: "inline-block",
  padding: "12px 24px",
};

export function ResetPasswordEmail({
  userName,
  resetLink,
}: {
  userName: string;
  resetLink: string;
}) {
  return (
    <Html lang="ar" dir="rtl">
      <Head />
      <Preview>إعادة تعيين كلمة المرور — منصة CloudSoft Pro</Preview>
      <Body style={mainStyle}>
        <Container style={cardStyle}>
          <Heading style={headingStyle}>مرحباً {userName}</Heading>
          <Text style={textStyle}>
            تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك في منصة CloudSoft Pro.
            الرابط التالي صالح لمدة 30 دقيقة فقط:
          </Text>
          <Section style={{ textAlign: "center", margin: "24px 0" }}>
            <Button href={resetLink} style={buttonStyle}>
              إعادة تعيين كلمة المرور
            </Button>
          </Section>
          <Hr />
          <Text style={{ fontSize: "12px", color: "#64748b" }}>
            إذا لم تطلب هذا التغيير، يمكنك تجاهل هذه الرسالة بأمان.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export function EnrollmentWelcomeEmail({
  studentName,
  courseTitle,
  courseLink,
}: {
  studentName: string;
  courseTitle: string;
  courseLink: string;
}) {
  return (
    <Html lang="ar" dir="rtl">
      <Head />
      <Preview>تأكيد التسجيل في دورة {courseTitle}</Preview>
      <Body style={mainStyle}>
        <Container style={cardStyle}>
          <Heading style={headingStyle}>أهلاً بك {studentName}!</Heading>
          <Text style={textStyle}>
            تم تأكيد تسجيلك بنجاح في الدورة التدريبية: <strong>{courseTitle}</strong>.
            يمكنك الآن بدء متابعة الدروس والاختبارات التفاعلية مباشرة من بوابتك.
          </Text>
          <Section style={{ textAlign: "center", margin: "24px 0" }}>
            <Button href={courseLink} style={buttonStyle}>
              ابدأ التعلم الآن
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function CertificateIssuedEmail({
  studentName,
  courseTitle,
  certificateCode,
  verifyLink,
}: {
  studentName: string;
  courseTitle: string;
  certificateCode: string;
  verifyLink: string;
}) {
  return (
    <Html lang="ar" dir="rtl">
      <Head />
      <Preview>تهانينا! صدرت شهادتك في {courseTitle}</Preview>
      <Body style={mainStyle}>
        <Container style={cardStyle}>
          <Heading style={headingStyle}>تهانينا {studentName}!</Heading>
          <Text style={textStyle}>
            لقد أتممت متطلبات دورة <strong>{courseTitle}</strong> بنجاح، وتم إصدار
            شهادتك المعتمدة برمز التحقق: <strong>{certificateCode}</strong>.
          </Text>
          <Section style={{ textAlign: "center", margin: "24px 0" }}>
            <Button href={verifyLink} style={buttonStyle}>
              التحقق من الشهادة وعرضها
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function OrderConfirmationEmail({
  customerName,
  orderNumber,
  totalAmount,
  ordersLink,
}: {
  customerName: string;
  orderNumber: string;
  totalAmount: number;
  ordersLink: string;
}) {
  return (
    <Html lang="ar" dir="rtl">
      <Head />
      <Preview>تأكيد الطلب رقم {orderNumber}</Preview>
      <Body style={mainStyle}>
        <Container style={cardStyle}>
          <Heading style={headingStyle}>شكراً لطلبك {customerName}</Heading>
          <Text style={textStyle}>
            تم تسجيل طلبك رقم <strong>{orderNumber}</strong> بمبلغ إجمالي{" "}
            <strong>${totalAmount}</strong> وهو قيد المتابعة الآن.
          </Text>
          <Section style={{ textAlign: "center", margin: "24px 0" }}>
            <Button href={ordersLink} style={buttonStyle}>
              متابعة حالة الطلب
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
