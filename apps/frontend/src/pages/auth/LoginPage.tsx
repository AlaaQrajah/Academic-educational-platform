import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { notify } from "@/components/ToastNotification";
import {
  BookOpenCheck,
  GraduationCap,
  Lock,
  Mail,
  Shield,
  User,
  UserPlus,
} from "lucide-react";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@repo/shared";
import { api } from "@/lib/axios";
import { getHomePathForRole } from "@/features/auth/ProtectedRoute";
import { useAuthStore } from "@/stores/auth.store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/controls";

export default function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [submitting, setSubmitting] = useState(false);
  const [twoFactorTempToken, setTwoFactorTempToken] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "student",
    },
  });

  const fillDemo = (type: "admin" | "instructor" | "student") => {
    if (type === "admin") {
      loginForm.setValue("email", "admin@cloudsoft.dev");
      loginForm.setValue("password", "Admin@123456");
    } else if (type === "instructor") {
      loginForm.setValue("email", "instructor@cloudsoft.dev");
      loginForm.setValue("password", "Instructor@123456");
    } else {
      loginForm.setValue("email", "student@cloudsoft.dev");
      loginForm.setValue("password", "Student@123456");
    }
  };

  const onLogin = async (values: LoginInput) => {
    setSubmitting(true);
    try {
      const res = await api.post("/auth/login", values);
      const data = res.data?.data;
      if (data?.requiresTwoFactor && data?.tempToken) {
        setTwoFactorTempToken(data.tempToken);
        notify.info("أدخل رمز التحقق الثنائي (6 أرقام) من تطبيق المصادقة");
        return;
      }
      if (data?.user && data?.accessToken) {
        setSession({
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        notify.success(`مرحباً بك ${data.user.name}`);
        navigate(getHomePathForRole(data.user.role));
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "فشل تسجيل الدخول، تأكد من البيانات";
      notify.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const onVerifyTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactorTempToken) return;
    setSubmitting(true);
    try {
      const res = await api.post("/auth/2fa/login", {
        tempToken: twoFactorTempToken,
        code: twoFactorCode.trim(),
      });
      const data = res.data?.data;
      if (data?.user && data?.accessToken) {
        setSession({
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        notify.success(`مرحباً بك ${data.user.name}`);
        navigate(getHomePathForRole(data.user.role));
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "رمز التحقق الثنائي غير صحيح";
      notify.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const onRegister = async (values: RegisterInput) => {
    setSubmitting(true);
    try {
      const res = await api.post("/auth/register", {
        ...values,
        role: "student",
      });
      const data = res.data?.data;
      if (data?.user && data?.accessToken) {
        setSession({
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        notify.success("تم إنشاء حساب الطالب بنجاح! مرحباً بك في البوابة");
        navigate("/student/overview");
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "تعذر إنشاء الحساب";
      notify.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="border-white/10 bg-card/95 shadow-2xl backdrop-blur-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-white shadow-md">
          CS
        </div>
        <CardTitle className="text-2xl font-extrabold">منصة CloudSoft Pro</CardTitle>
        <p className="text-sm text-muted-foreground">
          النظام المتكامل للإدارة التعليمية والتجارية
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="login" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">تسجيل الدخول</TabsTrigger>
            <TabsTrigger value="register">حساب طالب جديد</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            {twoFactorTempToken ? (
              <form onSubmit={onVerifyTwoFactor} className="space-y-4">
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-center text-xs">
                  حسابك محمي بالمصادقة الثنائية. أدخل رمز التحقق من تطبيق المصادقة:
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="login-2fa-code">رمز التحقق (6 أرقام)</Label>
                  <Input
                    id="login-2fa-code"
                    maxLength={6}
                    dir="ltr"
                    placeholder="123456"
                    className="text-center font-mono text-lg tracking-widest"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={twoFactorCode.length !== 6 || submitting}
                >
                  {submitting ? "جاري التحقق..." : "تأكيد الدخول"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setTwoFactorTempToken(null);
                    setTwoFactorCode("");
                  }}
                >
                  العودة لتسجيل الدخول
                </Button>
              </form>
            ) : (
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="student@cloudsoft.dev"
                    className="ps-9"
                    {...loginForm.register("email")}
                  />
                </div>
                {loginForm.formState.errors.email ? (
                  <p className="text-xs text-destructive">
                    {loginForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="ps-9"
                    {...loginForm.register("password")}
                  />
                </div>
                {loginForm.formState.errors.password ? (
                  <p className="text-xs text-destructive">
                    {loginForm.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  نسيت كلمة المرور؟
                </Link>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "جاري التحقق..." : "تسجيل الدخول"}
              </Button>

              <div className="space-y-2 rounded-xl border border-border bg-muted/50 p-3 text-xs">
                <p className="font-bold text-foreground">تعبئة سريعة للحسابات التجريبية:</p>
                <div className="grid grid-cols-3 gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemo("admin")}
                  >
                    <Shield className="h-3.5 w-3.5 text-primary" />
                    مدير
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemo("instructor")}
                  >
                    <BookOpenCheck className="h-3.5 w-3.5 text-amber-600" />
                    مدرس
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemo("student")}
                  >
                    <GraduationCap className="h-3.5 w-3.5 text-emerald-600" />
                    طالب
                  </Button>
                </div>
              </div>
            </form>
            )}
          </TabsContent>

          <TabsContent value="register">
            <form
              onSubmit={registerForm.handleSubmit(onRegister)}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">الاسم الكامل</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="reg-name"
                    placeholder="مثال: سارة خالد العتيبي"
                    className="ps-9"
                    {...registerForm.register("name")}
                  />
                </div>
                {registerForm.formState.errors.name ? (
                  <p className="text-xs text-destructive">
                    {registerForm.formState.errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="reg-email"
                    type="email"
                    placeholder="student@example.com"
                    className="ps-9"
                    {...registerForm.register("email")}
                  />
                </div>
                {registerForm.formState.errors.email ? (
                  <p className="text-xs text-destructive">
                    {registerForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-password">كلمة المرور (8 أحرف فأكثر)</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="reg-password"
                    type="password"
                    placeholder="••••••••"
                    className="ps-9"
                    {...registerForm.register("password")}
                  />
                </div>
                {registerForm.formState.errors.password ? (
                  <p className="text-xs text-destructive">
                    {registerForm.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <UserPlus className="h-4 w-4" />
                {submitting ? "جاري إنشاء الحساب..." : "إنشاء حساب طالب والبدء"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
