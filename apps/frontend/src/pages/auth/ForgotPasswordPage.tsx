import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Mail } from "lucide-react";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@repo/shared";
import { api } from "@/lib/axios";
import { notify } from "@/components/ToastNotification";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false);
  const [demoToken, setDemoToken] = useState<string | null>(null);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setSubmitting(true);
    try {
      const res = await api.post("/auth/forgot-password", values);
      const token = res.data?.data?.demoResetToken as string | undefined;
      if (token) setDemoToken(token);
      notify.success("تم إرسال طلب استعادة كلمة المرور بنجاح");
    } catch {
      notify.error("تعذر معالجة الطلب، حاول مجدداً");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="border-white/10 bg-card/95 shadow-2xl">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <KeyRound className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl font-extrabold">استعادة كلمة المرور</CardTitle>
        <p className="text-xs text-muted-foreground">
          أدخل بريدك الإلكتروني لإرسال رابط إعادة التعيين
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="fp-email">البريد الإلكتروني</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="fp-email"
                type="email"
                placeholder="you@cloudsoft.dev"
                className="ps-9"
                {...form.register("email")}
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "جاري الإرسال..." : "إرسال رابط الاستعادة"}
          </Button>
        </form>

        {demoToken ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-2">
            <p className="font-bold">رابط الاستعادة التجريبي جاهز:</p>
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link to={`/reset-password?token=${demoToken}`}>
                الانتقال لإعادة تعيين كلمة المرور
              </Link>
            </Button>
          </div>
        ) : null}

        <div className="text-center">
          <Button asChild variant="link" size="sm">
            <Link to="/login">العودة لتسجيل الدخول</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
