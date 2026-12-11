import { Badge, type BadgeProps } from "@/components/ui/badge";

const STATUS_MAP: Record<
  string,
  { label: string; variant: BadgeProps["variant"]; dot?: string }
> = {
  active: { label: "فعال", variant: "success", dot: "bg-emerald-500" },
  suspended: { label: "موقوف", variant: "destructive", dot: "bg-rose-500" },
  graduated: { label: "متخرج", variant: "default", dot: "bg-blue-500" },
  on_leave: { label: "في إجازة", variant: "warning", dot: "bg-amber-500" },
  inactive: { label: "غير نشط", variant: "secondary", dot: "bg-slate-400" },
  published: { label: "منشور", variant: "success", dot: "bg-emerald-500" },
  draft: { label: "مسودة", variant: "secondary", dot: "bg-slate-400" },
  completed: { label: "مكتمل", variant: "default", dot: "bg-blue-500" },
  pending: { label: "قيد المراجعة", variant: "warning", dot: "bg-amber-500" },
  processing: { label: "قيد التجهيز", variant: "default", dot: "bg-blue-500" },
  shipped: { label: "تم الشحن", variant: "default", dot: "bg-indigo-500" },
  delivered: { label: "تم التسليم", variant: "success", dot: "bg-emerald-500" },
  cancelled: { label: "ملغي", variant: "destructive", dot: "bg-rose-500" },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS_MAP[status] ?? {
    label: status,
    variant: "secondary" as const,
  };

  return (
    <Badge variant={entry.variant}>
      {entry.dot ? (
        <span className={`h-1.5 w-1.5 rounded-full ${entry.dot}`} />
      ) : null}
      {entry.label}
    </Badge>
  );
}
