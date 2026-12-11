import type { FilterQuery, PopulateOptions } from "mongoose";
import slugify from "slugify";
import { nanoid } from "nanoid";
import type { OrderItemInput, PaginationQuery } from "@repo/shared";
import {
  BookModel,
  CategoryModel,
  CourseModel,
  OrderModel,
  ProductModel,
  SettingsModel,
  StudentModel,
  TeacherModel,
} from "@/models";
import {
  bookRepository,
  buildSearchFilter,
  categoryRepository,
  courseRepository,
  notificationRepository,
  orderRepository,
  productRepository,
  studentRepository,
  teacherRepository,
} from "@/repositories";
import { AppError } from "@/utils/api-error";
import { invalidateCachePrefix } from "@/utils/cache";
import type { JwtPayload } from "@/utils/crypto";
import { recordAuditLog } from "./audit.service";

function normalizeQuizPayload(quiz: unknown) {
  if (!quiz || typeof quiz !== "object") return undefined;
  const q = quiz as Record<string, unknown>;
  const questions = Array.isArray(q.questions)
    ? (q.questions as Array<Record<string, unknown>>).map((item) => ({
        id: String(item.id || `q-${nanoid(6)}`),
        question: String(item.question || ""),
        options: Array.isArray(item.options) ? item.options.map(String) : [],
        correctIndex: Number(item.correctIndex || 0),
        explanation: String(item.explanation || ""),
      }))
    : [];
  return {
    title: String(q.title || "اختبار إتمام الدورة"),
    passingScore: Number(q.passingScore || 70),
    isRequiredForCertificate: Boolean(q.isRequiredForCertificate),
    questions,
  };
}

export const studentService = {
  async list(query: PaginationQuery & { status?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["name", "email", "phone", "studentCode", "courseName"]),
      ...(query.status && query.status !== "all" ? { status: query.status } : {}),
    };
    return studentRepository.findPaginated(filter, query);
  },
  async getById(id: string) {
    const doc = await studentRepository.findById(id);
    if (!doc) throw AppError.notFound("الطالب غير موجود");
    return doc.toJSON();
  },
  async create(data: Record<string, unknown>, actor?: JwtPayload | null) {
    if (data.courseId && !data.courseName) {
      const course = await CourseModel.findById(data.courseId).lean();
      if (course) data.courseName = course.title;
    }
    const created = await studentRepository.create(data);
    await recordAuditLog({
      action: "إضافة طالب جديد",
      entityType: "student",
      entityId: created.id,
      entityName: created.name,
      actor,
    });
    return created.toJSON();
  },
  async update(id: string, data: Record<string, unknown>, actor?: JwtPayload | null) {
    if (data.courseId) {
      const course = await CourseModel.findById(data.courseId).lean();
      if (course) data.courseName = course.title;
    }
    const updated = await studentRepository.updateById(id, data);
    if (!updated) throw AppError.notFound("الطالب غير موجود");
    await recordAuditLog({
      action: "تحديث بيانات طالب",
      entityType: "student",
      entityId: updated.id,
      entityName: updated.name,
      actor,
    });
    return updated.toJSON();
  },
  async remove(id: string, actor?: JwtPayload | null) {
    const deleted = await studentRepository.deleteById(id);
    if (!deleted) throw AppError.notFound("الطالب غير موجود");
    await recordAuditLog({
      action: "حذف طالب",
      entityType: "student",
      entityId: deleted.id,
      entityName: deleted.name,
      actor,
    });
    return { id: deleted.id };
  },
  async bulkRemove(ids: string[], actor?: JwtPayload | null) {
    const count = await studentRepository.deleteManyByIds(ids);
    await recordAuditLog({
      action: `حذف جماعي (${count} طلاب)`,
      entityType: "student",
      entityName: `${count} طلاب`,
      actor,
    });
    return { deletedCount: count };
  },
};

