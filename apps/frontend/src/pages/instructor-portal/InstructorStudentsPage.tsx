import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useDebounce } from "@/hooks/use-debounce";
import { useResourceList } from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";

interface InstructorStudentRow {
  id: string;
  studentCode: string;
  studentName: string;
  studentEmail: string;
  phone: string;
  courseTitle: string;
  progressPercent: number;
  status: "active" | "completed";
  enrolledAt: string;
}

export default function InstructorStudentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useResourceList<InstructorStudentRow>(
    "instructor-students",
    "/instructor/students",
    { page, limit: 10, search: debouncedSearch }
  );

  const columns: ColumnDef<InstructorStudentRow, unknown>[] = [
    {
      accessorKey: "studentCode",
      header: "#",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-bold text-primary">
          {row.original.studentCode}
        </span>
      ),
    },
    {
      accessorKey: "studentName",
      header: "الطالب",
      cell: ({ row }) => (
        <div>
          <p className="font-bold">{row.original.studentName}</p>
          <p className="text-xs text-muted-foreground" dir="ltr">
            {row.original.studentEmail}
          </p>
        </div>
      ),
    },
    { accessorKey: "courseTitle", header: "الدورة" },
    {
      accessorKey: "progressPercent",
      header: "نسبة التقدم",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${row.original.progressPercent}%` }}
            />
          </div>
          <Badge variant="secondary">{row.original.progressPercent}%</Badge>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "الحالة",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="طلاب دوراتي"
        description="متابعة الطلاب المسجلين في دوراتك ونسب إتمامهم للدروس"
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
        searchPlaceholder="ابحث باسم الطالب أو الدورة..."
      />
    </div>
  );
}
