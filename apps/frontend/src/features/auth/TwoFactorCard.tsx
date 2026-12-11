import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ShieldCheck, ShieldOff, Smartphone } from "lucide-react";
import { api } from "@/lib/axios";
import { useAuthStore } from "@/stores/auth.store";
import { notify } from "@/components/ToastNotification";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function TwoFactorCard() {
  const { user, setUser } = useAuthStore();
  const [setupData, setSetupData] = useState<{
    secret: string;
    qrCodeDataUrl: string;
  } | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");

  const isEnabled = Boolean(user?.twoFactorEnabled);

  const setupMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<{
        data: { secret: string; qrCodeDataUrl: string };
      }>("/auth/2fa/setup");
      return res.data.data;
    },
    onSuccess: (data) => {
      setSetupData(data);
      notify.info("امسح الرمز في تطبيق Google Authenticator ثم أدخل الكود");
    },
    onError: () => notify.error("تعذر بدء إعداد المصادقة الثنائية"),
  });

  const verifyMutation = useMutation({
    mutationFn: async () => {
      await api.post("/auth/2fa/verify-setup", { code: otpCode.trim() });
    },
    onSuccess: () => {
      if (user) {
        setUser({ ...user, twoFactorEnabled: true });
      }
      setSetupData(null);
      setOtpCode("");
      notify.success("تم تفعيل المصادقة الثنائية (2FA) لحسابك بنجاح");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "رمز التحقق غير صحيح";
      notify.error(msg);
    },
  });

  const disableMutation = useMutation({
    mutationFn: async () => {
      await api.post("/auth/2fa/disable", { password: disablePassword });
    },
    onSuccess: () => {
      if (user) {
        setUser({ ...user, twoFactorEnabled: false });
      }
      setDisablePassword("");
      notify.success("تم تعطيل المصادقة الثنائية");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "كلمة المرور غير صحيحة";
      notify.error(msg);
    },
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-primary" />
          <CardTitle>المصادقة الثنائية (2FA / TOTP)</CardTitle>
        </div>
        <Badge variant={isEnabled ? "success" : "secondary"}>
          {isEnabled ? "مفعّلة" : "غير مفعّلة"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          أضف طبقة حماية إضافية لحسابك باستخدام تطبيق Google Authenticator أو Authy
          عبر رمز تحقق متغير من 6 أرقام.
        </p>

        {isEnabled ? (
          <div className="max-w-md space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
              حسابك محمي حالياً بالمصادقة الثنائية
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="disable-2fa-pwd">كلمة المرور للتعطيل (اختياري)</Label>
              <div className="flex gap-2">
                <Input
                  id="disable-2fa-pwd"
                  type="password"
                  placeholder="أدخل كلمة المرور"
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                />
                <Button
                  type="button"
                  variant="destructive"
                  disabled={disablePassword.length < 6 || disableMutation.isPending}
                  onClick={() => disableMutation.mutate()}
                >
                  <ShieldOff className="h-4 w-4" />
                  تعطيل
                </Button>
              </div>
            </div>
          </div>
        ) : setupData ? (
          <div className="max-w-lg space-y-4 rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <img
                src={setupData.qrCodeDataUrl}
                alt="QR Code للمصادقة الثنائية"
                className="h-36 w-36 rounded-xl border border-border bg-white p-2"
              />
              <div className="space-y-2 text-xs">
                <p className="font-bold text-foreground">
                  1. امسح رمز الـ QR من تطبيق المصادقة على هاتفك
                </p>
                <p className="text-muted-foreground">
                  أو أدخل المفتاح السري يدوياً:
                </p>
                <code className="block rounded-lg bg-card px-3 py-1.5 font-mono text-xs font-bold text-primary select-all">
                  {setupData.secret}
                </code>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="otp-verify-setup">
                2. أدخل الرمز المكون من 6 أرقام لتفعيل الحماية
              </Label>
              <div className="flex gap-2">
                <Input
                  id="otp-verify-setup"
                  maxLength={6}
                  placeholder="123456"
                  dir="ltr"
                  className="max-w-44 font-mono text-center tracking-widest"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                />
                <Button
                  type="button"
                  disabled={otpCode.length !== 6 || verifyMutation.isPending}
                  onClick={() => verifyMutation.mutate()}
                >
                  تفعيل الآن
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setSetupData(null)}
                >
                  إلغاء
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={setupMutation.isPending}
            onClick={() => setupMutation.mutate()}
          >
            <Smartphone className="h-4 w-4 text-primary" />
            بدء إعداد المصادقة الثنائية (2FA)
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
