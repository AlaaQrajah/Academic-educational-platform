import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Award, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import type { CertificateDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function VerifyCertificatePage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [inputCode, setInputCode] = useState(code ?? "");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["verify-certificate", code],
    enabled: Boolean(code),
    retry: false,
    queryFn: async () => {
      const res = await api.get<{ data: CertificateDTO }>(
        `/certificates/verify/${encodeURIComponent(code ?? "")}`
      );
      return res.data.data;
    },
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-4">
      <Card className="w-full max-w-xl bg-card/95 shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Award className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-extrabold">
            التحقق من صحة الشهادات
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            أدخل رمز الشهادة للتأكد من موثوقيتها من سجلات منصة CloudSoft Pro
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (inputCode.trim()) {
                navigate(`/verify/${encodeURIComponent(inputCode.trim())}`);
              }
            }}
            className="flex gap-2"
          >
            <Input
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="مثال: CERT-2026-CS1001"
              dir="ltr"
            />
            <Button type="submit">
              <Search className="h-4 w-4" />
              تحقق
            </Button>
          </form>

          {isLoading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              جاري التحقق من السجلات...
            </p>
          ) : isError && code ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-center text-rose-600">
              <ShieldAlert className="h-8 w-8" />
              <p className="font-bold">لم يتم العثور على شهادة بهذا الرمز</p>
              <p className="text-xs">تأكد من كتابة رمز الشهادة بشكل صحيح.</p>
            </div>
          ) : data ? (
            <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="h-5 w-5" />
                  شهادة معتمدة وصحيحة
                </div>
                <Badge variant="success" className="font-mono">
                  {data.certificateCode}
                </Badge>
              </div>
              <div className="divide-y divide-border/60 rounded-lg bg-card p-3 text-sm">
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">اسم الطالب</span>
                  <span className="font-bold">{data.studentName}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">الدورة التدريبية</span>
                  <span className="font-bold">{data.courseTitle}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">المدرب</span>
                  <span>{data.instructorName}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">تاريخ الإصدار</span>
                  <span>
                    {new Date(data.issuedAt).toLocaleDateString("ar-EG")}
                  </span>
                </div>
              </div>
            </div>
          ) : null}

          <div className="text-center">
            <Button asChild variant="link" size="sm">
              <Link to="/login">العودة إلى بوابة الدخول</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
