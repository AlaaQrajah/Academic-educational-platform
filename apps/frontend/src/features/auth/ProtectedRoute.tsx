import { Navigate, Outlet } from "react-router-dom";
import type { Role } from "@repo/shared";
import { useAuthStore } from "@/stores/auth.store";

export function getHomePathForRole(role?: Role | null) {
  if (role === "student") return "/student/overview";
  if (role === "instructor") return "/instructor/overview";
  return "/dashboard";
}

export function ProtectedRoute({ allowedRoles }: { allowedRoles?: Role[] }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);

  if (!isAuthenticated || !accessToken) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  return <Outlet />;
}

export function RoleHomeRedirect() {
  const user = useAuthStore((s) => s.user);
  return <Navigate to={getHomePathForRole(user?.role)} replace />;
}
