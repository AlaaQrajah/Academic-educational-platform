import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  MessageSquare,
  PlayCircle,
  Send,
} from "lucide-react";
import type {
  EnrollmentDTO,
  LessonQuestionDTO,
  QuizAttemptResultDTO,
} from "@repo/shared";
import { api } from "@/lib/axios";
import { notify } from "@/components/ToastNotification";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton, Textarea } from "@/components/ui/textarea";

export default function StudentCoursePlayerPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const queryClient = useQueryClient();
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [activeMode, setActiveMode] = useState<"lesson" | "quiz">("lesson");
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<QuizAttemptResultDTO | null>(null);
  const [questionText, setQuestionText] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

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

  const { data: discussions, refetch: refetchDiscussions } = useQuery({
    queryKey: ["course-discussions", courseId, activeLesson?.id],
    enabled: Boolean(courseId && activeLesson?.id),
    queryFn: async () => {
      const res = await api.get<{ data: LessonQuestionDTO[] }>(
        `/courses/${courseId}/discussions`,
        { params: { lessonId: activeLesson!.id } }
      );
      return res.data.data;
    },
  });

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
        quizRequiredToComplete?: boolean;
      };
    },
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ["student-portal"] });
      if (res?.certificate) {
        notify.success(
          `تهانينا! أتممت الدورة 100% وصدرت شهادتك (${res.certificate.certificateCode})`
        );
      } else if (res?.quizRequiredToComplete) {
        notify.info("أكملت جميع الدروس! اجتز الاختبار النهائي لإصدار شهادتك.");
      } else {
        notify.success("تم تحديث تقدم الدرس");
      }
    },
    onError: () => notify.error("تعذر تحديث حالة الدرس"),
  });

  const quizMutation = useMutation({
    mutationFn: async () => {
      const total = course?.quiz?.questions.length ?? 0;
      const answers = Array.from({ length: total }, (_, idx) => quizAnswers[idx] ?? 0);
      const res = await api.post<{ data: QuizAttemptResultDTO }>(
        `/student-portal/enrollments/${courseId}/quiz`,
        { answers }
      );
      return res.data.data;
    },
    onSuccess: async (res) => {
      setQuizResult(res);
      await queryClient.invalidateQueries({ queryKey: ["student-portal"] });
      if (res.certificate) {
        notify.success(`مبارك! اجتزت الاختبار وصدرت شهادتك (${res.certificate.certificateCode})`);
      } else if (res.passed) {
        notify.success(`أحسنت! اجتزت الاختبار بدرجة ${res.score}%`);
      } else {
        notify.warning(`حصلت على ${res.score}% (درجة النجاح ${res.passingScore}%)`);
      }
    },
    onError: () => notify.error("تعذر إرسال إجابات الاختبار"),
  });

  const askMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/courses/${courseId}/discussions`, {
        lessonId: activeLesson!.id,
        question: questionText.trim(),
      });
    },
    onSuccess: async () => {
      setQuestionText("");
      await refetchDiscussions();
      notify.success("تم نشر سؤالك وإشعار المدرب");
    },
    onError: () => notify.error("تعذر إرسال السؤال"),
  });

  const replyMutation = useMutation({
    mutationFn: async ({ questionId, body }: { questionId: string; body: string }) => {
      await api.post(`/courses/${courseId}/discussions/${questionId}/reply`, { body });
    },
    onSuccess: async (_, vars) => {
      setReplyDrafts((p) => ({ ...p, [vars.questionId]: "" }));
      await refetchDiscussions();
      notify.success("تمت إضافة الرد");
    },
    onError: () => notify.error("تعذر إضافة الرد"),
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
  const quizQuestions = course.quiz?.questions ?? [];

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
            {enrollment.status === "completed" ? (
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
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span>التقدم العام في الدورة</span>
            <div className="flex items-center gap-3">
              {enrollment.quizScore !== null && enrollment.quizScore !== undefined ? (
                <Badge variant={enrollment.quizPassed ? "success" : "warning"}>
                  درجة الاختبار: {enrollment.quizScore}%
                </Badge>
              ) : null}
              <span>
                {completedSet.size} / {lessons.length} دروس ({enrollment.progressPercent}%)
              </span>
            </div>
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
        {/* Main Viewer (Lesson or Quiz) */}
        <div className="space-y-6 lg:col-span-8">
          {activeMode === "quiz" && quizQuestions.length > 0 ? (
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <CardTitle className="flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                  {course.quiz?.title || "الاختبار النهائي للدورة"}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  عدد الأسئلة: {quizQuestions.length} • درجة النجاح المطلوبة:{" "}
                  {course.quiz?.passingScore ?? 70}%
                </p>
              </CardHeader>
              <CardContent className="space-y-5 pt-5">
                {quizResult ? (
                  <div
                    className={`rounded-xl border p-4 text-sm ${
                      quizResult.passed
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : "border-amber-500/40 bg-amber-500/10"
                    }`}
                  >
                    <p className="font-extrabold">
                      نتيجتك: {quizResult.score}% ({quizResult.correctCount} من{" "}
                      {quizResult.totalQuestions} إجابات صحيحة)
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {quizResult.passed
                        ? "أحسنت! تم توثيق اجتيازك للاختبار في سجل الدورة."
                        : `تحتاج إلى ${quizResult.passingScore}% للاجتياز. راجع الإجابات أدناه وحاول مجدداً.`}
                    </p>
                  </div>
                ) : null}

                {quizQuestions.map((q, qIdx) => {
                  const detail = quizResult?.details.find((d) => d.questionId === q.id);
                  return (
                    <div
                      key={q.id || qIdx}
                      className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-4"
                    >
                      <p className="font-bold">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const selected = quizAnswers[qIdx] === optIdx;
                          const isCorrectOption = detail && detail.correctIndex === optIdx;
                          const isWrongSelected =
                            detail && !detail.isCorrect && detail.selectedIndex === optIdx;
                          return (
                            <label
                              key={optIdx}
                              className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-sm transition-colors ${
                                isCorrectOption
                                  ? "border-emerald-500 bg-emerald-500/10"
                                  : isWrongSelected
                                    ? "border-rose-500 bg-rose-500/10"
                                    : selected
                                      ? "border-primary bg-primary/10"
                                      : "border-border bg-card hover:bg-muted/40"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`quiz-q-${qIdx}`}
                                checked={selected}
                                onChange={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                                }
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                      {detail?.explanation ? (
                        <p className="text-xs text-muted-foreground">
                          التوضيح: {detail.explanation}
                        </p>
                      ) : null}
                    </div>
                  );
                })}

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveMode("lesson")}
                  >
                    العودة للدرس
                  </Button>
                  <Button
                    type="button"
                    disabled={quizMutation.isPending}
                    onClick={() => quizMutation.mutate()}
                  >
                    {quizMutation.isPending ? "جاري التصحيح..." : "تسليم الإجابات"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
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

              {/* Lesson Q&A Discussions */}
              {activeLesson ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      الأسئلة والنقاشات حول هذا الدرس ({discussions?.length ?? 0})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Textarea
                        rows={2}
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                        placeholder="هل لديك استفسار حول هذا الدرس؟ اسأل المدرب هنا..."
                      />
                      <Button
                        type="button"
                        disabled={questionText.trim().length < 3 || askMutation.isPending}
                        onClick={() => askMutation.mutate()}
                      >
                        <Send className="h-4 w-4" />
                        إرسال
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {(discussions ?? []).map((q) => (
                        <div
                          key={q.id}
                          className="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5 text-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold">{q.authorName}</span>
                            <Badge variant={q.isResolved ? "success" : "secondary"}>
                              {q.isResolved ? "تمت الإجابة" : "مفتوح"}
                            </Badge>
                          </div>
                          <p>{q.question}</p>

                          {q.replies.map((r) => (
                            <div
                              key={r.id}
                              className="ms-4 rounded-lg border border-border bg-card p-2.5 text-xs"
                            >
                              <p className="font-bold text-primary">
                                {r.authorName} ({r.authorRole === "instructor" ? "المدرب" : r.authorRole})
                              </p>
                              <p className="mt-1">{r.body}</p>
                            </div>
                          ))}

                          <div className="flex gap-2 pt-1">
                            <Input
                              placeholder="إضافة تعليق أو متابعة..."
                              value={replyDrafts[q.id] ?? ""}
                              onChange={(e) =>
                                setReplyDrafts((p) => ({ ...p, [q.id]: e.target.value }))
                              }
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={
                                !(replyDrafts[q.id] ?? "").trim() || replyMutation.isPending
                              }
                              onClick={() =>
                                replyMutation.mutate({
                                  questionId: q.id,
                                  body: (replyDrafts[q.id] ?? "").trim(),
                                })
                              }
                            >
                              رد
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : null}
            </>
          )}
        </div>

        {/* Lessons + Quiz Sidebar */}
        <Card className="lg:col-span-4 h-fit">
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
                const isSelected = activeMode === "lesson" && activeLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      setSelectedLessonId(lesson.id);
                      setActiveMode("lesson");
                    }}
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

            {quizQuestions.length > 0 ? (
              <button
                type="button"
                onClick={() => setActiveMode("quiz")}
                className={`mt-3 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 text-start text-sm transition-colors ${
                  activeMode === "quiz"
                    ? "border-amber-500 bg-amber-500/10"
                    : "border-border hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-amber-600">
                  <ClipboardCheck className="h-4 w-4" />
                  <span>الاختبار التقييمي ({quizQuestions.length} أسئلة)</span>
                </div>
                {enrollment.quizPassed ? (
                  <Badge variant="success">ناجح</Badge>
                ) : (
                  <Badge variant="warning">اختبار</Badge>
                )}
              </button>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