export const teacherService = {
  async list(query: PaginationQuery & { status?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["name", "email", "phone", "specialization"]),
      ...(query.status && query.status !== "all" ? { status: query.status } : {}),
    };
    return teacherRepository.findPaginated(filter, query);
  },
  async getById(id: string) {
    const doc = await teacherRepository.findById(id);
    if (!doc) throw AppError.notFound("المدرس غير موجود");
    return doc.toJSON();
  },
  async create(data: Record<string, unknown>, actor?: JwtPayload | null) {
    const created = await teacherRepository.create(data);
    await recordAuditLog({
      action: "إضافة مدرس جديد",
      entityType: "teacher",
      entityId: created.id,
      entityName: created.name,
      actor,
    });
    return created.toJSON();
  },
  async update(id: string, data: Record<string, unknown>, actor?: JwtPayload | null) {
    const updated = await teacherRepository.updateById(id, data);
    if (!updated) throw AppError.notFound("المدرس غير موجود");
    await recordAuditLog({
      action: "تحديث بيانات مدرس",
      entityType: "teacher",
      entityId: updated.id,
      entityName: updated.name,
      actor,
    });
    return updated.toJSON();
  },
  async remove(id: string, actor?: JwtPayload | null) {
    const deleted = await teacherRepository.deleteById(id);
    if (!deleted) throw AppError.notFound("المدرس غير موجود");
    await recordAuditLog({
      action: "حذف مدرس",
      entityType: "teacher",
      entityId: deleted.id,
      entityName: deleted.name,
      actor,
    });
    return { id: deleted.id };
  },
};

const coursePopulate: PopulateOptions[] = [
  { path: "teacherId", select: "name" },
  { path: "categoryId", select: "name" },
];

function mapPopulatedCourse(raw: Record<string, unknown>) {
  const teacher = raw.teacherId as { _id?: string; id?: string; name?: string } | string | undefined;
  const category = raw.categoryId as { _id?: string; id?: string; name?: string } | string | undefined;
  return {
    ...raw,
    teacherId:
      typeof teacher === "object" && teacher !== null ? String(teacher.id ?? teacher._id ?? "") : String(teacher ?? ""),
    teacherName: typeof teacher === "object" && teacher !== null ? teacher.name ?? "" : "",
    categoryId:
      typeof category === "object" && category !== null ? String(category.id ?? category._id ?? "") : String(category ?? ""),
    categoryName: typeof category === "object" && category !== null ? category.name ?? "" : "",
  };
}

export const courseService = {
  async list(query: PaginationQuery & { status?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["title", "description"]),
      ...(query.status && query.status !== "all" ? { status: query.status } : {}),
    };
    const res = await courseRepository.findPaginated(filter, query, coursePopulate);
    return {
      docs: res.docs.map((d) => mapPopulatedCourse(d as Record<string, unknown>)),
      meta: res.meta,
    };
  },
  async getById(id: string) {
    const doc = await courseRepository.findById(id, coursePopulate);
    if (!doc) throw AppError.notFound("الدورة غير موجودة");
    return mapPopulatedCourse(doc.toJSON() as Record<string, unknown>);
  },
  async create(data: Record<string, unknown>, actor?: JwtPayload | null) {
    if (Array.isArray(data.lessons)) {
      data.lessons = (data.lessons as Array<Record<string, unknown>>).map((l, idx) => ({
        id: String(l.id || `les-${nanoid(6)}`),
        title: String(l.title || ""),
        durationMinutes: Number(l.durationMinutes || 15),
        videoUrl: String(l.videoUrl || ""),
        content: String(l.content || ""),
        order: Number(l.order || idx + 1),
      }));
    }
    if (data.quiz) {
      data.quiz = normalizeQuizPayload(data.quiz);
    }
    const created = await courseRepository.create(data);
    await invalidateCachePrefix("dashboard:");
    if (data.teacherId) {
      await TeacherModel.findByIdAndUpdate(data.teacherId, { $inc: { coursesCount: 1 } });
    }
    await recordAuditLog({
      action: "إضافة دورة تدريبية",
      entityType: "course",
      entityId: created.id,
      entityName: created.title,
      actor,
    });
    return this.getById(created.id);
  },
  async update(id: string, data: Record<string, unknown>, actor?: JwtPayload | null) {
    if (Array.isArray(data.lessons)) {
      data.lessons = (data.lessons as Array<Record<string, unknown>>).map((l, idx) => ({
        id: String(l.id || `les-${nanoid(6)}`),
        title: String(l.title || ""),
        durationMinutes: Number(l.durationMinutes || 15),
        videoUrl: String(l.videoUrl || ""),
        content: String(l.content || ""),
        order: Number(l.order || idx + 1),
      }));
    }
    if (data.quiz) {
      data.quiz = normalizeQuizPayload(data.quiz);
    }
    const updated = await courseRepository.updateById(id, data);
    await invalidateCachePrefix("dashboard:");
    if (!updated) throw AppError.notFound("الدورة غير موجودة");
    await recordAuditLog({
      action: "تحديث دورة تدريبية",
      entityType: "course",
      entityId: updated.id,
      entityName: updated.title,
      actor,
    });
    return this.getById(updated.id);
  },
  async remove(id: string, actor?: JwtPayload | null) {
    const deleted = await courseRepository.deleteById(id);
    if (!deleted) throw AppError.notFound("الدورة غير موجودة");
    await recordAuditLog({
      action: "حذف دورة تدريبية",
      entityType: "course",
      entityId: deleted.id,
      entityName: deleted.title,
      actor,
    });
    return { id: deleted.id };
  },
};

