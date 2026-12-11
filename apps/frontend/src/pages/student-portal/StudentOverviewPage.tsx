import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  DollarSign,
  GraduationCap,
  PlayCircle,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import type { StudentPortalOverviewDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { formatCurrency } from "@/lib/utils";
import { notify } from "@/components/ToastNotification";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/textarea";

export default function StudentOverviewPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["student-portal", "overview"],
    queryFn: async () => {
      const res = await api.get<{ data: StudentPortalOverviewDTO }>(
        "/student-portal/overview"
      );
      return res.data.data;
    },
  });

  const enrollMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const res = await api.post("/student-portal/enroll", { courseId });
      return res.data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["student-portal"] }),
        queryClient.invalidateQueries({ queryKey: ["courses"] }),
      ]);
      notify.success("تم تسجيلك في الدورة بنجاح!");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "تعذر التسجيل في الدورة";
      notify.error(msg);
    },
  });

  const student = data?.student;
  const enrollments = data?.enrollments ?? [];
  const enrolledCourseIds = new Set(enrollments.map((e) => e.courseId));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`أهلاً بك، ${student?.name || "طالبنا العزيز"}`}
        description="بوابة الطالب التعليمية لمتابعة دوراتك المسجلة، دروسك، شهاداتك، وطلباتك"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/student/certificates">
                <Award className="h-4 w-4 text-amber-500" />
                شهاداتي ({data?.certificatesCount ?? 0})
              </Link>
            </Button>
            <Button asChild>
              <Link to="/student/courses">
                <GraduationCap className="h-4 w-4" />
                استكشاف الدورات
              </Link>
            </Button>
          </div>
        }
      />

      {/* Welcome Academic Banner */}
      {isLoading ? (
        <Skeleton className="h-36 w-full rounded-2xl" />
      ) : (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-blue-700 via-indigo-700 to-slate-900 p-6 text-white shadow-lg">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/20 px-3 py-0.5 font-mono text-xs font-bold">
                  {student?.studentCode || "STD"}
                </span>
                {student?.status ? <StatusBadge status={student.status} /> : null}
              </div>
              <h2 className="text-xl font-extrabold">
                {enrollments.length > 0
                  ? `أنت مسجل في ${enrollments.length} دورة تدريبية`
                  : "لم تسجل في أي دورة تدريبية بعد"}
              </h2>
              <p className="text-sm text-white/80">
                أكمل الدروس داخل كل دورة بنسبة 100% ليصدر لك النظام شهادة إتمام معتمدة تلقائياً.
              </p>
            </div>
            <Button asChild variant="secondary" className="shrink-0">
              <Link to="/student/courses">
                متابعة التعلم
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      )}

      {/* 4 Student KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "دوراتي المسجلة",
            value: data?.stats.enrolledCoursesCount ?? 0,
            icon: GraduationCap,
            color: "from-blue-600 to-indigo-600",
          },
          {
            label: "الشهادات المكتسبة",
            value: data?.certificatesCount ?? 0,
            icon: Award,
            color: "from-emerald-600 to-teal-600",
          },
          {
            label: "الكتب والمراجع",
            value: data?.stats.booksAvailable ?? 0,
            icon: BookOpen,
            color: "from-amber-600 to-orange-600",
          },
          {
            label: "إجمالي المدفوعات",
            value: formatCurrency(data?.stats.totalSpent ?? 0),
            icon: DollarSign,
            color: "from-rose-600 to-pink-600",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`rounded-2xl bg-gradient-to-br ${item.color} p-5 text-white shadow-md`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white/85">{item.label}</p>
                  <p className="mt-2 text-2xl font-extrabold">{item.value}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Enrollments Progress */}
      {enrollments.length > 0 ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <PlayCircle className="h-5 w-5 text-primary" />
              دوراتي الحالية ونسبة الإنجاز
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {enrollments.map((enr) => (
              <div
                key={enr.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-muted/20 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-foreground">
                      {enr.course?.title || "دورة تدريبية"}
                    </h4>
                    <Badge
                      variant={enr.status === "completed" ? "success" : "default"}
                    >
                      {enr.progressPercent}%
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    المدرب: {enr.course?.teacherName || "—"} •{" "}
                    {enr.course?.lessons?.length ?? 0} دروس
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${enr.progressPercent}%` }}
                    />
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button asChild size="sm" className="flex-1">
                    <Link to={`/student/courses/${enr.courseId}/learn`}>
                      <PlayCircle className="h-4 w-4" />
                      {enr.status === "completed" ? "مراجعة الدروس" : "متابعة الدروس"}
                    </Link>
                  </Button>
                  {enr.status === "completed" ? (
                    <Button asChild size="sm" variant="outline">
                      <Link to="/student/certificates">
                        <Award className="h-4 w-4 text-amber-500" />
                        الشهادة
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {/* Recommended Courses + Recent Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              أبرز الدورات المقترحة لك
            </CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/student/courses">عرض الكل</Link>
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-36 w-full" />
                ))
              : (data?.recommendedCourses ?? []).map((course) => {
                  const isEnrolled = enrolledCourseIds.has(course.id);
                  return (
                    <div
                      key={course.id}
                      className="flex flex-col justify-between rounded-xl border border-border bg-muted/30 p-4"
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <Badge variant="default">
                            {course.categoryName || "دورة"}
                          </Badge>
                          <span className="font-bold text-primary">
                            {formatCurrency(course.price)}
                          </span>
                        </div>
                        <h4 className="font-bold text-foreground">{course.title}</h4>
                        <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {course.durationHours} ساعة • {course.teacherName}
                        </p>
                      </div>
                      <div className="mt-4">
                        {isEnrolled ? (
                          <Button asChild size="sm" variant="outline" className="w-full">
                            <Link to={`/student/courses/${course.id}/learn`}>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              دخول للدروس
                            </Link>
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            className="w-full"
                            disabled={enrollMutation.isPending}
                            onClick={() => enrollMutation.mutate(course.id)}
                          >
                            التسجيل في الدورة
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              آخر طلباتي
            </CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/student/orders">كل الطلبات</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (data?.recentOrders ?? []).length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                لا توجد طلبات مسجلة بعد.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {(data?.recentOrders ?? []).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-primary">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.items[0]?.title || "طلب من المنصة"}
                      </p>
                    </div>
                    <div className="text-end">
                      <p className="font-bold">{formatCurrency(order.totalAmount)}</p>
                      <StatusBadge status={order.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
