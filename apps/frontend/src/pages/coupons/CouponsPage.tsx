import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Edit, Plus, TicketPercent, Trash2 } from "lucide-react";
import {
  couponSchema,
  type CouponDTO,
  type CreateCouponInput,
} from "@repo/shared";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency } from "@/lib/utils";
import {
  useResourceList,
  useResourceMutations,
} from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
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

export default function CouponsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CouponDTO | null>(null);
  const [deleting, setDeleting] = useState<CouponDTO | null>(null);

  const { data, isLoading } = useResourceList<CouponDTO>("coupons", "/coupons", {
    page,
    limit: 10,
    search: debouncedSearch,
  });

  const { createMutation, updateMutation, deleteMutation } = useResourceMutations<
    CreateCouponInput,
    Partial<CreateCouponInput>
  >("coupons", "/coupons");

  const form = useForm<CreateCouponInput>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: "",
      description: "",
      type: "percentage",
      value: 15,
      minOrderAmount: 0,
      maxDiscount: 0,
      usageLimit: 100,
      usedCount: 0,
      expiresAt: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (editing) {
      form.reset({
        code: editing.code,
        description: editing.description,
        type: editing.type,
        value: editing.value,
        minOrderAmount: editing.minOrderAmount,
        maxDiscount: editing.maxDiscount,
        usageLimit: editing.usageLimit,
        usedCount: editing.usedCount,
        expiresAt: editing.expiresAt
          ? new Date(editing.expiresAt).toISOString().slice(0, 10)
          : "",
        isActive: editing.isActive,
      });
    } else {
      form.reset({
        code: "",
        description: "",
        type: "percentage",
        value: 15,
        minOrderAmount: 0,
        maxDiscount: 0,
        usageLimit: 100,
        usedCount: 0,
        expiresAt: "",
        isActive: true,
      });
    }
  }, [editing, form, formOpen]);

  const onSubmit = async (values: CreateCouponInput) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const columns: ColumnDef<CouponDTO, unknown>[] = [
    {
      accessorKey: "code",
      header: "الكود",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <TicketPercent className="h-4 w-4 text-primary" />
          <span className="font-mono font-extrabold text-primary">
            {row.original.code}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "value",
      header: "قيمة الخصم",
      cell: ({ row }) =>
        row.original.type === "percentage"
          ? `${row.original.value}%`
          : formatCurrency(row.original.value),
    },
    {
      accessorKey: "minOrderAmount",
      header: "الحد الأدنى",
      cell: ({ row }) =>
        row.original.minOrderAmount > 0
          ? formatCurrency(row.original.minOrderAmount)
          : "بدون حد",
    },
    {
      id: "usage",
      header: "الاستخدام",
      cell: ({ row }) => (
        <span className="text-xs font-semibold">
          {row.original.usedCount} /{" "}
          {row.original.usageLimit > 0 ? row.original.usageLimit : "∞"}
        </span>
      ),
    },
    {
      accessorKey: "isActive",
      header: "الحالة",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "success" : "secondary"}>
          {row.original.isActive ? "مفعّل" : "معطل"}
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
        title="إدارة كوبونات الخصم"
        description="إنشاء وإدارة أكواد الخصم الترويجية ونسب الاستهلاك في المتجر"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة كوبون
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
        searchPlaceholder="ابحث برمز الكوبون..."
        exportConfig={{
          filename: "coupons",
          headers: ["الكود", "النوع", "القيمة", "الاستخدام", "الحالة"],
          getRowValues: (c) => [
            c.code,
            c.type,
            c.value,
            c.usedCount,
            c.isActive ? "active" : "inactive",
          ],
        }}
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل الكوبون" : "إنشاء كوبون خصم"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>رمز الكوبون</Label>
                <Input dir="ltr" placeholder="WELCOME20" {...form.register("code")} />
              </div>
              <div className="space-y-1.5">
                <Label>نوع الخصم</Label>
                <Select
                  value={form.watch("type")}
                  onValueChange={(v) =>
                    form.setValue("type", v as CreateCouponInput["type"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">نسبة مئوية (%)</SelectItem>
                    <SelectItem value="fixed">مبلغ ثابت ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>القيمة</Label>
                <Input type="number" step="0.01" {...form.register("value")} />
              </div>
              <div className="space-y-1.5">
                <Label>الحد الأدنى للطلب ($)</Label>
                <Input type="number" step="0.01" {...form.register("minOrderAmount")} />
              </div>
              <div className="space-y-1.5">
                <Label>أقصى قيمة للخصم ($)</Label>
                <Input type="number" step="0.01" {...form.register("maxDiscount")} />
              </div>
              <div className="space-y-1.5">
                <Label>حد مرات الاستخدام (0 = مفتوح)</Label>
                <Input type="number" {...form.register("usageLimit")} />
              </div>
              <div className="space-y-1.5">
                <Label>تاريخ الانتهاء (اختياري)</Label>
                <Input type="date" {...form.register("expiresAt")} />
              </div>
              <div className="flex items-end gap-2 pb-1">
                <Switch
                  checked={form.watch("isActive")}
                  onCheckedChange={(v) => form.setValue("isActive", v)}
                />
                <Label>الكوبون مفعّل</Label>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>الوصف</Label>
              <Input {...form.register("description")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">{editing ? "حفظ" : "إنشاء الكوبون"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={`هل تريد حذف كوبون الخصم "${deleting?.code}"؟`}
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
