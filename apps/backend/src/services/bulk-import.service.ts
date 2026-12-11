import { nanoid } from "nanoid";
import { bookSchema, productSchema, studentSchema } from "@repo/shared";
import { BookModel, CategoryModel, ProductModel, StudentModel } from "@/models";
import { AppError } from "@/utils/api-error";
import { invalidateCachePrefix } from "@/utils/cache";
import type { JwtPayload } from "@/utils/crypto";
import { recordAuditLog } from "./audit.service";

export const bulkImportService = {
  async importRows(
    resource: string,
    rows: Array<Record<string, unknown>>,
    actor: JwtPayload
  ) {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw AppError.badRequest("يرجى إرسال صف واحد على الأقل للاستيراد");
    }
    if (rows.length > 500) {
      throw AppError.badRequest("الحد الأقصى للاستيراد في الدفعة الواحدة 500 صف");
    }

    let defaultCategoryId = "";
    if (resource === "books" || resource === "products") {
      const cat = await CategoryModel.findOne({
        type: resource === "books" ? "book" : "product",
      }).lean();
      if (cat) {
        defaultCategoryId = String(cat._id);
      } else {
        const anyCat = await CategoryModel.findOne().lean();
        defaultCategoryId = anyCat ? String(anyCat._id) : "";
      }
    }

    let importedCount = 0;
    const errors: Array<{ row: number; message: string }> = [];

    for (let i = 0; i < rows.length; i++) {
      const raw = rows[i] ?? {};
      try {
        if (resource === "students") {
          const parsed = studentSchema.parse({
            studentCode: raw.studentCode || raw.code || `STD-${nanoid(5).toUpperCase()}`,
            name: raw.name,
            email: raw.email,
            phone: raw.phone || "0500000000",
            courseName: raw.courseName || "",
            status: raw.status || "active",
            totalPaid: raw.totalPaid ?? 0,
            notes: raw.notes || "مستورد عبر CSV/Excel",
          });
          await StudentModel.create(parsed);
          importedCount++;
        } else if (resource === "books") {
          const parsed = bookSchema.parse({
            title: raw.title,
            author: raw.author,
            isbn: raw.isbn || `ISBN-${nanoid(6).toUpperCase()}`,
            categoryId: raw.categoryId || defaultCategoryId,
            price: raw.price ?? 25,
            stock: raw.stock ?? 10,
            format: raw.format || "both",
            description: raw.description || "",
          });
          await BookModel.create(parsed);
          importedCount++;
        } else if (resource === "products") {
          const parsed = productSchema.parse({
            name: raw.name,
            sku: raw.sku || `SKU-${nanoid(6).toUpperCase()}`,
            categoryId: raw.categoryId || defaultCategoryId,
            price: raw.price ?? 50,
            discountPercent: raw.discountPercent ?? 0,
            stock: raw.stock ?? 15,
            lowStockThreshold: raw.lowStockThreshold ?? 5,
            isAvailable: raw.isAvailable !== "false" && raw.isAvailable !== false,
            description: raw.description || "",
          });
          await ProductModel.create(parsed);
          importedCount++;
        } else {
          throw AppError.badRequest("نوع البيانات غير مدعوم للاستيراد");
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "خطأ في التحقق من بيانات الصف";
        errors.push({ row: i + 1, message });
      }
    }

    await invalidateCachePrefix("dashboard:");
    await recordAuditLog({
      action: `استيراد جماعي (${importedCount} سجل إلى ${resource})`,
      entityType: resource,
      entityName: `${importedCount} / ${rows.length}`,
      actor,
    });

    return {
      importedCount,
      failedCount: errors.length,
      errors: errors.slice(0, 20),
    };
  },
};
