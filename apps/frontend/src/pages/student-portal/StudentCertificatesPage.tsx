import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Award, ExternalLink, Printer, ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { CertificateDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function StudentCertificatesPage() {
  const [activeCert, setActiveCert] = useState<CertificateDTO | null>(null);

  const { data: certs, isLoading } = useQuery({
    queryKey: ["student-portal", "certificates"],
    queryFn: async () => {
      const res = await api.get<{ data: CertificateDTO[] }>(
        "/student-portal/certificates"
      );
      return res.data.data;
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="شهاداتي المعتمدة"
        description="الشهادات التي حصلت عليها عند إتمام الدورات التدريبية بنسبة 100%"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : (certs ?? []).length === 0 ? (
        <EmptyState
          title="لا توجد شهادات صادرة بعد"
          description="أكمل دروس أي دورة مسجل بها بنسبة 100% لتصدر شهادتك تلقائياً."
          action={
            <Button asChild>
              <Link to="/student/courses">استعراض الدورات</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {(certs ?? []).map((cert) => (
            <Card
              key={cert.id}
              className="border-amber-500/30 bg-gradient-to-br from-amber-500/[0.06] to-transparent"
            >
              <CardContent className="space-y-4 p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600">
                    <Award className="h-6 w-6" />
                  </div>
                  <Badge variant="success" className="font-mono">
                    {cert.certificateCode}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-foreground">
                    {cert.courseTitle}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    المدرب: {cert.instructorName} • صدرت في{" "}
                    {new Date(cert.issuedAt).toLocaleDateString("ar-EG")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" onClick={() => setActiveCert(cert)}>
                    <Printer className="h-4 w-4" />
                    معاينة وطباعة الشهادة
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/verify/${cert.certificateCode}`} target="_blank">
                      <ExternalLink className="h-4 w-4" />
                      صفحة التحقق العامة
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Printable Certificate Dialog */}
      <Dialog
        open={Boolean(activeCert)}
        onOpenChange={(o) => !o && setActiveCert(null)}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader className="no-print">
            <DialogTitle>شهادة إتمام دورة تدريبية</DialogTitle>
          </DialogHeader>
          {activeCert ? (
            <div className="rounded-2xl border-4 border-double border-amber-500 bg-card p-8 text-center shadow-inner">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <p className="text-xs font-bold tracking-widest text-amber-600 uppercase">
                منصة CloudSoft Pro الأكاديمية
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-foreground">
                شهادة إتمام وتقدير
              </h2>
              <p className="mt-4 text-sm text-muted-foreground">
                تشهد إدارة المنصة بأن الطالب / الطالبة
              </p>
              <h3 className="mt-2 text-2xl font-extrabold text-primary">
                {activeCert.studentName}
              </h3>
              <p className="mt-4 text-sm text-muted-foreground">
                قد أتم بنجاح متطلبات الدورة التدريبية
              </p>
              <h4 className="mt-2 text-xl font-bold text-foreground">
                {activeCert.courseTitle}
              </h4>

              <div className="mt-8 grid grid-cols-1 items-center gap-4 border-t border-border pt-6 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-muted-foreground">المدرب المعتمد</p>
                  <p className="mt-1 font-bold">{activeCert.instructorName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">تاريخ الإصدار</p>
                  <p className="mt-1 font-bold">
                    {new Date(activeCert.issuedAt).toLocaleDateString("ar-EG")}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">رمز التحقق</p>
                  <p className="mt-1 font-mono font-bold text-primary">
                    {activeCert.certificateCode}
                  </p>
                </div>
                <div className="flex flex-col items-center justify-center gap-1">
                  <div className="rounded-xl border border-border bg-white p-1.5">
                    <QRCodeSVG
                      value={`${typeof window !== "undefined" ? window.location.origin : ""}/verify/${activeCert.certificateCode}`}
                      size={74}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">امسح للتحقق</span>
                </div>
              </div>
            </div>
          ) : null}
          <DialogFooter className="no-print">
            <Button type="button" variant="outline" onClick={() => setActiveCert(null)}>
              إغلاق
            </Button>
            <Button type="button" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              طباعة / حفظ كـ PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
