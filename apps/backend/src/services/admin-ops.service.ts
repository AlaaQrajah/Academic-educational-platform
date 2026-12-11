import type { FilterQuery } from "mongoose";
import type {
  AdminCreateUserInput,
  AdminUpdateUserInput,
  PaginationQuery,
} from "@repo/shared";
import { StudentModel, TeacherModel, UserModel } from "@/models";
import { auditLogRepository, buildSearchFilter, userRepository } from "@/repositories";
import { AppError } from "@/utils/api-error";
import { hashPassword, type JwtPayload } from "@/utils/crypto";
import { recordAuditLog } from "./audit.service";

export const usersAdminService = {
  async list(query: PaginationQuery & { role?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["name", "email", "phone"]),
      ...(query.role && query.role !== "all" ? { role: query.role } : {}),
    };
    return userRepository.findPaginated(filter, query);
  },

  async create(input: AdminCreateUserInput, actor?: JwtPayload | null) {
    const email = input.email.toLowerCase();
    const exists = await UserModel.findOne({ email });
    if (exists) {
      throw AppError.conflict("البريد الإلكتروني مسجل مسبقاً");
    }

    const passwordHash = await hashPassword(input.password);
    const created = await UserModel.create({
      name: input.name,
      email,
      passwordHash,
      role: input.role,
      phone: input.phone ?? "",
      isActive: input.isActive,
      avatar: "/images/avatar.png",
    });

    if (input.role === "student") {
      const stExists = await StudentModel.findOne({ email });
      if (!stExists) {
        await StudentModel.create({
          studentCode: `STD-${Math.floor(1000 + Math.random() * 9000)}`,
          name: input.name,
          email,
          phone: input.phone || "0500000000",
          status: "active",
          avatar: "/images/avatar.png",
        });
      }
    } else if (input.role === "instructor") {
      const tExists = await TeacherModel.findOne({ email });
      if (!tExists) {
        await TeacherModel.create({
          name: input.name,
          email,
          phone: input.phone || "0550000000",
          specialization: "تدريب عام",
          qualification: "بكالوريوس",
          status: "active",
        });
      }
    }

    await recordAuditLog({
      action: `إنشاء حساب مستخدم (${input.role})`,
      entityType: "user",
      entityId: created.id,
      entityName: created.name,
      actor,
    });

    const json = created.toJSON();
    delete (json as Record<string, unknown>).passwordHash;
    return json;
  },

  async update(id: string, input: AdminUpdateUserInput, actor?: JwtPayload | null) {
    if (actor?.sub === id && input.isActive === false) {
      throw AppError.badRequest("لا يمكنك تعطيل حسابك الشخصي أثناء الجلسة");
    }

    const updateData: Record<string, unknown> = { ...input };
    if (input.email) {
      updateData.email = input.email.toLowerCase();
    }
    if (input.password && input.password.length >= 8) {
      updateData.passwordHash = await hashPassword(input.password);
    }
    delete updateData.password;

    const updated = await UserModel.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      throw AppError.notFound("المستخدم غير موجود");
    }

    await recordAuditLog({
      action: "تحديث بيانات وصلاحية مستخدم",
      entityType: "user",
      entityId: updated.id,
      entityName: updated.name,
      actor,
    });

    return updated.toJSON();
  },

  async remove(id: string, actor?: JwtPayload | null) {
    if (actor?.sub === id) {
      throw AppError.badRequest("لا يمكنك حذف حسابك الشخصي");
    }
    const deleted = await UserModel.findByIdAndDelete(id);
    if (!deleted) {
      throw AppError.notFound("المستخدم غير موجود");
    }
    await recordAuditLog({
      action: "حذف مستخدم",
      entityType: "user",
      entityId: deleted.id,
      entityName: deleted.name,
      actor,
    });
    return { id: deleted.id };
  },
};

export const auditLogsService = {
  async list(query: PaginationQuery & { entityType?: string }) {
    const filter: FilterQuery<unknown> = {
      ...buildSearchFilter(query.search, ["action", "entityName", "actorName", "entityType"]),
      ...(query.entityType && query.entityType !== "all"
        ? { entityType: query.entityType }
        : {}),
    };
    return auditLogRepository.findPaginated(filter, query);
  },
};
