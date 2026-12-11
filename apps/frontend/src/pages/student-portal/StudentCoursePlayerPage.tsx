import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  PlayCircle,
} from "lucide-react";
import type { EnrollmentDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { notify } from "@/components/ToastNotification";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/textarea";

export default function StudentCoursePlayerPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const queryClient = useQueryClient();
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");

  const { data: enrollments, isLoading } = useQuery({
    queryKey: ["student-portal", "enrollments"],
    queryFn: async () => {
      const res = await api.get<{ data: EnrollmentDTO[] }>(
        "/student-portal/enrollments"
      );
      return res.data.data;
    },
  });

  const enrollment = (enrollments ?? []).find((e) => e.courseId === courseId);
  const course = enrollment?.course;
  const lessons = course?.lessons ?? [];
  const activeLesson =
    lessons.find((l) => l.id === selectedLessonId) ?? lessons[0] ?? null;

  const toggleMutation = useMutation({
    mutationFn: async ({
      lessonId,
      completed,
    }: {
      lessonId: string;
      completed: boolean;
    }) => {
      const res = await api.post(`/student-portal/enrollments/${courseId}/lessons`, {
        lessonId,
        completed,
      });
      return res.data?.data as {
        enrollment: EnrollmentDTO;
        certificate: { certificateCode: string } | null;
      };
    },
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ["student-portal"] });
      if (res?.certificate) {
        notify.success(
          `تهانينا! أتممت الدورة 100% وصدرت شهادتك (${res.certificate.certificateCode})`
        );
      } else {
        notify.success("تم تحديث تقدم الدرس");
      }
    },
    onError: () => notify.error("تعذر تحديث حالة الدرس"),
  });

  if (isLoading) {
    return <Skeleton className="h-96 w-full rounded-2xl" />;
  }

  if (!enrollment || !course) {
    return (
      <EmptyState
        title="لم يتم العثور على الاشتراك"
        description="يجب التسجيل في الدورة أولاً لتتمكن من مشاهدة الدروس."
        action={
          <Button asChild>
            <Link to="/student/courses">العودة إلى الدورات</Link>
          </Button>
        }
      />
    );
  }

  const completedSet = new Set(enrollment.completedLessonIds ?? []);
  const isLessonDone = activeLesson ? completedSet.has(activeLesson.id) : false;

  return (
    <div className="space-y-6">
      <PageHeader
        title={course.title}
        description={`المدرب: ${course.teacherName || "—"} • نسبة الإنجاز: ${enrollment.progressPercent}%`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/student/courses">
                <ArrowRight className="h-4 w-4" />
                العودة للدورات
              </Link>
            </Button>
            {enrollment.progressPercent === 100 ? (
              <Button asChild>
                <Link to="/student/certificates">
                  <Award className="h-4 w-4" />
                  عرض الشهادة
                </Link>
              </Button>
            ) : null}
          </div>
        }
      />

      {/* Progress Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-bold">
            <span>التقدم العام في الدورة</span>
            <span>
              {completedSet.size} / {lessons.length} دروس ({enrollment.progressPercent}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${enrollment.progressPercent}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Lesson Viewer */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
            <div>
              <CardTitle>{activeLesson?.title || "لا توجد دروس بعد"}</CardTitle>
              {activeLesson ? (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  مدة الدرس: {activeLesson.durationMinutes} دقيقة
                </p>
              ) : null}
            </div>
            {activeLesson ? (
              <Button
                type="button"
                variant={isLessonDone ? "secondary" : "default"}
                disabled={toggleMutation.isPending}
                onClick={() =>
                  toggleMutation.mutate({
                    lessonId: activeLesson.id,
                    completed: !isLessonDone,
                  })
                }
              >
                {isLessonDone ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    مكتمل
                  </>
                ) : (
                  <>
                    <Circle className="h-4 w-4" />
                    تحديد كمكتمل
                  </>
                )}
              </Button>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            {activeLesson?.videoUrl ? (
              <div className="aspect-video overflow-hidden rounded-xl border border-border bg-black">
                <iframe
                  src={activeLesson.videoUrl}
                  title={activeLesson.title}
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 text-center">
                <PlayCircle className="mb-2 h-10 w-10 text-primary" />
                <p className="text-sm font-bold">محتوى الدرس النصي والعملي</p>
              </div>
            )}

            <div className="rounded-xl bg-muted/30 p-4 text-sm leading-7 text-foreground">
              {activeLesson?.content ||
                "راجع أهداف الدرس وطبق التمارين العملية المرفقة مع المدرب."}
            </div>
          </CardContent>
        </Card>

        {/* Lessons Curriculum Sidebar */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>محتوى الدورة ({lessons.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {lessons.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                لم يضف المدرس دروساً بعد.
              </p>
            ) : (
              lessons.map((lesson, idx) => {
                const done = completedSet.has(lesson.id);
                const isSelected = activeLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 text-start text-sm transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="truncate font-semibold">
                        {idx + 1}. {lesson.title}
                      </span>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {lesson.durationMinutes} د
                    </Badge>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