function mapCategoryPopulated(raw: Record<string, unknown>) {
  const category = raw.categoryId as { _id?: string; id?: string; name?: string } | string | undefined;
  return {
    ...raw,
    categoryId:
      typeof category === "object" && category !== null ? String(category.id ?? category._id ?? "") : String(category ?? ""),
    categoryName: typeof category === "object" && category !== null ? category.name ?? "" : "",
  };
}

export const bookService = {
  async list(query: PaginationQuery & { format?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["title", "author", "isbn"]),
      ...(query.format && query.format !== "all" ? { format: query.format } : {}),
    };
    const res = await bookRepository.findPaginated(filter, query, {
      path: "categoryId",
      select: "name",
    });
    return {
      docs: res.docs.map((d) => mapCategoryPopulated(d as Record<string, unknown>)),
      meta: res.meta,
    };
  },
  async getById(id: string) {
    const doc = await bookRepository.findById(id, { path: "categoryId", select: "name" });
    if (!doc) throw AppError.notFound("الكتاب غير موجود");
    return mapCategoryPopulated(doc.toJSON() as Record<string, unknown>);
  },
  async create(data: Record<string, unknown>, actor?: JwtPayload | null) {
    const created = await bookRepository.create(data);
    await recordAuditLog({
      action: "إضافة كتاب دراسي",
      entityType: "book",
      entityId: created.id,
      entityName: created.title,
      actor,
    });
    return this.getById(created.id);
  },
  async update(id: string, data: Record<string, unknown>, actor?: JwtPayload | null) {
    const updated = await bookRepository.updateById(id, data);
    if (!updated) throw AppError.notFound("الكتاب غير موجود");
    await recordAuditLog({
      action: "تحديث كتاب دراسي",
      entityType: "book",
      entityId: updated.id,
      entityName: updated.title,
      actor,
    });
    return this.getById(updated.id);
  },
  async remove(id: string, actor?: JwtPayload | null) {
    const deleted = await bookRepository.deleteById(id);
    if (!deleted) throw AppError.notFound("الكتاب غير موجود");
    await recordAuditLog({
      action: "حذف كتاب دراسي",
      entityType: "book",
      entityId: deleted.id,
      entityName: deleted.title,
      actor,
    });
    return { id: deleted.id };
  },
};

