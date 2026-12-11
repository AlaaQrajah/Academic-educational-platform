import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Award, GraduationCap, Star, TrendingUp, Users } from "lucide-react";
import type { InstructorOverviewDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/textarea";

export default function InstructorOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["instructor", "overview"],
    queryFn: async () => {
      const res = await api.get<{ data: InstructorOverviewDTO }>(
        "/instructor/overview"
      );
      return res.data.data;
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={`بوابة المدرس — ${data?.teacherName || ""}`}
        description={data?.specialization || "متابعة دوراتك التدريبية وطلابك ونسب إنجازهم"}
        actions={
          <Button asChild>
            <Link to="/instructor/courses">
              <GraduationCap className="h-4 w-4" />
              إدارة دوراتي والدروس
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "دوراتي التدريبية",
            value: data?.stats.myCoursesCount ?? 0,
            icon: GraduationCap,
            gradient: "from-blue-600 to-indigo-600",
          },
          {
            label: "إجمالي طلابي",
            value: data?.stats.totalStudentsCount ?? 0,
            icon: Users,
            gradient: "from-emerald-600 to-teal-600",
          },
          {
            label: "خريجو الدورات",
            value: data?.stats.completedEnrollmentsCount ?? 0,
            icon: Award,
            gradient: "from-amber-600 to-orange-600",
          },
          {
            label: "متوسط الإنجاز",
            value: `${data?.stats.avgProgressPercent ?? 0}%`,
            icon: TrendingUp,
            gradient: "from-rose-600 to-pink-600",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`rounded-2xl bg-gradient-to-br ${kpi.gradient} p-5 text-white shadow-md`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white/85">{kpi.label}</p>
                  <p className="mt-2 text-2xl font-extrabold">{kpi.value}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500" />
              دوراتي الحالية
            </CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/instructor/courses">إدارة الكل</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (data?.courses ?? []).length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                لم تقم بإضافة دورات بعد.
              </p>
            ) : (
              (data?.courses ?? []).map((course) => (
                <div
                  key={course.id}
                  className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm"
                >
                  <div>
                    <p className="font-bold">{course.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {course.lessons?.length ?? 0} دروس • {course.enrolledCount} طالب
                    </p>
                  </div>
                  <StatusBadge status={course.status} />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>أحدث تقدم الطلاب في دوراتك</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/instructor/students">كافة الطلاب</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (data?.recentEnrollments ?? []).length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                لا يوجد طلاب مسجلون في دوراتك حتى الآن.
              </p>
            ) : (
              (data?.recentEnrollments ?? []).map((enr) => (
                <div
                  key={enr.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm"
                >
                  <div>
                    <p className="font-bold">{enr.studentName}</p>
                    <p className="text-xs text-muted-foreground">{enr.courseTitle}</p>
                  </div>
                  <Badge variant={enr.status === "completed" ? "success" : "default"}>
                    {enr.progressPercent}%
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
