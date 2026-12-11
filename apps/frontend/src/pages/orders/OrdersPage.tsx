import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, FileText, Plus, Trash2 } from "lucide-react";
import { notify } from "@/components/ToastNotification";
import {
  ORDER_STATUSES,
  orderSchema,
  type CreateOrderInput,
  type OrderDTO,
  type OrderStatus,
} from "@repo/shared";
import { api } from "@/lib/axios";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useResourceList,
  useResourceMutations,
} from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { InvoiceModal } from "@/components/shared/InvoiceModal";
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

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "قيد المراجعة",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [details, setDetails] = useState<OrderDTO | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderDTO | null>(null);
  const [deleting, setDeleting] = useState<OrderDTO | null>(null);

  const { data, isLoading } = useResourceList<OrderDTO>("orders", "/orders", {
    page,
    limit: 10,
    search: debouncedSearch,
    status: statusFilter,
  });

  const { createMutation, deleteMutation } = useResourceMutations<
    CreateOrderInput,
    Partial<CreateOrderInput>
  >("orders", "/orders");

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      await api.patch(`/orders/${id}/status`, { status });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
      notify.success("تم تحديث حالة الشحنة");
    },
    onError: () => notify.error("تعذر تحديث حالة الشحنة"),
  });

  const form = useForm<CreateOrderInput>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      shippingAddress: "",
      paymentMethod: "card",
      status: "pending",
      notes: "",
      items: [
        {
          itemType: "product",
          title: "",
          quantity: 1,
          unitPrice: 50,
        },
      ],
    },
  });

  useEffect(() => {
    if (formOpen) {
      form.reset({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        shippingAddress: "",
        paymentMethod: "card",
        status: "pending",
        notes: "",
        items: [{ itemType: "product", title: "", quantity: 1, unitPrice: 50 }],
      });
    }
  }, [formOpen, form]);

  const onSubmit = async (values: CreateOrderInput) => {
    await createMutation.mutateAsync(values);
    setFormOpen(false);
  };

  const columns: ColumnDef<OrderDTO, unknown>[] = [
    {
      accessorKey: "orderNumber",
      header: "رقم الطلب",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-bold text-primary">
          {row.original.orderNumber}
        </span>
      ),
    },
    {
      accessorKey: "customerName",
      header: "العميل",
      cell: ({ row }) => (
        <div>
          <p className="font-bold">{row.original.customerName}</p>
          <p className="text-xs text-muted-foreground" dir="ltr">
            {row.original.customerPhone}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: "الإجمالي والدفع",
      cell: ({ row }) => (
        <div className="space-y-1">
          <span className="font-bold">{formatCurrency(row.original.totalAmount)}</span>
          <div>
            <Badge variant={row.original.paymentStatus === "paid" ? "success" : "secondary"}>
              {row.original.paymentStatus === "paid" ? "مدفوع" : "معلق"}
            </Badge>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "الحالة",
      cell: ({ row }) => (
        <Select
          value={row.original.status}
          onValueChange={(v) =>
            statusMutation.mutate({
              id: row.original.id,
              status: v as OrderStatus,
            })
          }
        >
          <SelectTrigger className="h-8 w-36 text-xs">
            <StatusBadge status={row.original.status} />
          </SelectTrigger>
          <SelectContent>
            {ORDER_STATUSES.map((st) => (
              <SelectItem key={st} value={st}>
                {ORDER_STATUS_LABELS[st]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "التاريخ",
      cell: ({ row }) =>
        new Date(row.original.createdAt).toLocaleDateString("ar-EG", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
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
            onClick={() => setDetails(row.original)}
            title="تفاصيل"
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setInvoiceOrder(row.original)}
            title="معاينة وطباعة الفاتورة"
          >
            <FileText className="h-3.5 w-3.5 text-primary" />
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
        title="إدارة الشحنات والطلبات"
        description="تتبع الطلبات وتحديث حالات الشحن مباشرة من الجدول"
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            إنشاء طلب جديد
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
        searchPlaceholder="ابحث برقم الطلب أو اسم العميل..."
        toolbarExtra={
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الحالات</SelectItem>
              {ORDER_STATUSES.map((st) => (
                <SelectItem key={st} value={st}>
                  {ORDER_STATUS_LABELS[st]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        exportConfig={{
          filename: "orders",
          headers: ["رقم الطلب", "العميل", "الهاتف", "المبلغ", "الحالة"],
          getRowValues: (o) => [
            o.orderNumber,
            o.customerName,
            o.customerPhone,
            o.totalAmount,
            o.status,
          ],
        }}
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إنشاء طلب شحن جديد</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>اسم العميل</Label>
                <Input {...form.register("customerName")} />
              </div>
              <div className="space-y-1.5">
                <Label>البريد الإلكتروني</Label>
                <Input type="email" {...form.register("customerEmail")} />
              </div>
              <div className="space-y-1.5">
                <Label>الهاتف</Label>
                <Input type="tel" {...form.register("customerPhone")} />
              </div>
              <div className="space-y-1.5">
                <Label>طريقة الدفع</Label>
                <Select
                  value={form.watch("paymentMethod")}
                  onValueChange={(v) =>
                    form.setValue("paymentMethod", v as CreateOrderInput["paymentMethod"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="card">بطاقة بنكية</SelectItem>
                    <SelectItem value="cash_on_delivery">الدفع عند الاستلام</SelectItem>
                    <SelectItem value="bank_transfer">تحويل بنكي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>عنوان الشحن</Label>
              <Input {...form.register("shippingAddress")} />
            </div>
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-muted/40 p-3 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-1">
                <Label>اسم العنصر</Label>
                <Input {...form.register("items.0.title")} placeholder="كتاب أو منتج" />
              </div>
              <div className="space-y-1.5">
                <Label>الكمية</Label>
                <Input type="number" {...form.register("items.0.quantity")} />
              </div>
              <div className="space-y-1.5">
                <Label>سعر الوحدة ($)</Label>
                <Input type="number" step="0.01" {...form.register("items.0.unitPrice")} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>ملاحظات</Label>
              <Textarea {...form.register("notes")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">حفظ الطلب</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(details)} onOpenChange={(o) => !o && setDetails(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>تفاصيل الطلب {details?.orderNumber}</DialogTitle>
          </DialogHeader>
          {details ? (
            <div className="space-y-4 text-sm">
              <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-1">
                <p>
                  <strong>العميل:</strong> {details.customerName}
                </p>
                <p>
                  <strong>الهاتف:</strong> <span dir="ltr">{details.customerPhone}</span>
                </p>
                <p>
                  <strong>العنوان:</strong> {details.shippingAddress}
                </p>
              </div>
              <div className="divide-y divide-border rounded-xl border border-border">
                {details.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between px-3 py-2.5">
                    <span>
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-bold">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-extrabold">
                <span>الإجمالي النهائي</span>
                <span className="text-primary">{formatCurrency(details.totalAmount)}</span>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <InvoiceModal
        order={invoiceOrder}
        open={Boolean(invoiceOrder)}
        onOpenChange={(o) => !o && setInvoiceOrder(null)}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={`هل تريد حذف الطلب "${deleting?.orderNumber}"؟`}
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