export const productService = {
  async list(query: PaginationQuery & { lowStock?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["name", "sku", "description"]),
      ...(query.lowStock === "true"
        ? { $expr: { $lte: ["$stock", "$lowStockThreshold"] } }
        : {}),
    };
    const res = await productRepository.findPaginated(filter, query, {
      path: "categoryId",
      select: "name",
    });
    return {
      docs: res.docs.map((d) => mapCategoryPopulated(d as Record<string, unknown>)),
      meta: res.meta,
    };
  },
  async getById(id: string) {
    const doc = await productRepository.findById(id, { path: "categoryId", select: "name" });
    if (!doc) throw AppError.notFound("المنتج غير موجود");
    return mapCategoryPopulated(doc.toJSON() as Record<string, unknown>);
  },
  async create(data: Record<string, unknown>, actor?: JwtPayload | null) {
    const created = await productRepository.create(data);
    await recordAuditLog({
      action: "إضافة منتج جديد",
      entityType: "product",
      entityId: created.id,
      entityName: created.name,
      actor,
    });
    return this.getById(created.id);
  },
  async update(id: string, data: Record<string, unknown>, actor?: JwtPayload | null) {
    const updated = await productRepository.updateById(id, data);
    if (!updated) throw AppError.notFound("المنتج غير موجود");
    await recordAuditLog({
      action: "تحديث منتج",
      entityType: "product",
      entityId: updated.id,
      entityName: updated.name,
      actor,
    });
    return this.getById(updated.id);
  },
  async remove(id: string, actor?: JwtPayload | null) {
    const deleted = await productRepository.deleteById(id);
    if (!deleted) throw AppError.notFound("المنتج غير موجود");
    await recordAuditLog({
      action: "حذف منتج",
      entityType: "product",
      entityId: deleted.id,
      entityName: deleted.name,
      actor,
    });
    return { id: deleted.id };
  },
};

export const categoryService = {
  async list(query: PaginationQuery & { type?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["name", "slug", "description"]),
      ...(query.type && query.type !== "all" ? { type: query.type } : {}),
    };
    const res = await categoryRepository.findPaginated(filter, query);
    const [courseCounts, bookCounts, productCounts] = await Promise.all([
      CourseModel.aggregate([{ $group: { _id: "$categoryId", count: { $sum: 1 } } }]),
      BookModel.aggregate([{ $group: { _id: "$categoryId", count: { $sum: 1 } } }]),
      ProductModel.aggregate([{ $group: { _id: "$categoryId", count: { $sum: 1 } } }]),
    ]);

    const countMap = new Map<string, number>();
    for (const row of [...courseCounts, ...bookCounts, ...productCounts]) {
      const k = String(row._id);
      countMap.set(k, (countMap.get(k) ?? 0) + row.count);
    }

    return {
      docs: res.docs.map((cat) => {
        const c = cat as Record<string, unknown>;
        return { ...c, itemsCount: countMap.get(String(c.id)) ?? 0 };
      }),
      meta: res.meta,
    };
  },
  async getById(id: string) {
    const doc = await categoryRepository.findById(id);
    if (!doc) throw AppError.notFound("التصنيف غير موجود");
    return { ...doc.toJSON(), itemsCount: 0 };
  },
  async create(data: Record<string, unknown>, actor?: JwtPayload | null) {
    const rawSlug = String(data.slug || "").trim();
    const baseName = String(data.name || "");
    const generated =
      rawSlug ||
      slugify(baseName, { lower: true, strict: true }) ||
      `cat-${nanoid(6).toLowerCase()}`;
    data.slug = generated;

    const existing = await CategoryModel.findOne({ slug: generated });
    if (existing) {
      data.slug = `${generated}-${nanoid(4).toLowerCase()}`;
    }

    const created = await categoryRepository.create(data);
    await recordAuditLog({
      action: "إضافة تصنيف جديد",
      entityType: "category",
      entityId: created.id,
      entityName: created.name,
      actor,
    });
    return { ...created.toJSON(), itemsCount: 0 };
  },
  async update(id: string, data: Record<string, unknown>, actor?: JwtPayload | null) {
    if (data.name && !data.slug) {
      const candidate = slugify(String(data.name), { lower: true, strict: true });
      if (candidate) data.slug = candidate;
    }
    const updated = await categoryRepository.updateById(id, data);
    if (!updated) throw AppError.notFound("التصنيف غير موجود");
    await recordAuditLog({
      action: "تحديث تصنيف",
      entityType: "category",
      entityId: updated.id,
      entityName: updated.name,
      actor,
    });
    return { ...updated.toJSON(), itemsCount: 0 };
  },
  async remove(id: string, actor?: JwtPayload | null) {
    const deleted = await categoryRepository.deleteById(id);
    if (!deleted) throw AppError.notFound("التصنيف غير موجود");
    await recordAuditLog({
      action: "حذف تصنيف",
      entityType: "category",
      entityId: deleted.id,
      entityName: deleted.name,
      actor,
    });
    return { id: deleted.id };
  },
};

