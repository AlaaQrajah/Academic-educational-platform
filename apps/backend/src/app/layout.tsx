import type { ReactNode } from "react";

export const metadata = {
  title: "CloudSoft Pro API",
  description: "Backend API Server for DashboardInClodeSoft Pro",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
