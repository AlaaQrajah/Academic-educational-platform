import { AuditLogModel } from "@/models";
import type { JwtPayload } from "@/utils/crypto";

export async function recordAuditLog(params: {
  action: string;
  entityType: string;
  entityId?: string;
  entityName: string;
  actor?: JwtPayload | null;
}) {
  try {
    await AuditLogModel.create({
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? "",
      entityName: params.entityName,
      actorId: params.actor?.sub,
      actorName: params.actor?.name ?? "النظام",
    });
  } catch {
    // Non-blocking audit log
  }
}
