import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, CreditCard, Lock, XCircle } from "lucide-react";
import { api } from "@/lib/axios";
import { useAuthStore } from "@/stores/auth.store";
import { notify } from "@/components/ToastNotification";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PaymentSandboxPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const role = useAuthStore((s) => s.user?.role);

  const orderId = params.get("orderId") ?? "";
  const reference = params.get("ref") ?? "";
  const stripeStatus = params.get("status");
  const [doneStatus, setDoneStatus] = useState<"paid" | "failed" | null>(null);

  const confirmMutation = useMutation({
    mutationFn: async (outcome: "paid" | "failed") => {
      await api.post("/payments/confirm", {
        orderId,
        reference,
        outcome,
      });
      return outcome;
    },
    onSuccess: async (outcome) => {
      setDoneStatus(outcome);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["student-orders"] }),
        queryClient.invalidateQueries({ queryKey: ["student-portal"] }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
      if (outcome === "paid") {
        notify.success("تم تأكيد الدفع الإلكتروني بنجاح!");
      } else {
        notify.error("تم إلغاء عملية الدفع");
      }
    },
    onError: () => notify.error("تعذر تأكيد حالة الدفع"),
  });

  useEffect(() => {
    if (orderId && stripeStatus === "success" && !doneStatus && !confirmMutation.isPending) {
      confirmMutation.mutate("paid");
    } else if (
      orderId &&
      stripeStatus === "cancelled" &&
      !doneStatus &&
      !confirmMutation.isPending
    ) {
      confirmMutation.mutate("failed");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, stripeStatus]);

  const targetOrdersPath = role === "student" ? "/student/orders" : "/orders";

  return (
    <div className="flex min-h-[75vh] items-center justify-center p-4">
      <Card className="w-full max-w-md border-primary/20 shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CreditCard className="h-7 w-7" />
          </div>
          <CardTitle className="text-xl font-extrabold">
            بوابة الدفع الإلكتروني الآمنة
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            CloudSoft Pay • مرجع العملية: <span dir="ltr">{reference || orderId}</span>
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {doneStatus === "paid" ? (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <p className="font-bold text-emerald-700 dark:text-emerald-300">
                تمت عملية الدفع بنجاح وتحديث حالة طلبك!
              </p>
              <Button className="w-full" onClick={() => navigate(targetOrdersPath)}>
                الذهاب إلى صفحة الطلبات
              </Button>
            </div>
          ) : doneStatus === "failed" ? (
            <div className="space-y-4 text-center">
              <XCircle className="mx-auto h-12 w-12 text-rose-600" />
              <p className="font-bold text-rose-600">لم تكتمل عملية الدفع</p>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate(targetOrdersPath)}
              >
                العودة للطلبات
              </Button>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
                <div className="mb-1 flex items-center gap-1.5 font-bold text-foreground">
                  <Lock className="h-3.5 w-3.5 text-emerald-600" />
                  معاملة مشفرة (Stripe / Sandbox)
                </div>
                يمكنك تأكيد السداد التجريبي الآن لإكمال الطلب وتحديث الفاتورة تلقائياً.
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  className="w-full"
                  disabled={!orderId || confirmMutation.isPending}
                  onClick={() => confirmMutation.mutate("paid")}
                >
                  {confirmMutation.isPending ? "جاري التأكيد..." : "تأكيد الدفع بنجاح"}
                </Button>
                <Button
                  variant="outline"
                  className="w-full text-rose-600"
                  disabled={!orderId || confirmMutation.isPending}
                  onClick={() => confirmMutation.mutate("failed")}
                >
                  إلغاء العملية
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
