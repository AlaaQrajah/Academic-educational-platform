import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye, MoreHorizontal, Plus, Star, Trash2 } from "lucide-react";
import {
  teacherSchema,
  type CreateTeacherInput,
  type TeacherDTO,
} from "@repo/shared";
import { useDebounce } from "@/hooks/use-debounce";
import { getInitials } from "@/lib/utils";
import {
  useResourceList,
  useResourceMutations,
} from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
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

export default function TeachersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TeacherDTO | null>(null);
  const [details, setDetails] = useState<TeacherDTO | null>(null);
  const [deleting, setDeleting] = useState<TeacherDTO | null>(null);

  const { data, isLoading } = useResourceList<TeacherDTO>("teachers", "/teachers", {
    page,
    limit: 10,
    search: debouncedSearch,
    status: statusFilter,
  });

  const { createMutation, updateMutation, deleteMutation } = useResourceMutations<
    CreateTeacherInput,
    Partial<CreateTeacherInput>
  >("teachers", "/teachers");

  const form = useForm<CreateTeacherInput>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      specialization: "",
      qualification: "",
      rating: 4.8,
      coursesCount: 0,
      status: "active",
      bio: "",
    },
  });

  useEffect(() => {
    if (editing) {
      form.reset(editing);
    } else {
      form.reset({
        name: "",
        email: "",
        phone: "",
        specialization: "",
        qualification: "",
        rating: 4.8,
        coursesCount: 0,
        status: "active",
        bio: "",
      });
    }
  }, [editing, form, formOpen]);

  const onSubmit = async (values: CreateTeacherInput) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const columns: ColumnDef<TeacherDTO, unknown>[] = [
    {
      accessorKey: "name",
      header: "المدرس",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <UserAvatar
            src={row.original.avatar || "/images/avatar.png"}
            alt={row.original.name}
            fallback={getInitials(row.original.name)}
          />
          <div>
            <p className="font-bold">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.specialization}</p>
          </div>
        </div>
      ),
    },
    { accessorKey: "qualification", header: "المؤهل العلمي" },
    {
      accessorKey: "coursesCount",
      header: "الدورات",
      cell: ({ row }) => `${row.original.coursesCount} دورة`,
    },
    {
      accessorKey: "rating",
      header: "التقييم",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 font-bold text-amber-600">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
          {row.original.rating}
        </span>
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setDetails(row.original)}>
              <Eye className="h-4 w-4 text-blue-600" />
              <span>ملف المدرس</span>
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
              onClick={() => setDeleting(row.original)}
              className="text-rose-600"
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
        title="إدارة المدرسين"
        description="متابعة بيانات الهيئة التدريسية والتخصصات والتقييمات"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة مدرس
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
        searchPlaceholder="ابحث بالاسم أو التخصص..."
        toolbarExtra={
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="active">فعال</SelectItem>
              <SelectItem value="on_leave">في إجازة</SelectItem>
              <SelectItem value="inactive">غير نشط</SelectItem>
            </SelectContent>
          </Select>
        }
        exportConfig={{
          filename: "teachers",
          headers: ["الاسم", "التخصص", "المؤهل", "الهاتف", "البريد", "التقييم"],
          getRowValues: (t) => [
            t.name,
            t.specialization,
            t.qualification,
            t.phone,
            t.email,
            t.rating,
          ],
        }}
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل بيانات المدرس" : "إضافة مدرس جديد"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>الاسم</Label>
                <Input {...form.register("name")} />
              </div>
              <div className="space-y-1.5">
                <Label>البريد الإلكتروني</Label>
                <Input type="email" {...form.register("email")} />
              </div>
              <div className="space-y-1.5">
                <Label>الهاتف</Label>
                <Input type="tel" {...form.register("phone")} />
              </div>
              <div className="space-y-1.5">
                <Label>التخصص</Label>
                <Input {...form.register("specialization")} />
              </div>
              <div className="space-y-1.5">
                <Label>المؤهل العلمي</Label>
                <Input {...form.register("qualification")} />
              </div>
              <div className="space-y-1.5">
                <Label>الحالة</Label>
                <Select
                  value={form.watch("status")}
                  onValueChange={(v) =>
                    form.setValue("status", v as CreateTeacherInput["status"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">فعال</SelectItem>
                    <SelectItem value="on_leave">في إجازة</SelectItem>
                    <SelectItem value="inactive">غير نشط</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>نبذة عن المدرس</Label>
              <Textarea {...form.register("bio")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">{editing ? "حفظ التعديلات" : "إضافة المدرس"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(details)} onOpenChange={(o) => !o && setDetails(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>ملف المدرس التفصيلي</DialogTitle>
          </DialogHeader>
          {details ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-4">
                <UserAvatar
                  src={details.avatar || "/images/avatar.png"}
                  alt={details.name}
                  fallback={getInitials(details.name)}
                  className="h-16 w-16"
                />
                <div>
                  <h3 className="text-lg font-bold">{details.name}</h3>
                  <p className="text-muted-foreground">{details.specialization}</p>
                </div>
              </div>
              <p className="rounded-xl bg-muted/50 p-3">{details.bio || "لا توجد نبذة"}</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المؤهل:</span>
                  <span>{details.qualification}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">البريد:</span>
                  <span dir="ltr">{details.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الهاتف:</span>
                  <span dir="ltr">{details.phone}</span>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={`هل تريد حذف المدرس "${deleting?.name}"؟`}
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
