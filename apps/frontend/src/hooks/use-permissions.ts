import { ROLE_PERMISSIONS } from "@repo/shared";
import { useAuthStore } from "@/stores/auth.store";

export function usePermissions() {
  const user = useAuthStore((s) => s.user);

  const can = (permission?: string) => {
    if (!permission) return true;
    if (!user) return false;
    const perms = ROLE_PERMISSIONS[user.role] ?? [];
    if (perms.includes("*") || perms.includes(permission)) return true;
    const [resource] = permission.split(":");
    return Boolean(resource && perms.includes(`${resource}:manage`));
  };

  return { can, role: user?.role ?? null };
}
