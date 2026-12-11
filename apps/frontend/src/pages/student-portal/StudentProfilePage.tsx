import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { notify } from "@/components/ToastNotification";
import { KeyRound, User } from "lucide-react";
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type StudentPortalOverviewDTO,
  type UpdateProfileInput,
} from "@repo/shared";
import { api } from "@/lib/axios";
import { formatCurrency, getInitials } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { TwoFactorCard } from "@/features/auth/TwoFactorCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/controls";

export default function StudentProfilePage() {
  const { user, setUser } = useAuthStore();

  const { data: overview } = useQuery({
    queryKey: ["student-portal", "overview"],
    queryFn: async () => {
      const res = await api.get<{ data: StudentPortalOverviewDTO }>(
        "/student-portal/overview"
      );
      return res.data.data;
    },
  });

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

  const profileMutation = useMutation({
    mutationFn: async (values: UpdateProfileInput) => {
      const res = await api.patch("/auth/me", values);
      return res.data.data;
    },
    onSuccess: (updated) => {
      setUser(updated);
      notify.success("تم تحديث بياناتك بنجاح");
    },
    onError: () => notify.error("تعذر تحديث البيانات"),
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
          ?.message || "تعذر تغيير كلمة المرور";
      notify.error(msg);
    },
  });

  const student = overview?.student;

  return (
    <div className="space-y-6">
      <PageHeader
        title="ملفي الشخصي والأكاديمي"
        description="إدارة بياناتك الشخصية وكلمة المرور ومعلوماتك الأكاديمية"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardContent className="flex flex-col items-center p-6 text-center">
            <UserAvatar
              src={user?.avatar || "/images/avatar.png"}
              alt={user?.name || "Student"}
              fallback={getInitials(user?.name || "ST")}
              className="h-24 w-24 border-4 border-primary/20"
            />
            <h3 className="mt-4 text-lg font-extrabold">{user?.name}</h3>
            <p className="text-xs text-muted-foreground" dir="ltr">
              {user?.email}
            </p>
            <div className="mt-3">
              <StatusBadge status={student?.status || "active"} />
            </div>

            <div className="mt-6 w-full divide-y divide-border rounded-xl border border-border text-sm">
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">الرقم الأكاديمي</span>
                <span className="font-mono font-bold">
                  {student?.studentCode || "—"}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">الدورة الحالية</span>
                <span className="font-semibold">
                  {student?.courseName || "غير مسجل"}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">إجمالي المدفوع</span>
                <span className="font-bold text-emerald-600">
                  {formatCurrency(overview?.stats.totalSpent ?? 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-8">
          <Tabs defaultValue="info" className="space-y-4">
            <TabsList>
              <TabsTrigger value="info">
                <User className="me-1.5 h-4 w-4" />
                البيانات الأساسية
              </TabsTrigger>
              <TabsTrigger value="security">
                <KeyRound className="me-1.5 h-4 w-4" />
                كلمة المرور
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info">
              <Card>
                <CardHeader>
                  <CardTitle>تحديث بيانات الطالب</CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={profileForm.handleSubmit((v) =>
                      profileMutation.mutate(v)
                    )}
                    className="space-y-4"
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
                      حفظ التعديلات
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
                    onSubmit={passwordForm.handleSubmit((v) =>
                      passwordMutation.mutate(v)
                    )}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5">
                      <Label>كلمة المرور الحالية</Label>
                      <Input
                        type="password"
                        {...passwordForm.register("currentPassword")}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>كلمة المرور الجديدة</Label>
                      <Input
                        type="password"
                        {...passwordForm.register("newPassword")}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>تأكيد كلمة المرور الجديدة</Label>
                      <Input
                        type="password"
                        {...passwordForm.register("confirmPassword")}
                      />
                    </div>
                    <Button type="submit" disabled={passwordMutation.isPending}>
                      تحديث كلمة المرور
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <TwoFactorCard />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
