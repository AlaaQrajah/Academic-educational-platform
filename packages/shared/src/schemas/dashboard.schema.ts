export interface KpiStat {
  key: "students" | "inventory" | "orders" | "revenue";
  value: number;
  growthPercent: number;
}

export interface MonthlyChartPoint {
  month: string;
  students: number;
  sales: number;
  revenue: number;
}

export interface RevenueBreakdownPoint {
  name: string;
  key: "courses" | "books" | "products";
  value: number;
  color: string;
}

export interface RecentActivityItem {
  id: string;
  action: string;
  entityType: string;
  entityName: string;
  actorName: string;
  createdAt: string;
}

export interface DashboardOverviewDTO {
  kpis: KpiStat[];
  monthlySeries: MonthlyChartPoint[];
  revenueBreakdown: RevenueBreakdownPoint[];
  recentActivities: RecentActivityItem[];
}
