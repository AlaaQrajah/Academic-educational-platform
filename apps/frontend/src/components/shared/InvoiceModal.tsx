import { Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { OrderDTO } from "@repo/shared";
import { formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PAYMENT_LABELS: Record<string, string> = {
  card: "بطاقة بنكية",
  cash_on_delivery: "الدفع عند الاستلام",
  bank_transfer: "تحويل بنكي",
};

export function InvoiceModal({
  order,
  open,
  onOpenChange,
}: {
  order: OrderDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className="no-print">
          <DialogTitle>معاينة الفاتورة الضريبية / الإلكترونية</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 rounded-xl border border-border bg-card p-6 text-sm print:border-none print:p-0">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-base font-extrabold text-white">
                CS
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-foreground">
                  منصة CloudSoft Pro
                </h2>
                <p className="text-xs text-muted-foreground">
                  النظام المتكامل للإدارة التعليمية والتجارية
                </p>
              </div>
            </div>
            <div className="text-end">
              <p className="text-xs text-muted-foreground">رقم الفاتورة</p>
              <p className="font-mono text-base font-extrabold text-primary">
                INV-{order.orderNumber}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(order.createdAt).toLocaleDateString("ar-EG", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Customer & Order Meta */}
          <div className="grid grid-cols-1 gap-4 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs font-bold text-muted-foreground">بيانات العميل</p>
              <p className="font-bold">{order.customerName}</p>
              <p className="text-xs text-muted-foreground" dir="ltr">
                {order.customerEmail}
              </p>
              <p className="text-xs text-muted-foreground" dir="ltr">
                {order.customerPhone}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-muted-foreground">تفاصيل الشحن والدفع</p>
              <p className="text-xs">{order.shippingAddress}</p>
              <p className="text-xs">
                طريقة الدفع:{" "}
                <strong>{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</strong>
              </p>
              <div className="pt-1">
                <StatusBadge status={order.status} />
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs font-bold text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 text-start">العنصر</th>
                  <th className="px-4 py-2.5 text-center">الكمية</th>
                  <th className="px-4 py-2.5 text-center">سعر الوحدة</th>
                  <th className="px-4 py-2.5 text-end">الإجمالي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 font-medium">{item.title}</td>
                    <td className="px-4 py-3 text-center">{item.quantity}</td>
                    <td className="px-4 py-3 text-center">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="px-4 py-3 text-end font-bold">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total + QR */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div className="space-y-1">
              {(order.discountAmount ?? 0) > 0 ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    المجموع الفرعي: {formatCurrency(order.subtotalAmount ?? order.totalAmount)}
                  </p>
                  <p className="text-xs font-semibold text-emerald-600">
                    خصم ({order.couponCode || "كوبون"}): -{formatCurrency(order.discountAmount ?? 0)}
                  </p>
                </>
              ) : null}
              <p className="text-base font-bold">المبلغ الإجمالي المستحق</p>
              <p className="text-2xl font-extrabold text-primary">
                {formatCurrency(order.totalAmount)}
              </p>
              {order.paymentStatus ? (
                <p className="text-xs text-muted-foreground">
                  حالة السداد:{" "}
                  <strong>
                    {order.paymentStatus === "paid"
                      ? "مدفوع"
                      : order.paymentStatus === "failed"
                        ? "فشل الدفع"
                        : order.paymentStatus === "refunded"
                          ? "مسترد"
                          : "قيد الانتظار"}
                  </strong>
                  {order.paymentReference ? ` (${order.paymentReference})` : ""}
                </p>
              ) : null}
            </div>
            <div className="flex flex-col items-center gap-1 rounded-xl border border-border bg-white p-2">
              <QRCodeSVG
                value={`CloudSoft-INV-${order.orderNumber}|${order.totalAmount}|${order.customerEmail}`}
                size={76}
              />
              <span className="text-[10px] font-mono text-slate-600">
                INV-{order.orderNumber}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="no-print">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            إغلاق
          </Button>
          <Button type="button" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            طباعة / حفظ كـ PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
