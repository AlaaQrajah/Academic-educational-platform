import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { resetPasswordSchema, type ResetPasswordInput } from "@repo/shared";
import { api } from "@/lib/axios";
import { notify } from "@/components/ToastNotification";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: searchParams.get("token") ?? "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ResetPasswordInput) => {
    setSubmitting(true);
    try {
      await api.post("/auth/reset-password", values);
      notify.success("تم تعيين كلمة المرور الجديدة بنجاح");
      navigate("/login");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "الرمز غير صالح أو منتهي الصلاحية";
      notify.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="border-white/10 bg-card/95 shadow-2xl">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Lock className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl font-extrabold">تعيين كلمة مرور جديدة</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>رمز الاستعادة</Label>
            <Input {...form.register("token")} dir="ltr" />
          </div>
          <div className="space-y-1.5">
            <Label>كلمة المرور الجديدة</Label>
            <Input type="password" {...form.register("newPassword")} />
          </div>
          <div className="space-y-1.5">
            <Label>تأكيد كلمة المرور</Label>
            <Input type="password" {...form.register("confirmPassword")} />
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "جاري التحديث..." : "حفظ كلمة المرور"}
          </Button>
        </form>
        <div className="text-center">
          <Button asChild variant="link" size="sm">
            <Link to="/login">العودة لتسجيل الدخول</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
