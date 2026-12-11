import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Clock,
  GraduationCap,
  PlayCircle,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import type { CourseDTO, EnrollmentDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { notify } from "@/components/ToastNotification";
import { useResourceList } from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function StudentCoursesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [selectedCourse, setSelectedCourse] = useState<CourseDTO | null>(null);

  const { data: enrollmentsData } = useQuery({
    queryKey: ["student-portal", "enrollments"],
    queryFn: async () => {
      const res = await api.get<{ data: EnrollmentDTO[] }>(
        "/student-portal/enrollments"
      );
      return res.data.data;
    },
  });

  const { data, isLoading } = useResourceList<CourseDTO>("courses", "/courses", {
    page: 1,
    limit: 50,
    search: debouncedSearch,
    status: "published",
  });

  const enrollMutation = useMutation({
    mutationFn: async (courseId: string) => {
      await api.post("/student-portal/enroll", { courseId });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["student-portal"] }),
        queryClient.invalidateQueries({ queryKey: ["courses"] }),
      ]);
      notify.success("تم تسجيلك في الدورة بنجاح! يمكنك بدء الدروس الآن");
      setSelectedCourse(null);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "تعذر التسجيل في الدورة";
      notify.error(msg);
    },
  });

  const enrollmentMap = new Map(
    (enrollmentsData ?? []).map((e) => [e.courseId, e])
  );
  const courses = data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="الدورات التدريبية والدروس"
        description="يمكنك التسجيل في عدة دورات ومتابعة الدروس وإصدار شهادات الإتمام"
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن دورة تدريبية..."
          className="ps-9"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <EmptyState title="لا توجد دورات مطابقة" />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const enrollment = enrollmentMap.get(course.id);
            return (
              <Card
                key={course.id}
                className="flex flex-col justify-between overflow-hidden transition-shadow hover:shadow-md"
              >
                <CardContent className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <Badge variant="default">
                        {course.categoryName || "تدريب"}
                      </Badge>
                      <span className="text-lg font-extrabold text-primary">
                        {formatCurrency(course.price)}
                      </span>
                    </div>

                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <GraduationCap className="h-6 w-6" />
                    </div>

                    <h3 className="text-base font-extrabold text-foreground">
                      {course.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                      {course.description || "دورة عملية شاملة مع مشاريع تطبيقية."}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-primary" />
                        المدرس: {course.teacherName || "غير محدد"}
                      </p>
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {course.durationHours} ساعة ({course.lessons?.length ?? 0} دروس)
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {course.enrolledCount} طالب
                        </span>
                      </div>
                    </div>

                    {enrollment ? (
                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span>نسبة الإنجاز</span>
                          <span>{enrollment.progressPercent}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${enrollment.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCourse(course)}
                    >
                      التفاصيل
                    </Button>
                    {enrollment ? (
                      <Button asChild size="sm" className="flex-1">
                        <Link to={`/student/courses/${course.id}/learn`}>
                          <PlayCircle className="h-4 w-4" />
                          دخول للدروس
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        className="flex-1"
                        disabled={enrollMutation.isPending}
                        onClick={() => enrollMutation.mutate(course.id)}
                      >
                        التسجيل الآن
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(selectedCourse)}
        onOpenChange={(o) => !o && setSelectedCourse(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedCourse?.title}</DialogTitle>
          </DialogHeader>
          {selectedCourse ? (
            <div className="space-y-4 text-sm">
              <p className="text-muted-foreground">{selectedCourse.description}</p>
              <div className="divide-y divide-border rounded-xl border border-border bg-muted/30">
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-muted-foreground">المدرس</span>
                  <span className="font-semibold">{selectedCourse.teacherName}</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-muted-foreground">عدد الدروس</span>
                  <span>{selectedCourse.lessons?.length ?? 0} دروس</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-muted-foreground">المدة</span>
                  <span>{selectedCourse.durationHours} ساعة تدريبية</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-muted-foreground">الرسوم</span>
                  <span className="font-extrabold text-primary">
                    {formatCurrency(selectedCourse.price)}
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedCourse(null)}
                >
                  إغلاق
                </Button>
                {enrollmentMap.has(selectedCourse.id) ? (
                  <Button asChild>
                    <Link to={`/student/courses/${selectedCourse.id}/learn`}>
                      فتح مشغل الدروس
                    </Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    disabled={enrollMutation.isPending}
                    onClick={() => enrollMutation.mutate(selectedCourse.id)}
                  >
                    تأكيد التسجيل في الدورة
                  </Button>
                )}
              </DialogFooter>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
