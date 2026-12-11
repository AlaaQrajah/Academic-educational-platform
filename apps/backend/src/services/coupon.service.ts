import type { FilterQuery } from "mongoose";
import type { CouponValidationResultDTO, PaginationQuery } from "@repo/shared";
import { CouponModel } from "@/models";
import { buildSearchFilter, couponRepository } from "@/repositories";
import { AppError } from "@/utils/api-error";
import type { JwtPayload } from "@/utils/crypto";
import { recordAuditLog } from "./audit.service";

export const couponService = {
  async list(query: PaginationQuery & { isActive?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["code", "description"]),
      ...(query.isActive === "true"
        ? { isActive: true }
        : query.isActive === "false"
          ? { isActive: false }
          : {}),
    };
    return couponRepository.findPaginated(filter, query);
  },

  async getById(id: string) {
    const doc = await couponRepository.findById(id);
    if (!doc) throw AppError.notFound("الكوبون غير موجود");
    return doc.toJSON();
  },

  async create(data: Record<string, unknown>, actor?: JwtPayload | null) {
    const payload = {
      ...data,
      code: String(data.code || "").trim().toUpperCase(),
      expiresAt: data.expiresAt ? new Date(String(data.expiresAt)) : null,
    };
    const created = await couponRepository.create(payload);
    await recordAuditLog({
      action: "إنشاء كوبون خصم",
      entityType: "coupon",
      entityId: created.id,
      entityName: created.code,
      actor,
    });
    return created.toJSON();
  },

  async update(id: string, data: Record<string, unknown>, actor?: JwtPayload | null) {
    const payload: Record<string, unknown> = { ...data };
    if (data.code) {
      payload.code = String(data.code).trim().toUpperCase();
    }
    if (data.expiresAt !== undefined) {
      payload.expiresAt = data.expiresAt ? new Date(String(data.expiresAt)) : null;
    }
    const updated = await couponRepository.updateById(id, payload);
    if (!updated) throw AppError.notFound("الكوبون غير موجود");
    await recordAuditLog({
      action: "تحديث كوبون خصم",
      entityType: "coupon",
      entityId: updated.id,
      entityName: updated.code,
      actor,
    });
    return updated.toJSON();
  },

  async remove(id: string, actor?: JwtPayload | null) {
    const deleted = await couponRepository.deleteById(id);
    if (!deleted) throw AppError.notFound("الكوبون غير موجود");
    await recordAuditLog({
      action: "حذف كوبون خصم",
      entityType: "coupon",
      entityId: deleted.id,
      entityName: deleted.code,
      actor,
    });
    return { id: deleted.id };
  },

  async validateCoupon(
    rawCode: string,
    subtotal: number
  ): Promise<CouponValidationResultDTO> {
    const code = rawCode.trim().toUpperCase();
    const coupon = await CouponModel.findOne({ code });

    if (!coupon || !coupon.isActive) {
      throw AppError.badRequest("كوبون الخصم غير موجود أو غير مفعّل");
    }

    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      throw AppError.badRequest("انتهت صلاحية كوبون الخصم");
    }

    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      throw AppError.badRequest("تم استنفاد الحد الأقصى لاستخدام هذا الكوبون");
    }

    if (subtotal < coupon.minOrderAmount) {
      throw AppError.badRequest(
        `الحد الأدنى للطلب لاستخدام هذا الكوبون هو $${coupon.minOrderAmount}`
      );
    }

    let discountAmount =
      coupon.type === "percentage"
        ? (subtotal * coupon.value) / 100
        : coupon.value;

    if (coupon.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
    discountAmount = Number(Math.min(subtotal, Math.max(0, discountAmount)).toFixed(2));
    const finalTotal = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

    return {
      valid: true,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discountAmount,
      finalTotal,
      message:
        coupon.type === "percentage"
          ? `تم تطبيق خصم بنسبة ${coupon.value}% (-$${discountAmount})`
          : `تم تطبيق خصم ثابت بقيمة $${discountAmount}`,
    };
  },

  async incrementUsage(code: string) {
    if (!code) return;
    await CouponModel.updateOne(
      { code: code.trim().toUpperCase() },
      { $inc: { usedCount: 1 } }
    );
  },
};
