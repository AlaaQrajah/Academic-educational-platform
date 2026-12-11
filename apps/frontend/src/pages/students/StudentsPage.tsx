import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  Eye,
  MoreHorizontal,
  Plus,
  Trash2,
} from "lucide-react";
import {
  studentSchema,
  type CourseDTO,
  type CreateStudentInput,
  type StudentDTO,
} from "@repo/shared";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, getInitials } from "@/lib/utils";
import {
  useResourceList,
  useResourceMutations,
} from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { FileUploader } from "@/components/shared/FileUploader";
import { UserAvatar } from "@/components/ui/avatar";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function StudentsPage() {
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [search, setSearch] = useQueryState("q", parseAsString.withDefault(""));
  const [statusFilter, setStatusFilter] = useQueryState(
    "status",
    parseAsString.withDefault("all")
  );
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StudentDTO | null>(null);
  const [detailsStudent, setDetailsStudent] = useState<StudentDTO | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<StudentDTO | null>(null);

  const { data, isLoading } = useResourceList<StudentDTO>("students", "/students", {
    page,
    limit: 10,
    search: debouncedSearch,
    status: statusFilter,
  });

  const { data: coursesData } = useResourceList<CourseDTO>("courses", "/courses", {
    page: 1,
    limit: 50,
  });

  const { createMutation, updateMutation, deleteMutation, bulkDeleteMutation } =
    useResourceMutations<CreateStudentInput, Partial<CreateStudentInput>>(
      "students",
      "/students"
    );

  const form = useForm<CreateStudentInput>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      studentCode: "",
      name: "",
      email: "",
      phone: "",
      courseId: "",
      courseName: "",
      status: "active",
      avatar: "",
      notes: "",
      totalPaid: 0,
    },
  });

  useEffect(() => {
    if (editing) {
      form.reset({
        studentCode: editing.studentCode,
        name: editing.name,
        email: editing.email,
        phone: editing.phone,
        courseId: editing.courseId ?? "",
        courseName: editing.courseName,
        status: editing.status,
        avatar: editing.avatar,
        notes: editing.notes,
        totalPaid: editing.totalPaid,
      });
    } else {
      form.reset({
        studentCode: `STD-${Math.floor(1000 + Math.random() * 9000)}`,
        name: "",
        email: "",
        phone: "",
        courseId: "",
        courseName: "",
        status: "active",
        avatar: "",
        notes: "",
        totalPaid: 0,
      });
    }
  }, [editing, form, formOpen]);

  const onSubmit = async (values: CreateStudentInput) => {
    const selectedCourse = coursesData?.data.find((c) => c.id === values.courseId);
    const payload = {
      ...values,
      courseId: values.courseId || null,
      courseName: selectedCourse ? selectedCourse.title : values.courseName,
    };

    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const columns: ColumnDef<StudentDTO, unknown>[] = [
    {
      accessorKey: "studentCode",
      header: "#",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-bold text-primary">
          {row.original.studentCode}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: "الطالب",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <UserAvatar
            src={row.original.avatar || "/images/avatar.png"}
            alt={row.original.name}
            fallback={getInitials(row.original.name)}
          />
          <div>
            <p className="font-bold text-foreground">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.courseName || "بدون دورة"}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "الهاتف",
      cell: ({ row }) => <span dir="ltr">{row.original.phone}</span>,
    },
    {
      accessorKey: "email",
      header: "البريد الإلكتروني",
      cell: ({ row }) => (
        <span className="text-muted-foreground" dir="ltr">
          {row.original.email}
        </span>
      ),
    },
    {
      accessorKey: "totalPaid",
      header: "المدفوع",
      cell: ({ row }) => formatCurrency(row.original.totalPaid),
    },
    {
      accessorKey: "status",
      header: "الحالة",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "العمليات",
      enableHiding: false,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setDetailsStudent(row.original)}>
              <Eye className="h-4 w-4 text-blue-600" />
              <span>تفاصيل</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setEditing(row.original);
                setFormOpen(true);
              }}
            >
              <Edit className="h-4 w-4 text-amber-600" />
              <span>تعديل</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setDeletingStudent(row.original)}
              className="text-rose-600 dark:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
              <span>حذف</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="إدارة كافة الطلاب"
        description="عرض، بحث، إضافة، تعديل وتصدير سجلات الطلاب بشكل ديناميكي"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة طالب جديد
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
        searchPlaceholder="ابحث بالاسم، الهاتف، أو البريد..."
        enableRowSelection
        onBulkDelete={(ids) => bulkDeleteMutation.mutate(ids)}
        toolbarExtra={
          <Select
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="active">فعال</SelectItem>
              <SelectItem value="graduated">متخرج</SelectItem>
              <SelectItem value="suspended">موقوف</SelectItem>
            </SelectContent>
          </Select>
        }
        exportConfig={{
          filename: "students-report",
          headers: ["الرقم", "الاسم", "الهاتف", "البريد", "الدورة", "الحالة"],
          getRowValues: (s) => [
            s.studentCode,
            s.name,
            s.phone,
            s.email,
            s.courseName,
            s.status,
          ],
        }}
        importConfig={{
          resource: "students",
          queryKey: "students",
          sampleHeaders: ["الرقم", "الاسم", "الهاتف", "البريد", "الدورة", "الحالة"],
          sampleRow: ["STD-9001", "سلمان خالد", "0501112233", "salman@example.com", "React 19", "active"],
          columnMap: {
            "الرقم": "studentCode",
            "الاسم": "name",
            "الهاتف": "phone",
            "البريد": "email",
            "الدورة": "courseName",
            "الحالة": "status",
          },
        }}
      />

      {/* Add / Edit Modal */}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "تعديل بيانات الطالب" : "إضافة طالب جديد"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="studentCode">رقم الطالب</Label>
                <Input id="studentCode" {...form.register("studentCode")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="studentName">اسم الطالب</Label>
                <Input id="studentName" {...form.register("name")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="studentEmail">البريد الإلكتروني</Label>
                <Input id="studentEmail" type="email" {...form.register("email")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="studentPhone">رقم الهاتف</Label>
                <Input id="studentPhone" type="tel" {...form.register("phone")} />
              </div>
              <div className="space-y-1.5">
                <Label>الدورة المسجلة</Label>
                <Select
                  value={form.watch("courseId") || "none"}
                  onValueChange={(v) =>
                    form.setValue("courseId", v === "none" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الدورة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون دورة محددة</SelectItem>
                    {(coursesData?.data ?? []).map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>الحالة</Label>
                <Select
                  value={form.watch("status")}
                  onValueChange={(v) =>
                    form.setValue("status", v as CreateStudentInput["status"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">فعال</SelectItem>
                    <SelectItem value="graduated">متخرج</SelectItem>
                    <SelectItem value="suspended">موقوف</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="totalPaid">المبلغ المدفوع ($)</Label>
                <Input
                  id="totalPaid"
                  type="number"
                  step="0.01"
                  {...form.register("totalPaid")}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="studentNotes">ملاحظات وتفاصيل</Label>
              <Textarea id="studentNotes" {...form.register("notes")} />
            </div>

            <div className="space-y-1.5">
              <Label>صورة الطالب</Label>
              <FileUploader
                value={form.watch("avatar")}
                onChange={(val) => form.setValue("avatar", val)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editing ? "حفظ التعديلات" : "حفظ بيانات الطالب"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Details Modal */}
      <Dialog
        open={Boolean(detailsStudent)}
        onOpenChange={(open) => !open && setDetailsStudent(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>بطاقة بيانات الطالب</DialogTitle>
          </DialogHeader>
          {detailsStudent ? (
            <div className="space-y-5">
              <div className="flex flex-col items-center text-center">
                <UserAvatar
                  src={detailsStudent.avatar || "/images/avatar.png"}
                  alt={detailsStudent.name}
                  fallback={getInitials(detailsStudent.name)}
                  className="h-24 w-24 border-4 border-primary/20"
                />
                <h3 className="mt-3 text-xl font-extrabold">{detailsStudent.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {detailsStudent.courseName || "غير مسجل في دورة"}
                </p>
                <div className="mt-2">
                  <StatusBadge status={detailsStudent.status} />
                </div>
              </div>

              <div className="divide-y divide-border rounded-xl border border-border bg-muted/30 text-sm">
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-muted-foreground">رقم الطالب</span>
                  <span className="font-mono font-bold">{detailsStudent.studentCode}</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-muted-foreground">البريد الإلكتروني</span>
                  <span dir="ltr">{detailsStudent.email}</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-muted-foreground">رقم الهاتف</span>
                  <span dir="ltr">{detailsStudent.phone}</span>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <span className="text-muted-foreground">إجمالي المدفوعات</span>
                  <span className="font-bold text-emerald-600">
                    {formatCurrency(detailsStudent.totalPaid)}
                  </span>
                </div>
              </div>

              {detailsStudent.notes ? (
                <div className="rounded-xl border border-border p-3 text-sm">
                  <p className="mb-1 text-xs font-bold text-muted-foreground">ملاحظات</p>
                  <p>{detailsStudent.notes}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingStudent)}
        onOpenChange={(open) => !open && setDeletingStudent(null)}
        title="حذف سجل الطالب"
        description={`هل أنت متأكد من حذف الطالب "${deletingStudent?.name}"؟`}
        loading={deleteMutation.isPending}
        onConfirm={async () => {
          if (deletingStudent) {
            await deleteMutation.mutateAsync(deletingStudent.id);
            setDeletingStudent(null);
          }
        }}
      />
    </div>
  );
}
