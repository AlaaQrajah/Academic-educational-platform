import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  Bell,
  BookOpen,
  GraduationCap,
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
  Sun,
  Truck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { api } from "@/lib/axios";
import { cn, getInitials } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { useUiStore } from "@/stores/ui.store";
import { UserAvatar } from "@/components/ui/avatar";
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
};

export function DashboardLayout() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const { user, clearSession } = useAuthStore();
  const {
    sidebarCollapsed,
    mobileSidebarOpen,
    toggleSidebar,
    setMobileSidebarOpen,
    setCommandOpen,
  } = useUiStore();

  const { data: unreadData } = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: async () => {
      const res = await api.get("/notifications", {
        params: { isRead: "false", limit: 1 },
      });
      return res.data?.meta?.total ?? 0;
    },
    staleTime: 60_000,
  });

  const unreadCount = typeof unreadData === "number" ? unreadData : 0;
  const isStudent = user?.role === "student";
  const activeNavItems = isStudent ? siteConfig.studentNavItems : siteConfig.navItems;
  const homePath = isStudent ? "/student/overview" : "/dashboard";
  const notificationsPath = isStudent ? "/student/notifications" : "/notifications";
  const settingsPath = isStudent ? "/student/profile" : "/settings";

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
                alt={user?.name || "Admin"}
                fallback={getInitials(user?.name || "AD")}
                className="h-16 w-16 border-2 border-primary/50"
              />
              <h3 className="mt-3 text-sm font-bold">{user?.name || "مدير النظام"}</h3>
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
              alt={user?.name || "Admin"}
              fallback={getInitials(user?.name || "AD")}
              className="h-16 w-16 border-2 border-primary/60"
            />
            <h3 className="mt-3 line-clamp-1 text-sm font-bold">
              {user?.name || "مدير النظام"}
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
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/90 px-4 backdrop-blur-md lg:px-6">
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

            <Link
              to={notificationsPath}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-accent"
              aria-label="الإشعارات"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 ? (
                <span className="absolute -top-0.5 -end-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full p-1 hover:bg-accent"
                >
                  <UserAvatar
                    src={user?.avatar || "/images/avatar.png"}
                    alt={user?.name || "User"}
                    fallback={getInitials(user?.name || "AD")}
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
                  <span>{isStudent ? "ملفي الشخصي" : t("nav.settings")}</span>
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
