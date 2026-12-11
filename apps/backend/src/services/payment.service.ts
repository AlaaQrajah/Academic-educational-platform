import { nanoid } from "nanoid";
import Stripe from "stripe";
import { env } from "@/config/env";
import { NotificationModel, OrderModel } from "@/models";
import { AppError } from "@/utils/api-error";
import { invalidateCachePrefix } from "@/utils/cache";
import type { JwtPayload } from "@/utils/crypto";
import { recordAuditLog } from "./audit.service";

export const paymentService = {
  async createCheckoutSession(orderId: string, user: JwtPayload, originUrl?: string) {
    const order = await OrderModel.findById(orderId);
    if (!order) throw AppError.notFound("الطلب غير موجود");
    if (order.paymentStatus === "paid") {
      throw AppError.badRequest("تم دفع قيمة هذا الطلب مسبقاً");
    }

    const baseFrontend = (originUrl || env.FRONTEND_URL || "http://localhost:5173").replace(
      /\/$/,
      ""
    );
    const reference = order.paymentReference || `PAY-${nanoid(8).toUpperCase()}`;

    if (env.STRIPE_SECRET_KEY) {
      const stripe = new Stripe(env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: order.customerEmail,
        metadata: {
          orderId: order.id,
          orderNumber: order.orderNumber,
        },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: Math.max(50, Math.round(order.totalAmount * 100)),
              product_data: {
                name: `طلب CloudSoft Pro (${order.orderNumber})`,
                description: order.items.map((i) => `${i.title} × ${i.quantity}`).join("، "),
              },
            },
          },
        ],
        success_url: `${baseFrontend}/payment/sandbox?orderId=${order.id}&ref=${reference}&status=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseFrontend}/payment/sandbox?orderId=${order.id}&ref=${reference}&status=cancelled`,
      });

      order.paymentReference = session.id;
      await order.save();

      return {
        provider: "stripe" as const,
        checkoutUrl: session.url ?? `${baseFrontend}/payment/sandbox?orderId=${order.id}`,
        reference: session.id,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
      };
    }

    order.paymentReference = reference;
    await order.save();

    return {
      provider: "sandbox" as const,
      checkoutUrl: `${baseFrontend}/payment/sandbox?orderId=${order.id}&ref=${reference}`,
      reference,
      orderNumber: order.orderNumber,
      amount: order.totalAmount,
      actorEmail: user.email,
    };
  },

  async confirmPayment(
    orderId: string,
    reference: string,
    outcome: "paid" | "failed",
    actor?: JwtPayload | null
  ) {
    const order = await OrderModel.findById(orderId);
    if (!order) throw AppError.notFound("الطلب غير موجود");

    order.paymentReference = reference || order.paymentReference || `PAY-${nanoid(8).toUpperCase()}`;
    order.paymentStatus = outcome;
    if (outcome === "paid" && order.status === "pending") {
      order.status = "processing";
    }
    await order.save();

    await NotificationModel.create({
      title: outcome === "paid" ? `تم تأكيد الدفع للطلب ${order.orderNumber}` : `فشل الدفع للطلب ${order.orderNumber}`,
      message:
        outcome === "paid"
          ? `تم سداد مبلغ $${order.totalAmount} بنجاح (مرجع: ${order.paymentReference})`
          : `لم تكتمل عملية الدفع للطلب ${order.orderNumber}`,
      type: outcome === "paid" ? "success" : "error",
      channel: "system",
      isRead: false,
      link: actor?.role === "student" ? "/student/orders" : "/orders",
    });

    await invalidateCachePrefix("dashboard:");
    await recordAuditLog({
      action: outcome === "paid" ? "تأكيد سداد طلب إلكتروني" : "فشل سداد طلب إلكتروني",
      entityType: "order",
      entityId: order.id,
      entityName: order.orderNumber,
      actor,
    });

    return order.toJSON();
  },

  async handleStripeWebhook(rawBody: string, signature: string | null) {
    if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET || !signature) {
      throw AppError.badRequest("بيانات التحقق من Webhook غير مكتملة");
    }
    const stripe = new Stripe(env.STRIPE_SECRET_KEY);
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;
      if (orderId) {
        await this.confirmPayment(orderId, session.id, "paid");
      }
    }

    return { received: true, type: event.type };
  },
};
