import { useEffect } from "react";
import { Command } from "cmdk";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { Moon, Search, Sun, Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth.store";
import { useUiStore } from "@/stores/ui.store";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export function CommandMenu() {
  const { commandOpen, setCommandOpen } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const items =
    user?.role === "student"
      ? siteConfig.studentNavItems
      : user?.role === "instructor"
        ? siteConfig.instructorNavItems
        : siteConfig.navItems;
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { i18n } = useTranslation();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [commandOpen, setCommandOpen]);

  const go = (path: string) => {
    setCommandOpen(false);
    navigate(path);
  };

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="max-w-lg overflow-hidden p-0">
        <Command className="bg-card text-foreground">
          <div className="flex items-center border-b border-border px-3">
            <Search className="me-2 h-4 w-4 text-muted-foreground" />
            <Command.Input
              placeholder="ابحث عن صفحة أو أمر سريع..."
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Command.List className="max-h-72 overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
              لا توجد نتائج مطابقة.
            </Command.Empty>
            <Command.Group heading="الصفحات" className="px-2 py-1 text-xs text-muted-foreground">
              {items.map((item) => (
                <Command.Item
                  key={item.id}
                  value={`${item.labelAr} ${item.labelEn}`}
                  onSelect={() => go(item.path)}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm text-foreground aria-selected:bg-accent"
                >
                  <span>{i18n.language === "en" ? item.labelEn : item.labelAr}</span>
                  <span className="text-xs text-muted-foreground">{item.path}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="إجراءات سريعة" className="mt-2 px-2 py-1 text-xs text-muted-foreground">
              <Command.Item
                value="تبديل الوضع الليلي dark light"
                onSelect={() => {
                  setTheme(theme === "dark" ? "light" : "dark");
                  setCommandOpen(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground aria-selected:bg-accent"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>تبديل الوضع الليلي / النهاري</span>
              </Command.Item>
              <Command.Item
                value="تغيير اللغة language arabic english"
                onSelect={() => {
                  i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar");
                  setCommandOpen(false);
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground aria-selected:bg-accent"
              >
                <Languages className="h-4 w-4" />
                <span>تبديل اللغة (العربية / English)</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
