import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  DollarSign,
  Package,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";
import type { DashboardOverviewDTO } from "@repo/shared";
import { api } from "@/lib/axios";
import { formatCurrency } from "@/lib/utils";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/textarea";

const KPI_META = {
  students: {
    title: "الطلاب المسجلين",
    subtitle: "إجمالي المسجلين في المنصة",
    icon: Users,
    gradient: "from-rose-600 to-pink-600",
    format: (v: number) => `${v} طالب`,
  },
  inventory: {
    title: "المنتجات والكتب المتوفرة",
    subtitle: "إجمالي القطع في المخزون",
    icon: Package,
    gradient: "from-emerald-600 to-teal-600",
    format: (v: number) => `${v} قطعة`,
  },
  orders: {
    title: "الشحنات والطلبات",
    subtitle: "الطلبات الفعالة والمكتملة",
    icon: Truck,
    gradient: "from-blue-600 to-indigo-600",
    format: (v: number) => `${v} طلب`,
  },
  revenue: {
    title: "صافي الأرباح",
    subtitle: "الدورات والمبيعات المباشرة",
    icon: DollarSign,
    gradient: "from-amber-600 to-orange-600",
    format: (v: number) => formatCurrency(v),
  },
} as const;

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: async () => {
      const res = await api.get<{ data: DashboardOverviewDTO }>("/dashboard");
      return res.data.data;
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="لوحة الإحصائيات العامة"
        description="ملخص حي لأداء المنصة التعليمية والمتجر الإلكتروني"
      />

      {/* 4 High-Contrast KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))
          : data?.kpis.map((kpi) => {
              const meta = KPI_META[kpi.key];
              const Icon = meta.icon;
              return (
                <div
                  key={kpi.key}
                  className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${meta.gradient} p-5 text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white/90">{meta.title}</p>
                      <h3 className="mt-2 text-2xl font-extrabold tracking-tight">
                        {meta.format(kpi.value)}
                      </h3>
                      <p className="mt-1 text-xs text-white/80">{meta.subtitle}</p>
                    </div>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5 text-xs font-bold">
                    <TrendingUp className="h-3.5 w-3.5" />
                    +{kpi.growthPercent}% هذا الشهر
                  </div>
                </div>
              );
            })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>نسبة تسجيل الطلاب والمبيعات الشهرية</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.monthlySeries ?? []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="students"
                    name="الطلاب الجدد"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="sales"
                    name="الطلبات"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>توزيع الإيرادات حسب الأقسام</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.revenueBreakdown ?? []}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {(data?.revenueBreakdown ?? []).map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => formatCurrency(Number(val))}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            آخر العمليات والنشاطات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <div className="divide-y divide-border">
              {(data?.recentActivities ?? []).map((act) => (
                <div
                  key={act.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="default">{act.entityType}</Badge>
                    <div>
                      <span className="font-semibold text-foreground">{act.action}</span>{" "}
                      <span className="text-muted-foreground">— {act.entityName}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>بواسطة: {act.actorName}</span>
                    <span>
                      {new Date(act.createdAt).toLocaleDateString("ar-EG", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
