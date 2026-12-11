import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Edit, Plus, ShieldCheck, Trash2 } from "lucide-react";
import {
  ROLES,
  adminCreateUserSchema,
  type AdminCreateUserInput,
  type UserDTO,
} from "@repo/shared";
import { useDebounce } from "@/hooks/use-debounce";
import { getInitials } from "@/lib/utils";
import {
  useResourceList,
  useResourceMutations,
} from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { UserAvatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/controls";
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

const ROLE_LABELS: Record<string, string> = {
  admin: "مدير عام",
  manager: "مدير عمليات",
  instructor: "مدرس",
  staff: "موظف",
  student: "طالب",
};

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<UserDTO | null>(null);
  const [deleting, setDeleting] = useState<UserDTO | null>(null);

  const { data, isLoading } = useResourceList<UserDTO>("users", "/users", {
    page,
    limit: 10,
    search: debouncedSearch,
    role: roleFilter,
  });

  const { createMutation, updateMutation, deleteMutation } = useResourceMutations<
    AdminCreateUserInput,
    Partial<AdminCreateUserInput>
  >("users", "/users");

  const form = useForm<AdminCreateUserInput>({
    resolver: zodResolver(adminCreateUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "staff",
      phone: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (editing) {
      form.reset({
        name: editing.name,
        email: editing.email,
        password: "PasswordPlaceholder123",
        role: editing.role,
        phone: editing.phone ?? "",
        isActive: editing.isActive,
      });
    } else {
      form.reset({
        name: "",
        email: "",
        password: "",
        role: "staff",
        phone: "",
        isActive: true,
      });
    }
  }, [editing, form, formOpen]);

  const onSubmit = async (values: AdminCreateUserInput) => {
    if (editing) {
      const payload: Partial<AdminCreateUserInput> = {
        name: values.name,
        email: values.email,
        role: values.role,
        phone: values.phone,
        isActive: values.isActive,
      };
      if (values.password && values.password !== "PasswordPlaceholder123") {
        payload.password = values.password;
      }
      await updateMutation.mutateAsync({ id: editing.id, data: payload });
    } else {
      await createMutation.mutateAsync(values);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const columns: ColumnDef<UserDTO, unknown>[] = [
    {
      accessorKey: "name",
      header: "المستخدم",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <UserAvatar
            src={row.original.avatar || "/images/avatar.png"}
            alt={row.original.name}
            fallback={getInitials(row.original.name)}
          />
          <div>
            <p className="font-bold">{row.original.name}</p>
            <p className="text-xs text-muted-foreground" dir="ltr">
              {row.original.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "الدور",
      cell: ({ row }) => (
        <Badge variant="default">
          <ShieldCheck className="h-3 w-3" />
          {ROLE_LABELS[row.original.role] ?? row.original.role}
        </Badge>
      ),
    },
    {
      accessorKey: "phone",
      header: "الهاتف",
      cell: ({ row }) => <span dir="ltr">{row.original.phone || "—"}</span>,
    },
    {
      accessorKey: "isActive",
      header: "الحالة",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "success" : "destructive"}>
          {row.original.isActive ? "نشط" : "موقوف"}
        </Badge>
      ),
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
        title="إدارة المستخدمين والأدوار"
        description="إنشاء وتعديل حسابات الإدارة والمدرسين والموظفين والطلاب وتحديد صلاحياتهم"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة مستخدم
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
        searchPlaceholder="ابحث بالاسم أو البريد..."
        toolbarExtra={
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأدوار</SelectItem>
              {ROLES.map((r) => (
                <SelectItem key={r} value={r}>
                  {ROLE_LABELS[r] ?? r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        exportConfig={{
          filename: "users",
          headers: ["الاسم", "البريد", "الدور", "الهاتف", "الحالة"],
          getRowValues: (u) => [
            u.name,
            u.email,
            u.role,
            u.phone,
            u.isActive ? "نشط" : "موقوف",
          ],
        }}
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "تعديل بيانات المستخدم" : "إضافة مستخدم جديد"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>الاسم الكامل</Label>
                <Input {...form.register("name")} />
              </div>
              <div className="space-y-1.5">
                <Label>البريد الإلكتروني</Label>
                <Input type="email" {...form.register("email")} />
              </div>
              <div className="space-y-1.5">
                <Label>
                  {editing ? "كلمة المرور (اتركها كما هي لعدم التغيير)" : "كلمة المرور"}
                </Label>
                <Input type="password" {...form.register("password")} />
              </div>
              <div className="space-y-1.5">
                <Label>الهاتف</Label>
                <Input type="tel" {...form.register("phone")} />
              </div>
              <div className="space-y-1.5">
                <Label>الدور الوظيفي</Label>
                <Select
                  value={form.watch("role")}
                  onValueChange={(v) =>
                    form.setValue("role", v as AdminCreateUserInput["role"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {ROLE_LABELS[r] ?? r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <Switch
                  checked={form.watch("isActive")}
                  onCheckedChange={(v) => form.setValue("isActive", v)}
                />
                <Label>الحساب مفعل</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">{editing ? "حفظ التعديلات" : "إنشاء المستخدم"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={`هل تريد حذف المستخدم "${deleting?.name}"؟`}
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
