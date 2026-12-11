import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { BookOpen, Clock, Edit, Plus, Trash2, Users } from "lucide-react";
import {
  courseSchema,
  type CategoryDTO,
  type CourseDTO,
  type CreateCourseInput,
  type TeacherDTO,
} from "@repo/shared";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency } from "@/lib/utils";
import {
  useResourceList,
  useResourceMutations,
} from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { CourseCurriculumDialog } from "@/features/courses/CourseCurriculumDialog";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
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

export default function CoursesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CourseDTO | null>(null);
  const [curriculumCourse, setCurriculumCourse] = useState<CourseDTO | null>(null);
  const [deleting, setDeleting] = useState<CourseDTO | null>(null);

  const { data, isLoading } = useResourceList<CourseDTO>("courses", "/courses", {
    page,
    limit: 10,
    search: debouncedSearch,
    status: statusFilter,
  });

  const { data: teachersData } = useResourceList<TeacherDTO>("teachers", "/teachers", {
    page: 1,
    limit: 50,
  });

  const { data: categoriesData } = useResourceList<CategoryDTO>(
    "categories",
    "/categories",
    { page: 1, limit: 50, type: "course" }
  );

  const { createMutation, updateMutation, deleteMutation } = useResourceMutations<
    CreateCourseInput,
    Partial<CreateCourseInput>
  >("courses", "/courses");

  const form = useForm<CreateCourseInput>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      description: "",
      teacherId: "",
      categoryId: "",
      price: 99,
      durationHours: 20,
      enrolledCount: 0,
      status: "published",
    },
  });

  useEffect(() => {
    if (editing) {
      form.reset({
        title: editing.title,
        description: editing.description,
        teacherId: editing.teacherId,
        categoryId: editing.categoryId,
        price: editing.price,
        durationHours: editing.durationHours,
        enrolledCount: editing.enrolledCount,
        status: editing.status,
      });
    } else {
      form.reset({
        title: "",
        description: "",
        teacherId: teachersData?.data[0]?.id ?? "",
        categoryId: categoriesData?.data[0]?.id ?? "",
        price: 99,
        durationHours: 20,
        enrolledCount: 0,
        status: "published",
      });
    }
  }, [editing, form, formOpen, teachersData, categoriesData]);

  const onSubmit = async (values: CreateCourseInput) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const columns: ColumnDef<CourseDTO, unknown>[] = [
    {
      accessorKey: "title",
      header: "عنوان الدورة",
      cell: ({ row }) => (
        <div>
          <p className="font-bold">{row.original.title}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.categoryName || "عام"}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "teacherName",
      header: "المدرس",
      cell: ({ row }) => row.original.teacherName || "—",
    },
    {
      accessorKey: "durationHours",
      header: "المدة",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 text-xs">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          {row.original.durationHours} ساعة
        </span>
      ),
    },
    {
      accessorKey: "enrolledCount",
      header: "المسجلين",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold">
          <Users className="h-3.5 w-3.5 text-primary" />
          {row.original.enrolledCount}
        </span>
      ),
    },
    {
      accessorKey: "price",
      header: "السعر",
      cell: ({ row }) => (
        <span className="font-bold">{formatCurrency(row.original.price)}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "الحالة",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "العمليات",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            title="الدروس والاختبارات"
            onClick={() => setCurriculumCourse(row.original)}
          >
            <BookOpen className="h-3.5 w-3.5 text-primary" />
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
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-rose-600"
            onClick={() => setDeleting(row.original)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="إدارة الدورات التدريبية"
        description="ربط الدورات بالمدرسين والتصنيفات ومتابعة أعداد المسجلين"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة دورة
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
        searchPlaceholder="ابحث عن دورة تدريبية..."
        toolbarExtra={
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الحالات</SelectItem>
              <SelectItem value="published">منشور</SelectItem>
              <SelectItem value="draft">مسودة</SelectItem>
              <SelectItem value="completed">مكتمل</SelectItem>
            </SelectContent>
          </Select>
        }
        exportConfig={{
          filename: "courses",
          headers: ["الدورة", "المدرس", "الساعات", "السعر", "الحالة"],
          getRowValues: (c) => [
            c.title,
            c.teacherName,
            c.durationHours,
            c.price,
            c.status,
          ],
        }}
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل الدورة" : "إضافة دورة جديدة"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>عنوان الدورة</Label>
              <Input {...form.register("title")} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>المدرس المسؤول</Label>
                <Select
                  value={form.watch("teacherId")}
                  onValueChange={(v) => form.setValue("teacherId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المدرس" />
                  </SelectTrigger>
                  <SelectContent>
                    {(teachersData?.data ?? []).map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>التصنيف</Label>
                <Select
                  value={form.watch("categoryId")}
                  onValueChange={(v) => form.setValue("categoryId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categoriesData?.data ?? []).map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>السعر ($)</Label>
                <Input type="number" step="0.01" {...form.register("price")} />
              </div>
              <div className="space-y-1.5">
                <Label>المدة (ساعات)</Label>
                <Input type="number" {...form.register("durationHours")} />
              </div>
              <div className="space-y-1.5">
                <Label>عدد المسجلين</Label>
                <Input type="number" {...form.register("enrolledCount")} />
              </div>
              <div className="space-y-1.5">
                <Label>الحالة</Label>
                <Select
                  value={form.watch("status")}
                  onValueChange={(v) =>
                    form.setValue("status", v as CreateCourseInput["status"])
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
            </div>
            <div className="space-y-1.5">
              <Label>وصف الدورة</Label>
              <Textarea {...form.register("description")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">{editing ? "حفظ التعديلات" : "إضافة الدورة"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <CourseCurriculumDialog
        course={curriculumCourse}
        open={Boolean(curriculumCourse)}
        onOpenChange={(o) => !o && setCurriculumCourse(null)}
        endpointPrefix="/courses"
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={`هل تريد حذف الدورة "${deleting?.title}"؟`}
        onConfirm={async () => {
          if (deleting) {
            await deleteMutation.mutateAsync(deleting.id);
            setDeleting(null);
          }
        }}
      />
    </div>
  );
}