export const orderService = {
  async list(query: PaginationQuery & { status?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["orderNumber", "customerName", "customerEmail", "customerPhone"]),
      ...(query.status && query.status !== "all" ? { status: query.status } : {}),
    };
    return orderRepository.findPaginated(filter, query);
  },
  async getById(id: string) {
    const doc = await orderRepository.findById(id);
    if (!doc) throw AppError.notFound("الطلب غير موجود");
    return doc.toJSON();
  },
  async create(
    data: {
      orderNumber?: string;
      items: OrderItemInput[];
      [key: string]: unknown;
    },
    actor?: JwtPayload | null
  ) {
    const totalAmount = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const orderNumber = data.orderNumber?.trim() || `ORD-${nanoid(6).toUpperCase()}`;
    const created = await orderRepository.create({
      ...data,
      orderNumber,
      totalAmount: Number(totalAmount.toFixed(2)),
    });
    await recordAuditLog({
      action: "إنشاء طلب جديد",
      entityType: "order",
      entityId: created.id,
      entityName: created.orderNumber,
      actor,
    });
    return created.toJSON();
  },
  async update(id: string, data: Record<string, unknown>, actor?: JwtPayload | null) {
    if (Array.isArray(data.items)) {
      data.totalAmount = (data.items as Array<{ quantity: number; unitPrice: number }>).reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0
      );
    }
    const updated = await orderRepository.updateById(id, data);
    if (!updated) throw AppError.notFound("الطلب غير موجود");
    await recordAuditLog({
      action: "تحديث طلب",
      entityType: "order",
      entityId: updated.id,
      entityName: updated.orderNumber,
      actor,
    });
    return updated.toJSON();
  },
  async updateStatus(id: string, status: string, actor?: JwtPayload | null) {
    const updated = await OrderModel.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) throw AppError.notFound("الطلب غير موجود");
    await recordAuditLog({
      action: `تغيير حالة الطلب إلى (${status})`,
      entityType: "order",
      entityId: updated.id,
      entityName: updated.orderNumber,
      actor,
    });
    return updated.toJSON();
  },
  async remove(id: string, actor?: JwtPayload | null) {
    const deleted = await orderRepository.deleteById(id);
    if (!deleted) throw AppError.notFound("الطلب غير موجود");
    await recordAuditLog({
      action: "حذف طلب",
      entityType: "order",
      entityId: deleted.id,
      entityName: deleted.orderNumber,
      actor,
    });
    return { id: deleted.id };
  },
};

export const notificationService = {
  async list(query: PaginationQuery & { channel?: string; isRead?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["title", "message"]),
      ...(query.channel && query.channel !== "all" ? { channel: query.channel } : {}),
      ...(query.isRead === "true"
        ? { isRead: true }
        : query.isRead === "false"
          ? { isRead: false }
          : {}),
    };
    return notificationRepository.findPaginated(filter, query);
  },
  async markRead(id: string) {
    const updated = await notificationRepository.updateById(id, { isRead: true });
    if (!updated) throw AppError.notFound("الإشعار غير موجود");
    return updated.toJSON();
  },
  async markAllRead() {
    const { NotificationModel } = await import("@/models");
    await NotificationModel.updateMany({ isRead: false }, { isRead: true });
    return { success: true };
  },
};

export const settingsService = {
  async get() {
    let settings = await SettingsModel.findOne();
    if (!settings) {
      settings = await SettingsModel.create({});
    }
    return settings.toJSON();
  },
  async update(data: Record<string, unknown>, actor?: JwtPayload | null) {
    let settings = await SettingsModel.findOne();
    if (!settings) {
      settings = await SettingsModel.create(data);
    } else {
      Object.assign(settings, data);
      await settings.save();
    }
    await recordAuditLog({
      action: "تحديث إعدادات المنصة",
      entityType: "settings",
      entityId: settings.id,
      entityName: settings.platformName,
      actor,
    });
    return settings.toJSON();
  },
};
