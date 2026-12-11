import type { NextRequest } from "next/server";
import { ROLE_PERMISSIONS, type Role } from "@repo/shared";
import { AppError } from "@/utils/api-error";
import { verifyAccessToken, type JwtPayload } from "@/utils/crypto";

export interface AuthContext {
  user: JwtPayload;
}

export function hasPermission(role: Role, requiredPermission?: string): boolean {
  if (!requiredPermission) return true;
  const permissions = ROLE_PERMISSIONS[role] ?? [];
  if (permissions.includes("*")) return true;
  if (permissions.includes(requiredPermission)) return true;

  const [resource] = requiredPermission.split(":");
  if (resource && permissions.includes(`${resource}:manage`)) return true;

  return false;
}

export async function authenticateRequest(
  req: NextRequest,
  requiredPermission?: string
): Promise<JwtPayload> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw AppError.unauthorized();
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw AppError.unauthorized();
  }

  let payload: JwtPayload;
  try {
    payload = await verifyAccessToken(token);
  } catch {
    throw AppError.unauthorized("انتهت صلاحية الجلسة أو الرمز غير صالح");
  }

  if (!hasPermission(payload.role, requiredPermission)) {
    throw AppError.forbidden();
  }

  return payload;
}
