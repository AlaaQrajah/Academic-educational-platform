import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { BookOpen, Edit, Plus, Trash2 } from "lucide-react";
import type { CategoryDTO, CourseDTO, CourseLessonInput } from "@repo/shared";
import { api } from "@/lib/axios";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { notify } from "@/components/ToastNotification";
import { useResourceList } from "@/features/shared/use-crud-resource";
import { CourseCurriculumDialog } from "@/features/courses/CourseCurriculumDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function InstructorCoursesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CourseDTO | null>(null);
  const [curriculumCourse, setCurriculumCourse] = useState<CourseDTO | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState(99);
  const [durationHours, setDurationHours] = useState(20);
  const [status, setStatus] = useState<"draft" | "published" | "completed">("published");
  const [lessons, setLessons] = useState<CourseLessonInput[]>([]);

  const { data, isLoading } = useResourceList<CourseDTO>(
    "instructor-courses",
    "/instructor/courses",
    { page, limit: 10, search: debouncedSearch }
  );

  const { data: categoriesData } = useResourceList<CategoryDTO>(
    "categories",
    "/categories",
    { page: 1, limit: 50, type: "course" }
  );

  useEffect(() => {
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description);
      setCategoryId(editing.categoryId);
      setPrice(editing.price);
      setDurationHours(editing.durationHours);
      setStatus(editing.status);
      setLessons(editing.lessons ?? []);
    } else {
      setTitle("");
      setDescription("");
      setCategoryId(categoriesData?.data[0]?.id ?? "");
      setPrice(99);
      setDurationHours(20);
      setStatus("published");
      setLessons([
        {
          id: "les-1",
          title: "الدرس الأول: مقدمة الدورة",
          durationMinutes: 20,
          videoUrl: "",
          content: "نظرة عامة على محاور الدورة.",
          order: 1,
        },
      ]);
    }
  }, [editing, formOpen, categoriesData]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title,
        description,
        categoryId,
        price: Number(price),
        durationHours: Number(durationHours),
        status,
        lessons: lessons.map((l, idx) => ({ ...l, order: idx + 1 })),
      };
      if (editing) {
        await api.patch(`/instructor/courses/${editing.id}`, payload);
      } else {
        await api.post("/instructor/courses", payload);
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["instructor-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["instructor"] }),
        queryClient.invalidateQueries({ queryKey: ["courses"] }),
      ]);
      notify.success(editing ? "تم تحديث الدورة والدروس" : "تم إنشاء الدورة بنجاح");
      setFormOpen(false);
      setEditing(null);
    },
    onError: () => notify.error("تعذر حفظ الدورة، تأكد من تعبئة كافة الحقول"),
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

  const columns: ColumnDef<CourseDTO, unknown>[] = [
    {
      accessorKey: "title",
      header: "الدورة",
      cell: ({ row }) => (
        <div>
          <p className="font-bold">{row.original.title}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.lessons?.length ?? 0} دروس
          </p>
        </div>
      ),
    },
    {
      accessorKey: "price",
      header: "السعر",
      cell: ({ row }) => formatCurrency(row.original.price),
    },
    {
      accessorKey: "enrolledCount",
      header: "الطلاب",
      cell: ({ row }) => (
        <Badge variant="secondary">{row.original.enrolledCount} طالب</Badge>
      ),
    },
    {
      accessorKey: "status",
      header: "الحالة",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "إدارة الدروس والاختبار",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCurriculumCourse(row.original)}
          >
            <BookOpen className="h-3.5 w-3.5 text-primary" />
            المنهج والاختبار والأسئلة
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditing(row.original);
              setFormOpen(true);
            }}
          >
            <Edit className="h-3.5 w-3.5" />
            تعديل
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="دوراتي وإدارة الدروس"
        description="إنشاء دورات جديدة وإضافة وترتيب الدروس والمحتوى التعليمي"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة دورة جديدة
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onPageChange={setPage}
        searchPlaceholder="ابحث في دوراتك..."
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? "تعديل الدورة وإدارة الدروس" : "إنشاء دورة تدريبية جديدة"}
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>عنوان الدورة</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>التصنيف</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categoriesData?.data ?? []).map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>الحالة</Label>
                <Select
                  value={status}
                  onValueChange={(v) =>
                    setStatus(v as "draft" | "published" | "completed")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">منشور</SelectItem>
                    <SelectItem value="draft">مسودة</SelectItem>
                    <SelectItem value="completed">مكتمل</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>السعر ($)</Label>
                <Input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>المدة (ساعات)</Label>
                <Input
                  type="number"
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>وصف الدورة</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Lessons Builder */}
            <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-bold">
                  <BookOpen className="h-4 w-4 text-primary" />
                  دروس الدورة ({lessons.length})
                </span>
                <Button type="button" variant="outline" size="sm" onClick={addLesson}>
                  <Plus className="h-3.5 w-3.5" />
                  إضافة درس
                </Button>
              </div>

              <div className="max-h-56 space-y-2 overflow-y-auto">
                {lessons.map((lesson, idx) => (
                  <div
                    key={lesson.id || idx}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-card p-3 sm:grid-cols-12"
                  >
                    <Input
                      className="sm:col-span-5"
                      value={lesson.title}
                      placeholder="عنوان الدرس"
                      onChange={(e) => {
                        const val = e.target.value;
                        setLessons((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, title: val } : item
                          )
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
                      value={lesson.content}
                      placeholder="ملخص المحتوى"
                      onChange={(e) => {
                        const val = e.target.value;
                        setLessons((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, content: val } : item
                          )
                        );
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-rose-600 sm:col-span-1"
                      onClick={() =>
                        setLessons((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                إلغاء
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "جاري الحفظ..." : "حفظ الدورة والدروس"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <CourseCurriculumDialog
        course={curriculumCourse}
        open={Boolean(curriculumCourse)}
        onOpenChange={(o) => !o && setCurriculumCourse(null)}
        endpointPrefix="/instructor/courses"
      />
    </div>
  );
}
