import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { notify } from "@/components/ToastNotification";
import { KeyRound, ShieldCheck, Sliders, User } from "lucide-react";
import {
  CURRENCIES,
  ROLE_PERMISSIONS,
  ROLES,
  changePasswordSchema,
  platformSettingsSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type PlatformSettingsDTO,
  type UpdatePlatformSettingsInput,
  type UpdateProfileInput,
} from "@repo/shared";
import { api } from "@/lib/axios";
import { useAuthStore } from "@/stores/auth.store";
import { TwoFactorCard } from "@/features/auth/TwoFactorCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/controls";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
    },
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const settingsForm = useForm<UpdatePlatformSettingsInput>({
    resolver: zodResolver(platformSettingsSchema),
    defaultValues: {
      platformName: "منصة CloudSoft",
      platformTagline: "",
      currency: "USD",
      defaultLanguage: "ar",
      defaultTheme: "light",
      supportEmail: "support@cloudsoft.dev",
      supportPhone: "",
      maintenanceMode: false,
    },
  });

  const { data: settingsData } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await api.get<{ data: PlatformSettingsDTO }>("/settings");
      return res.data.data;
    },
  });

  useEffect(() => {
    if (settingsData) {
      settingsForm.reset({
        platformName: settingsData.platformName,
        platformTagline: settingsData.platformTagline,
        currency: settingsData.currency,
        defaultLanguage: settingsData.defaultLanguage,
        defaultTheme: settingsData.defaultTheme,
        supportEmail: settingsData.supportEmail,
        supportPhone: settingsData.supportPhone,
        maintenanceMode: settingsData.maintenanceMode,
      });
    }
  }, [settingsData, settingsForm]);

  const profileMutation = useMutation({
    mutationFn: async (values: UpdateProfileInput) => {
      const res = await api.patch("/auth/me", values);
      return res.data.data;
    },
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      notify.success("تم تحديث الملف الشخصي");
    },
    onError: () => notify.error("تعذر تحديث الملف الشخصي"),
  });

  const passwordMutation = useMutation({
    mutationFn: async (values: ChangePasswordInput) => {
      await api.patch("/auth/password", values);
    },
    onSuccess: () => {
      passwordForm.reset();
      notify.success("تم تغيير كلمة المرور بنجاح");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "فشل تغيير كلمة المرور";
      notify.error(msg);
    },
  });

  const settingsMutation = useMutation({
    mutationFn: async (values: UpdatePlatformSettingsInput) => {
      const res = await api.patch("/settings", values);
      return res.data.data;
    },
    onSuccess: () => notify.success("تم حفظ إعدادات المنصة"),
    onError: () => notify.error("ليس لديك صلاحية لتعديل إعدادات المنصة"),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="الإعدادات والصلاحيات"
        description="إدارة الحساب الشخصي، إعدادات المنصة، ومصفوفة الصلاحيات (RBAC)"
      />

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">
            <User className="me-1.5 h-4 w-4" />
            الملف الشخصي
          </TabsTrigger>
          <TabsTrigger value="security">
            <KeyRound className="me-1.5 h-4 w-4" />
            الأمان وكلمة المرور
          </TabsTrigger>
          <TabsTrigger value="platform">
            <Sliders className="me-1.5 h-4 w-4" />
            إعدادات المنصة
          </TabsTrigger>
          <TabsTrigger value="permissions">
            <ShieldCheck className="me-1.5 h-4 w-4" />
            الصلاحيات والأدوار
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>بيانات الحساب</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={profileForm.handleSubmit((v) => profileMutation.mutate(v))}
                className="max-w-xl space-y-4"
              >
                <div className="space-y-1.5">
                  <Label>الاسم الكامل</Label>
                  <Input {...profileForm.register("name")} />
                </div>
                <div className="space-y-1.5">
                  <Label>البريد الإلكتروني</Label>
                  <Input type="email" {...profileForm.register("email")} />
                </div>
                <div className="space-y-1.5">
                  <Label>رقم الهاتف</Label>
                  <Input type="tel" {...profileForm.register("phone")} />
                </div>
                <Button type="submit" disabled={profileMutation.isPending}>
                  حفظ التغييرات
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تغيير كلمة المرور</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit((v) => passwordMutation.mutate(v))}
                className="max-w-xl space-y-4"
              >
                <div className="space-y-1.5">
                  <Label>كلمة المرور الحالية</Label>
                  <Input type="password" {...passwordForm.register("currentPassword")} />
                </div>
                <div className="space-y-1.5">
                  <Label>كلمة المرور الجديدة</Label>
                  <Input type="password" {...passwordForm.register("newPassword")} />
                </div>
                <div className="space-y-1.5">
                  <Label>تأكيد كلمة المرور الجديدة</Label>
                  <Input type="password" {...passwordForm.register("confirmPassword")} />
                </div>
                <Button type="submit" disabled={passwordMutation.isPending}>
                  تحديث كلمة المرور
                </Button>
              </form>
            </CardContent>
          </Card>

          <TwoFactorCard />
        </TabsContent>

        <TabsContent value="platform">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات النظام العامة</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={settingsForm.handleSubmit((v) => settingsMutation.mutate(v))}
                className="max-w-2xl space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>اسم المنصة</Label>
                    <Input {...settingsForm.register("platformName")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>العملة الافتراضية</Label>
                    <Select
                      value={settingsForm.watch("currency")}
                      onValueChange={(v) =>
                        settingsForm.setValue(
                          "currency",
                          v as UpdatePlatformSettingsInput["currency"]
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>بريد الدعم الفني</Label>
                    <Input type="email" {...settingsForm.register("supportEmail")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>هاتف الدعم الفني</Label>
                    <Input {...settingsForm.register("supportPhone")} />
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <Switch
                    checked={settingsForm.watch("maintenanceMode")}
                    onCheckedChange={(v) => settingsForm.setValue("maintenanceMode", v)}
                  />
                  <Label>تفعيل وضع الصيانة</Label>
                </div>
                <Button type="submit" disabled={settingsMutation.isPending}>
                  حفظ الإعدادات
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions">
          <Card>
            <CardHeader>
              <CardTitle>مصفوفة الأدوار والصلاحيات (RBAC)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ROLES.map((role) => (
                  <div
                    key={role}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h4 className="font-bold uppercase">{role}</h4>
                      <p className="text-xs text-muted-foreground">
                        {role === user?.role ? "دورك الحالي" : "دور نظام قياسي"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(ROLE_PERMISSIONS[role] ?? []).map((perm) => (
                        <Badge key={perm} variant="secondary">
                          {perm}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
