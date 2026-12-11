import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, CreditCard, Eye, FileText, PackageCheck, Truck } from "lucide-react";
import type { OrderDTO, OrderStatus } from "@repo/shared";
import { api } from "@/lib/axios";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { notify } from "@/components/ToastNotification";
import { useResourceList } from "@/features/shared/use-crud-resource";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { InvoiceModal } from "@/components/shared/InvoiceModal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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

const STEPS: Array<{ key: OrderStatus; label: string }> = [
  { key: "pending", label: "قيد المراجعة" },
  { key: "processing", label: "قيد التجهيز" },
  { key: "shipped", label: "تم الشحن" },
  { key: "delivered", label: "تم التسليم" },
];

export default function StudentOrdersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 300);
  const [details, setDetails] = useState<OrderDTO | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderDTO | null>(null);

  const { data, isLoading } = useResourceList<OrderDTO>(
    "student-orders",
    "/student-portal/orders",
    {
      page,
      limit: 10,
      search: debouncedSearch,
      status: statusFilter,
    }
  );

  const payMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const res = await api.post<{ data: { checkoutUrl: string } }>(
        "/payments/checkout",
        { orderId }
      );
      return res.data.data.checkoutUrl;
    },
    onSuccess: (url) => {
      window.location.href = url;
    },
    onError: () => notify.error("تعذر بدء جلسة الدفع الإلكتروني"),
  });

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
      id: "summary",
      header: "العناصر",
      cell: ({ row }) => (
        <div>
          <p className="font-semibold">{row.original.items[0]?.title || "طلب"}</p>
          {row.original.items.length > 1 ? (
            <p className="text-xs text-muted-foreground">
              +{row.original.items.length - 1} عناصر أخرى
            </p>
          ) : null}
        </div>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: "الإجمالي",
      cell: ({ row }) => (
        <span className="font-bold">{formatCurrency(row.original.totalAmount)}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "حالة الشحنة",
      cell: ({ row }) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={row.original.status} />
          <Badge variant={row.original.paymentStatus === "paid" ? "success" : "secondary"}>
            {row.original.paymentStatus === "paid" ? "مدفوع" : "سداد معلق"}
          </Badge>
        </div>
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
          >
            <Eye className="h-3.5 w-3.5" />
            تتبع
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setInvoiceOrder(row.original)}
          >
            <FileText className="h-3.5 w-3.5 text-primary" />
            الفاتورة
          </Button>
          {row.original.paymentMethod === "card" &&
          row.original.paymentStatus !== "paid" &&
          row.original.status !== "cancelled" ? (
            <Button
              type="button"
              size="sm"
              disabled={payMutation.isPending}
              onClick={() => payMutation.mutate(row.original.id)}
            >
              <CreditCard className="h-3.5 w-3.5" />
              ادفع الآن
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  const activeStepIdx = details
    ? STEPS.findIndex((s) => s.key === details.status)
    : -1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="طلباتي وشحناتي"
        description="متابعة حالة طلبات الدورات والكتب والمنتجات الخاصة بك"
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
        searchPlaceholder="ابحث برقم الطلب أو العنوان..."
        toolbarExtra={
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="pending">قيد المراجعة</SelectItem>
              <SelectItem value="processing">قيد التجهيز</SelectItem>
              <SelectItem value="shipped">تم الشحن</SelectItem>
              <SelectItem value="delivered">تم التسليم</SelectItem>
              <SelectItem value="cancelled">ملغي</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <InvoiceModal
        order={invoiceOrder}
        open={Boolean(invoiceOrder)}
        onOpenChange={(o) => !o && setInvoiceOrder(null)}
      />

      <Dialog open={Boolean(details)} onOpenChange={(o) => !o && setDetails(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              تتبع الطلب {details?.orderNumber}
            </DialogTitle>
          </DialogHeader>
          {details ? (
            <div className="space-y-5 text-sm">
              {details.status !== "cancelled" ? (
                <div className="grid grid-cols-4 gap-2 rounded-xl border border-border bg-muted/30 p-3 text-center">
                  {STEPS.map((step, idx) => {
                    const reached = activeStepIdx >= idx;
                    return (
                      <div key={step.key} className="flex flex-col items-center gap-1">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${
                            reached
                              ? "bg-primary text-white"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {idx === STEPS.length - 1 ? (
                            <PackageCheck className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </div>
                        <span
                          className={`text-[11px] font-semibold ${
                            reached ? "text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl bg-rose-500/10 p-3 text-center font-bold text-rose-600">
                  تم إلغاء هذا الطلب
                </div>
              )}

              <div className="space-y-1 rounded-xl border border-border p-3">
                <p>
                  <strong>عنوان التوصيل:</strong> {details.shippingAddress}
                </p>
                {details.notes ? (
                  <p className="text-muted-foreground">
                    <strong>ملاحظات:</strong> {details.notes}
                  </p>
                ) : null}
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
                <span>الإجمالي المدفوع</span>
                <span className="text-primary">{formatCurrency(details.totalAmount)}</span>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
