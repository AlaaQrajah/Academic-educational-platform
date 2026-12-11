import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { History } from "lucide-react";
import type { AuditLogDTO } from "@repo/shared";
import { useDebounce } from "@/hooks/use-debounce";
import { useResourceList } from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [entityType, setEntityType] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useResourceList<AuditLogDTO>(
    "audit-logs",
    "/audit-logs",
    {
      page,
      limit: 15,
      search: debouncedSearch,
      entityType,
    }
  );

  const columns: ColumnDef<AuditLogDTO, unknown>[] = [
    {
      accessorKey: "action",
      header: "العملية المنفذة",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 font-semibold">
          <History className="h-4 w-4 text-primary" />
          {row.original.action}
        </div>
      ),
    },
    {
      accessorKey: "entityType",
      header: "القسم",
      cell: ({ row }) => <Badge variant="default">{row.original.entityType}</Badge>,
    },
    { accessorKey: "entityName", header: "العنصر المتأثر" },
    { accessorKey: "actorName", header: "المنفذ" },
    {
      accessorKey: "createdAt",
      header: "التوقيت",
      cell: ({ row }) =>
        new Date(row.original.createdAt).toLocaleString("ar-EG", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="سجل التدقيق الكامل (Audit Logs)"
        description="تتبع كافة عمليات الإضافة والتعديل والحذف والتسجيل عبر المنصة"
      />

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onPageChange={setPage}
        searchPlaceholder="ابحث في سجل التدقيق..."
        toolbarExtra={
          <Select value={entityType} onValueChange={setEntityType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأقسام</SelectItem>
              <SelectItem value="student">الطلاب</SelectItem>
              <SelectItem value="teacher">المدرسين</SelectItem>
              <SelectItem value="course">الدورات</SelectItem>
              <SelectItem value="book">الكتب</SelectItem>
              <SelectItem value="product">المنتجات</SelectItem>
              <SelectItem value="order">الطلبات</SelectItem>
              <SelectItem value="user">المستخدمين</SelectItem>
              <SelectItem value="settings">الإعدادات</SelectItem>
            </SelectContent>
          </Select>
        }
        exportConfig={{
          filename: "audit-logs",
          headers: ["العملية", "القسم", "العنصر", "المنفذ", "التاريخ"],
          getRowValues: (a) => [
            a.action,
            a.entityType,
            a.entityName,
            a.actorName,
            a.createdAt,
          ],
        }}
      />
    </div>
  );
}
