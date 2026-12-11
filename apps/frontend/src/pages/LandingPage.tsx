import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  Award,
  BookOpen,
  GraduationCap,
  Layers,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import { api } from "@/lib/axios";
import { formatCurrency } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { getHomePathForRole } from "@/features/auth/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface PublicCatalogDTO {
  stats: {
    studentsCount: number;
    coursesCount: number;
    booksCount: number;
    teachersCount: number;
    productsCount: number;
  };
  featuredCourses: Array<{
    id: string;
    title: string;
    description: string;
    price: number;
    durationHours: number;
    enrolledCount: number;
    lessonsCount: number;
    teacherName: string;
    categoryName: string;
  }>;
  featuredBooks: Array<{
    id: string;
    title: string;
    author: string;
    price: number;
    format: string;
    categoryName: string;
  }>;
}

export default function LandingPage() {
  const { theme, setTheme } = useTheme();
  const { isAuthenticated, user } = useAuthStore();

  const { data: catalog } = useQuery({
    queryKey: ["public-catalog"],
    queryFn: async () => {
      const res = await api.get<{ data: PublicCatalogDTO }>("/public/catalog");
      return res.data.data;
    },
  });

  const homeUrl = getHomePathForRole(user?.role);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-white shadow-sm">
              CS
            </div>
            <div>
              <p className="text-base font-extrabold leading-none">منصة CloudSoft Pro</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                الأكاديمية الذكية والمتجر المتكامل
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="تبديل المظهر"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {isAuthenticated && user ? (
              <Button asChild>
                <Link to={homeUrl}>
                  الذهاب للوحة التحكم
                  <ArrowLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline">
                  <Link to="/verify">التحقق من شهادة</Link>
                </Button>
                <Button asChild>
                  <Link to="/login">تسجيل الدخول / حساب جديد</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/[0.07] via-background to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="mb-4 px-3 py-1 text-xs" variant="secondary">
              <Sparkles className="me-1.5 h-3.5 w-3.5 text-primary" />
              منصة تعليمية وتجارية متكاملة (Full-Stack LMS & Store)
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              تعلم البرمجة والتقنية باحتراف، وتابع تقدمك نحو{" "}
              <span className="text-primary">شهادات معتمدة</span>
            </h1>
            <p className="mt-5 text-base leading-8 text-muted-foreground sm:text-lg">
              تجمع منصة CloudSoft Pro بين الفصول التفاعلية، الاختبارات الذكية، نقاشات
              المدربين، مكتبة الكتب الرقمية، ومتجر المستلزمات التقنية في مكان واحد.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link to={isAuthenticated ? homeUrl : "/login"}>
                  {isAuthenticated ? "دخول البوابة الآن" : "ابدأ رحلتك التعليمية مجاناً"}
                  <ArrowLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/verify">تحقق من مصداقية شهادة</Link>
              </Button>
            </div>
          </div>

          {/* Live Stats Bar */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              {
                label: "طالب مسجل",
                value: catalog?.stats.studentsCount ?? 25,
                icon: Users,
              },
              {
                label: "دورة تدريبية",
                value: catalog?.stats.coursesCount ?? 12,
                icon: GraduationCap,
              },
              {
                label: "كتاب ومرجع",
                value: catalog?.stats.booksCount ?? 15,
                icon: BookOpen,
              },
              {
                label: "خبير ومدرب",
                value: catalog?.stats.teachersCount ?? 10,
                icon: Award,
              },
            ].map((stat) => (
              <Card key={stat.label} className="border-border/70 bg-card/80">
                <CardContent className="flex items-center gap-3 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold">{stat.value}+</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold">أبرز الدورات التدريبية</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              مسارات عملية مزودة بدروس مرئية واختبارات وشهادات فورية برمز QR
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to={isAuthenticated ? "/student/courses" : "/login"}>
              استعرض الكل
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {(catalog?.featuredCourses ?? []).map((course) => (
            <Card key={course.id} className="flex flex-col justify-between">
              <CardContent className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <Badge variant="secondary">{course.categoryName}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {course.durationHours} ساعة • {course.lessonsCount} دروس
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold">{course.title}</h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-6 text-muted-foreground">
                    {course.description}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-foreground">
                    المدرب: {course.teacherName}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-xl font-extrabold text-primary">
                    {formatCurrency(course.price)}
                  </span>
                  <Button asChild size="sm">
                    <Link to={isAuthenticated ? "/student/courses" : "/login"}>
                      سجّل الآن
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Features & Security */}
      <section className="border-t border-border bg-muted/30 py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "حماية مؤسسية ومصادقة ثنائية",
              desc: "نظام أدوار RBAC متقدم، مصادقة ثنائية 2FA، وسجل تدقيق كامل لجميع العمليات.",
            },
            {
              icon: Layers,
              title: "بوابات مستقلة لكل دور",
              desc: "تجربة مخصصة للإدارة، بوابة متكاملة للمدرس لإدارة الدروس، وبوابة تعلم تفاعلية للطالب.",
            },
            {
              icon: Award,
              title: "شهادات موثقة برمز QR",
              desc: "تصدر الشهادة تلقائياً فور اجتياز الدروس والاختبار مع صفحة تحقق عامة فورية.",
            },
          ].map((item) => (
            <Card key={item.title}>
              <CardContent className="space-y-2 p-6">
                <item.icon className="h-8 w-8 text-primary" />
                <h3 className="font-extrabold">{item.title}</h3>
                <p className="text-xs leading-6 text-muted-foreground">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} منصة CloudSoft Pro التعليمية والتجارية — جميع الحقوق محفوظة
      </footer>
    </div>
  );
}
