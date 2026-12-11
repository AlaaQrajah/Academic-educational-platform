import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import type {
  CourseDTO,
  CourseLessonInput,
  CourseQuizInput,
  LessonQuestionDTO,
} from "@repo/shared";
import { api } from "@/lib/axios";
import { notify } from "@/components/ToastNotification";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/controls";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function CourseCurriculumDialog({
  course,
  open,
  onOpenChange,
  endpointPrefix = "/courses",
}: {
  course: CourseDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  endpointPrefix?: "/courses" | "/instructor/courses";
}) {
  const queryClient = useQueryClient();
  const [lessons, setLessons] = useState<CourseLessonInput[]>([]);
  const [quiz, setQuiz] = useState<CourseQuizInput>({
    title: "اختبار إتمام الدورة",
    passingScore: 70,
    isRequiredForCertificate: false,
    questions: [],
  });
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (course) {
      setLessons(course.lessons ?? []);
      setQuiz({
        title: course.quiz?.title || `اختبار إتمام ${course.title}`,
        passingScore: course.quiz?.passingScore ?? 70,
        isRequiredForCertificate: course.quiz?.isRequiredForCertificate ?? false,
        questions: course.quiz?.questions ?? [],
      });
    }
  }, [course, open]);

  const { data: discussions, refetch: refetchDiscussions } = useQuery({
    queryKey: ["course-discussions", course?.id],
    enabled: Boolean(course?.id && open),
    queryFn: async () => {
      const res = await api.get<{ data: LessonQuestionDTO[] }>(
        `/courses/${course!.id}/discussions`
      );
      return res.data.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!course) return;
      await api.patch(`${endpointPrefix}/${course.id}`, {
        lessons: lessons.map((l, idx) => ({ ...l, order: idx + 1 })),
        quiz,
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["courses"] }),
        queryClient.invalidateQueries({ queryKey: ["instructor-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["instructor"] }),
        queryClient.invalidateQueries({ queryKey: ["student-portal"] }),
      ]);
      notify.success("تم حفظ المنهج والاختبار بنجاح");
      onOpenChange(false);
    },
    onError: () => notify.error("تعذر حفظ محتوى الدورة"),
  });

  const replyMutation = useMutation({
    mutationFn: async ({ questionId, body }: { questionId: string; body: string }) => {
      await api.post(`/courses/${course!.id}/discussions/${questionId}/reply`, {
        body,
        isResolved: true,
      });
    },
    onSuccess: async (_, vars) => {
      setReplyDrafts((prev) => ({ ...prev, [vars.questionId]: "" }));
      await refetchDiscussions();
      notify.success("تم إرسال ردك على سؤال الطالب");
    },
    onError: () => notify.error("تعذر إرسال الرد"),
  });

  const addLesson = () => {
    setLessons((prev) => [
      ...prev,
      {
        id: `les-${Date.now()}`,
        title: `الدرس رقم ${prev.length + 1}`,
        durationMinutes: 20,
        videoUrl: "",
        content: "",
        order: prev.length + 1,
      },
    ]);
  };

  const addQuestion = () => {
    setQuiz((prev) => ({
      ...prev,
      questions: [
        ...(prev.questions ?? []),
        {
          id: `q-${Date.now()}`,
          question: "",
          options: ["", "", ""],
          correctIndex: 0,
          explanation: "",
        },
      ],
    }));
  };

  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>إدارة منهج واختبارات الدورة: {course.title}</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="lessons" className="space-y-4">
          <TabsList>
            <TabsTrigger value="lessons">
              <BookOpen className="me-1.5 h-4 w-4" />
              الدروس ({lessons.length})
            </TabsTrigger>
            <TabsTrigger value="quiz">
              <ClipboardCheck className="me-1.5 h-4 w-4" />
              الاختبار ({quiz.questions?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="qa">
              <MessageSquare className="me-1.5 h-4 w-4" />
              أسئلة الطلاب ({discussions?.length ?? 0})
            </TabsTrigger>
          </TabsList>

          {/* Lessons Tab */}
          <TabsContent value="lessons" className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                أضف وعدّل دروس الدورة ومقاطع الفيديو الخاصة بها.
              </p>
              <Button type="button" variant="outline" size="sm" onClick={addLesson}>
                <Plus className="h-3.5 w-3.5" />
                إضافة درس
              </Button>
            </div>
            <div className="max-h-72 space-y-2.5 overflow-y-auto pe-1">
              {lessons.map((lesson, idx) => (
                <div
                  key={lesson.id || idx}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-muted/30 p-3 sm:grid-cols-12"
                >
                  <Input
                    className="sm:col-span-5"
                    value={lesson.title}
                    placeholder="عنوان الدرس"
                    onChange={(e) => {
                      const val = e.target.value;
                      setLessons((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                      );
                    }}
                  />
                  <Input
                    className="sm:col-span-2"
                    type="number"
                    value={lesson.durationMinutes}
                    placeholder="دقائق"
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setLessons((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, durationMinutes: val } : item
                        )
                      );
                    }}
                  />
                  <Input
                    className="sm:col-span-4"
                    value={lesson.videoUrl}
                    placeholder="رابط فيديو Embed (اختياري)"
                    dir="ltr"
                    onChange={(e) => {
                      const val = e.target.value;
                      setLessons((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, videoUrl: val } : item))
                      );
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-rose-600 sm:col-span-1"
                    onClick={() => setLessons((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Textarea
                    className="sm:col-span-12"
                    rows={2}
                    value={lesson.content}
                    placeholder="محتوى وملخص الدرس..."
                    onChange={(e) => {
                      const val = e.target.value;
                      setLessons((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, content: val } : item))
                      );
                    }}
                  />
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Quiz Builder Tab */}
          <TabsContent value="quiz" className="space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-muted/30 p-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>عنوان الاختبار</Label>
                <Input
                  value={quiz.title}
                  onChange={(e) => setQuiz((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>درجة النجاح (%)</Label>
                <Input
                  type="number"
                  min={10}
                  max={100}
                  value={quiz.passingScore}
                  onChange={(e) =>
                    setQuiz((p) => ({ ...p, passingScore: Number(e.target.value) }))
                  }
                />
              </div>
              <div className="flex items-end gap-2 pb-1">
                <Switch
                  checked={quiz.isRequiredForCertificate}
                  onCheckedChange={(v) =>
                    setQuiz((p) => ({ ...p, isRequiredForCertificate: v }))
                  }
                />
                <Label className="text-xs">مطلوب لإصدار الشهادة</Label>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
                <Plus className="h-3.5 w-3.5" />
                إضافة سؤال اختبار
              </Button>
            </div>

            <div className="max-h-64 space-y-3 overflow-y-auto pe-1">
              {(quiz.questions ?? []).map((q, qIdx) => (
                <div
                  key={q.id || qIdx}
                  className="space-y-2 rounded-xl border border-border bg-card p-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-primary">س{qIdx + 1}:</span>
                    <Input
                      value={q.question}
                      placeholder="اكتب نص السؤال..."
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuiz((prev) => ({
                          ...prev,
                          questions: (prev.questions ?? []).map((item, idx) =>
                            idx === qIdx ? { ...item, question: val } : item
                          ),
                        }));
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-rose-600"
                      onClick={() =>
                        setQuiz((prev) => ({
                          ...prev,
                          questions: (prev.questions ?? []).filter((_, idx) => idx !== qIdx),
                        }))
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name={`correct-${qIdx}`}
                          checked={q.correctIndex === optIdx}
                          onChange={() =>
                            setQuiz((prev) => ({
                              ...prev,
                              questions: (prev.questions ?? []).map((item, idx) =>
                                idx === qIdx ? { ...item, correctIndex: optIdx } : item
                              ),
                            }))
                          }
                        />
                        <Input
                          value={opt}
                          placeholder={`خيار ${optIdx + 1}`}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuiz((prev) => ({
                              ...prev,
                              questions: (prev.questions ?? []).map((item, idx) =>
                                idx === qIdx
                                  ? {
                                      ...item,
                                      options: item.options.map((o, oi) =>
                                        oi === optIdx ? val : o
                                      ),
                                    }
                                  : item
                              ),
                            }));
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Q&A Discussions Tab */}
          <TabsContent value="qa" className="space-y-3">
            <div className="max-h-80 space-y-3 overflow-y-auto pe-1">
              {(discussions ?? []).length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  لا توجد أسئلة من الطلاب في هذه الدورة حتى الآن.
                </p>
              ) : (
                (discussions ?? []).map((q) => (
                  <div
                    key={q.id}
                    className="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{q.authorName}</span>
                      <Badge variant={q.isResolved ? "success" : "warning"}>
                        {q.isResolved ? "تم الرد" : "بانتظار الرد"}
                      </Badge>
                    </div>
                    <p className="text-foreground">{q.question}</p>

                    {q.replies.map((r) => (
                      <div
                        key={r.id}
                        className="ms-4 rounded-lg border border-border bg-card p-2.5 text-xs"
                      >
                        <div className="flex items-center gap-1.5 font-bold text-primary">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {r.authorName} ({r.authorRole})
                        </div>
                        <p className="mt-1 text-foreground">{r.body}</p>
                      </div>
                    ))}

                    <div className="flex gap-2 pt-1">
                      <Input
                        placeholder="اكتب ردك للطالب..."
                        value={replyDrafts[q.id] ?? ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                      />
                      <Button
                        type="button"
                        size="sm"
                        disabled={!(replyDrafts[q.id] ?? "").trim() || replyMutation.isPending}
                        onClick={() =>
                          replyMutation.mutate({
                            questionId: q.id,
                            body: (replyDrafts[q.id] ?? "").trim(),
                          })
                        }
                      >
                        <Send className="h-3.5 w-3.5" />
                        رد
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            إغلاق
          </Button>
          <Button
            type="button"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? "جاري الحفظ..." : "حفظ الدروس والاختبار"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
