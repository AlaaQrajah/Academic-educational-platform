import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notify } from "@/components/ToastNotification";
import {
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  TicketPercent,
  Trash2,
} from "lucide-react";
import type { CouponValidationResultDTO, ProductDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { useCartStore } from "@/stores/cart.store";
import { useResourceList } from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/textarea";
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

export default function StudentStorePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [cartOpen, setCartOpen] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "card" | "cash_on_delivery" | "bank_transfer"
  >("card");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] =
    useState<CouponValidationResultDTO | null>(null);

  const { items, addItem, updateQuantity, removeItem, clearCart } =
    useCartStore();

  const { data, isLoading } = useResourceList<ProductDTO>(
    "products",
    "/products",
    {
      page: 1,
      limit: 50,
      search: debouncedSearch,
    }
  );

  const cartTotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const finalTotal = Math.max(0, cartTotal - discountAmount);
  const products = (data?.data ?? []).filter((p) => p.isAvailable);

  const applyCouponMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<{ data: CouponValidationResultDTO }>(
        "/student-portal/coupons/validate",
        {
          code: couponCode.trim(),
          subtotal: cartTotal,
        }
      );
      return res.data.data;
    },
    onSuccess: (res) => {
      setAppliedCoupon(res);
      notify.success(res.message);
    },
    onError: (err: unknown) => {
      setAppliedCoupon(null);
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "كوبون الخصم غير صالح";
      notify.error(msg);
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<{ data: { id: string } }>("/student-portal/orders", {
        shippingAddress,
        paymentMethod,
        couponCode: appliedCoupon?.code ?? "",
        notes,
        items: items.map((i) => ({
          itemType: i.itemType,
          itemId: i.itemId,
          quantity: i.quantity,
        })),
      });
      const orderId = res.data.data.id;
      if (paymentMethod === "card") {
        const payRes = await api.post<{ data: { checkoutUrl: string } }>(
          "/payments/checkout",
          { orderId }
        );
        return { orderId, checkoutUrl: payRes.data.data.checkoutUrl };
      }
      return { orderId, checkoutUrl: null };
    },
    onSuccess: async (res) => {
      clearCart();
      setCartOpen(false);
      setShippingAddress("");
      setNotes("");
      setCouponCode("");
      setAppliedCoupon(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["student-portal"] }),
        queryClient.invalidateQueries({ queryKey: ["products"] }),
        queryClient.invalidateQueries({ queryKey: ["books"] }),
      ]);
      if (res.checkoutUrl) {
        if (res.checkoutUrl.startsWith("http")) {
          window.location.href = res.checkoutUrl;
        } else {
          navigate(res.checkoutUrl);
        }
        return;
      }
      notify.success("تم إرسال طلبك بنجاح! يمكنك متابعته في صفحة طلباتي.");
      navigate("/student/orders");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "تعذر إتمام الطلب، تأكد من العنوان والمخزون";
      notify.error(msg);
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="متجر المستلزمات والمنتجات"
        description="اطلب الأجهزة والقرطاسية واللوازم التعليمية مباشرة من حسابك"
        actions={
          <Button onClick={() => setCartOpen(true)}>
            <ShoppingCart className="h-4 w-4" />
            سلة المشتريات ({cartCount})
          </Button>
        }
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن منتج..."
          className="ps-9"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState title="لا توجد منتجات متاحة حالياً" />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} className="flex flex-col justify-between">
              <CardContent className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <Badge variant="secondary">
                      {product.categoryName || "متجر"}
                    </Badge>
                    {product.discountPercent > 0 ? (
                      <Badge variant="success">خصم {product.discountPercent}%</Badge>
                    ) : null}
                  </div>

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="mb-3 h-32 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
                      <Package className="h-6 w-6" />
                    </div>
                  )}

                  <h3 className="font-bold text-foreground">{product.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {product.description}
                  </p>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-primary">
                      {formatCurrency(product.finalPrice)}
                    </span>
                    {product.discountPercent > 0 ? (
                      <span className="text-xs line-through text-muted-foreground">
                        {formatCurrency(product.price)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  className="mt-4 w-full"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    addItem({
                      itemType: "product",
                      itemId: product.id,
                      title: product.name,
                      unitPrice: product.finalPrice,
                      image: product.image,
                    });
                    notify.success(`تمت إضافة "${product.name}" إلى السلة`);
                  }}
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  {product.stock > 0 ? "إضافة إلى السلة" : "نفذت الكمية"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Shopping Cart & Checkout Dialog */}
      <Dialog open={cartOpen} onOpenChange={setCartOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>سلة المشتريات وإتمام الطلب</DialogTitle>
          </DialogHeader>

          {items.length === 0 ? (
            <EmptyState
              title="السلة فارغة"
              description="أضف كتباً أو منتجات إلى السلة لتتمكن من إرسال الطلب."
            />
          ) : (
            <div className="space-y-4">
              <div className="max-h-56 divide-y divide-border overflow-y-auto rounded-xl border border-border">
                {items.map((item) => (
                  <div
                    key={`${item.itemType}-${item.itemId}`}
                    className="flex items-center justify-between gap-3 p-3 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          updateQuantity(item.itemId, item.quantity - 1)
                        }
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center font-bold">
                        {item.quantity}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          updateQuantity(item.itemId, item.quantity + 1)
                        }
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-rose-600"
                        onClick={() => removeItem(item.itemId)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="shipAddr">عنوان التوصيل</Label>
                  <Input
                    id="shipAddr"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="المدينة، الحي، الشارع..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>طريقة الدفع</Label>
                  <Select
                    value={paymentMethod}
                    onValueChange={(v) =>
                      setPaymentMethod(
                        v as "card" | "cash_on_delivery" | "bank_transfer"
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="card">بطاقة بنكية</SelectItem>
                      <SelectItem value="cash_on_delivery">
                        الدفع عند الاستلام
                      </SelectItem>
                      <SelectItem value="bank_transfer">تحويل بنكي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="couponInput">كوبون الخصم (مثال: WELCOME20)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="couponInput"
                      dir="ltr"
                      value={couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value.toUpperCase());
                        setAppliedCoupon(null);
                      }}
                      placeholder="WELCOME20"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!couponCode.trim() || applyCouponMutation.isPending}
                      onClick={() => applyCouponMutation.mutate()}
                    >
                      <TicketPercent className="h-4 w-4 text-primary" />
                      تطبيق
                    </Button>
                  </div>
                  {appliedCoupon ? (
                    <p className="text-xs font-semibold text-emerald-600">
                      {appliedCoupon.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="shipNotes">ملاحظات إضافية</Label>
                  <Textarea
                    id="shipNotes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="أي تفاصيل إضافية للتوصيل..."
                  />
                </div>
              </div>

              <div className="space-y-1.5 rounded-xl bg-muted/50 px-4 py-3 text-sm">
                {discountAmount > 0 ? (
                  <>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>المجموع الفرعي</span>
                      <span>{formatCurrency(cartTotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-semibold text-emerald-600">
                      <span>الخصم ({appliedCoupon?.code})</span>
                      <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                  </>
                ) : null}
                <div className="flex items-center justify-between text-base font-extrabold">
                  <span>الإجمالي النهائي</span>
                  <span className="text-primary">{formatCurrency(finalTotal)}</span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCartOpen(false)}
                >
                  متابعة التسوق
                </Button>
                <Button
                  type="button"
                  disabled={
                    checkoutMutation.isPending || shippingAddress.trim().length < 5
                  }
                  onClick={() => checkoutMutation.mutate()}
                >
                  {checkoutMutation.isPending ? "جاري الإرسال..." : "تأكيد وإرسال الطلب"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
