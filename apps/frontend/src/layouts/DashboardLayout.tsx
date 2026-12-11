import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  GraduationCap,
  History,
  Languages,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  PanelRightClose,
  PanelRightOpen,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  TicketPercent,
  Truck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { NotificationDTO } from "@repo/shared";
import { siteConfig } from "@/config/site";
import { api } from "@/lib/axios";
import { cn, getInitials } from "@/lib/utils";
import { usePermissions } from "@/hooks/use-permissions";
import { useAuthStore } from "@/stores/auth.store";
import { useUiStore } from "@/stores/ui.store";
import { UserAvatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CommandMenu } from "@/components/shared/CommandMenu";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Layers,
  Package,
  BookOpen,
  GraduationCap,
  Users,
  UserCheck,
  Truck,
  Bell,
  Settings,
  Award,
  ShieldCheck,
  History,
  TicketPercent,
};

export function DashboardLayout() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, clearSession } = useAuthStore();
  const { can } = usePermissions();
  const {
    sidebarCollapsed,
    mobileSidebarOpen,
    toggleSidebar,
    setMobileSidebarOpen,
    setCommandOpen,
  } = useUiStore();

  const { data: notificationsPayload } = useQuery({
    queryKey: ["notifications", "header-feed"],
    queryFn: async () => {
      const [latestRes, unreadRes] = await Promise.all([
        api.get<{ data: NotificationDTO[] }>("/notifications", {
          params: { limit: 5, page: 1 },
        }),
        api.get("/notifications", {
          params: { isRead: "false", limit: 1 },
        }),
      ]);
      return {
        latest: latestRes.data?.data ?? [],
        unreadCount: Number(unreadRes.data?.meta?.total ?? 0),
      };
    },
    staleTime: 30_000,
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await api.patch("/notifications/read-all");
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const unreadCount = notificationsPayload?.unreadCount ?? 0;
  const latestNotifications = notificationsPayload?.latest ?? [];

  const isStudent = user?.role === "student";
  const isInstructor = user?.role === "instructor";

  const activeNavItems = isStudent
    ? siteConfig.studentNavItems
    : isInstructor
      ? siteConfig.instructorNavItems
      : siteConfig.navItems.filter((item) => can(item.permission));

  const homePath = isStudent
    ? "/student/overview"
    : isInstructor
      ? "/instructor/overview"
      : "/dashboard";
  const notificationsPath = isStudent
    ? "/student/notifications"
    : isInstructor
      ? "/instructor/notifications"
      : "/notifications";
  const settingsPath = isStudent
    ? "/student/profile"
    : isInstructor
      ? "/instructor/profile"
      : "/settings";

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore
    }
    clearSession();
    navigate("/login");
  };

  const renderNavLinks = (collapsed: boolean, onNavigate?: () => void) => (
    <nav className="mt-4 space-y-1 px-3">
      {activeNavItems.map((item) => {
        const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
        const label = i18n.language === "en" ? item.labelEn : item.labelAr;

        return (
          <NavLink
            key={item.id}
            to={item.path}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-primary text-white shadow-sm"
                  : "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground",
                collapsed && "justify-center px-2"
              )
            }
            title={collapsed ? label : undefined}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed ? <span className="truncate">{label}</span> : null}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <CommandMenu />

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 flex-col bg-sidebar text-sidebar-foreground shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="text-base font-extrabold">{t("app.name")}</span>
              <button
                type="button"
                aria-label="إغلاق القائمة"
                onClick={() => setMobileSidebarOpen(false)}
                className="rounded-lg p-1.5 text-sidebar-muted hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col items-center border-b border-white/10 px-4 py-5 text-center">
              <UserAvatar
                src={user?.avatar || "/images/avatar.png"}
                alt={user?.name || "User"}
                fallback={getInitials(user?.name || "CS")}
                className="h-16 w-16 border-2 border-primary/50"
              />
              <h3 className="mt-3 text-sm font-bold">{user?.name || "مستخدم"}</h3>
              <span className="mt-0.5 text-xs text-sidebar-muted">{user?.role}</span>
            </div>
            <div className="flex-1 overflow-y-auto pb-6">
              {renderNavLinks(false, () => setMobileSidebarOpen(false))}
            </div>
          </aside>
        </div>
      ) : null}

      {/* Desktop Fixed Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-30 hidden flex-col bg-sidebar text-sidebar-foreground transition-all duration-300 md:flex",
          sidebarCollapsed ? "w-20" : "w-64"
        )}
      >
        <div className="flex h-16 items-center justify-center border-b border-white/10 px-4">
          <Link
            to={homePath}
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              CS
            </div>
            {!sidebarCollapsed ? <span>{t("app.name")}</span> : null}
          </Link>
        </div>

        {!sidebarCollapsed ? (
          <div className="flex flex-col items-center border-b border-white/10 px-4 py-5 text-center">
            <UserAvatar
              src={user?.avatar || "/images/avatar.png"}
              alt={user?.name || "User"}
              fallback={getInitials(user?.name || "CS")}
              className="h-16 w-16 border-2 border-primary/60"
            />
            <h3 className="mt-3 line-clamp-1 text-sm font-bold">
              {user?.name || "مستخدم"}
            </h3>
            <span className="mt-0.5 text-xs text-sidebar-muted">{user?.email}</span>
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto pb-6">
          {renderNavLinks(sidebarCollapsed)}
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={cn(
          "flex min-h-screen flex-col transition-all duration-300",
          sidebarCollapsed ? "md:ps-20" : "md:ps-64"
        )}
      >
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/90 px-4 backdrop-blur-md lg:px-6 no-print">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="فتح القائمة"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hidden md:inline-flex"
              onClick={toggleSidebar}
              aria-label="طي أو توسيع القائمة"
            >
              {sidebarCollapsed ? (
                <PanelRightOpen className="h-5 w-5" />
              ) : (
                <PanelRightClose className="h-5 w-5" />
              )}
            </Button>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden h-10 w-64 items-center justify-between rounded-xl border border-border bg-muted/50 px-3 text-xs text-muted-foreground transition-colors hover:bg-muted sm:flex"
            >
              <span className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                {t("app.searchPlaceholder")}
              </span>
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar")
              }
              title="تبديل اللغة"
            >
              <Languages className="h-4 w-4" />
              <span className="hidden sm:inline">{t("app.language")}</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="تبديل المظهر"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Live Notifications Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg hover:bg-accent"
                  aria-label="الإشعارات"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 ? (
                    <span className="absolute -top-0.5 -end-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  ) : null}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">الإشعارات</span>
                    {unreadCount > 0 ? (
                      <Badge variant="default">{unreadCount} جديد</Badge>
                    ) : null}
                  </div>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => markAllReadMutation.mutate()}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      قراءة الكل
                    </button>
                  ) : null}
                </div>

                <div className="max-h-72 divide-y divide-border overflow-y-auto">
                  {latestNotifications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                      لا توجد إشعارات حالياً
                    </p>
                  ) : (
                    latestNotifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          if (!n.isRead) markReadMutation.mutate(n.id);
                          navigate(notificationsPath);
                        }}
                        className={cn(
                          "cursor-pointer px-3.5 py-2.5 transition-colors hover:bg-accent/60",
                          !n.isRead && "bg-primary/[0.04]"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="line-clamp-1 text-xs font-bold text-foreground">
                            {n.title}
                          </p>
                          {!n.isRead ? (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                          ) : null}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                          {n.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-border p-2 text-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs"
                    onClick={() => navigate(notificationsPath)}
                  >
                    عرض جميع الإشعارات
                  </Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-2 rounded-full p-1 hover:bg-accent"
                >
                  <UserAvatar
                    src={user?.avatar || "/images/avatar.png"}
                    alt={user?.name || "User"}
                    fallback={getInitials(user?.name || "CS")}
                    className="h-9 w-9"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="px-2.5 py-2">
                  <p className="text-sm font-bold">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate(settingsPath)}>
                  <Settings className="h-4 w-4" />
                  <span>
                    {isStudent || isInstructor ? "ملفي الشخصي" : t("nav.settings")}
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-rose-600 dark:text-rose-400"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t("app.logout")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
