import { useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  Columns3,
  Copy,
  Download,
  Printer,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { notify } from "@/components/ToastNotification";
import type { PaginationMeta } from "@repo/shared";
import { ImportDialog, type ImportConfig } from "./ImportDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/controls";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/textarea";
import { copyTableText, exportToCsv } from "@/lib/export";
import { EmptyState } from "./EmptyState";

interface ExportConfig<TData> {
  filename: string;
  headers: string[];
  getRowValues: (row: TData) => Array<string | number | boolean | null | undefined>;
}

interface DataTableProps<TData extends { id: string }> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  meta?: PaginationMeta;
  isLoading?: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  onPageChange: (page: number) => void;
  searchPlaceholder?: string;
  toolbarExtra?: React.ReactNode;
  enableRowSelection?: boolean;
  onBulkDelete?: (ids: string[]) => void;
  exportConfig?: ExportConfig<TData>;
  importConfig?: ImportConfig;
}

export function DataTable<TData extends { id: string }>({
  columns,
  data,
  meta,
  isLoading = false,
  search,
  onSearchChange,
  onPageChange,
  searchPlaceholder = "بحث في السجلات...",
  toolbarExtra,
  enableRowSelection = false,
  onBulkDelete,
  exportConfig,
  importConfig,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [importOpen, setImportOpen] = useState(false);

  const finalColumns: ColumnDef<TData, unknown>[] = enableRowSelection
    ? [
        {
          id: "select",
          header: ({ table }) => (
            <Checkbox
              checked={table.getIsAllPageRowsSelected()}
              onCheckedChange={(val) => table.toggleAllPageRowsSelected(Boolean(val))}
              aria-label="تحديد الكل"
            />
          ),
          cell: ({ row }) => (
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(val) => row.toggleSelected(Boolean(val))}
              aria-label="تحديد الصف"
            />
          ),
          enableSorting: false,
          enableHiding: false,
        },
        ...columns,
      ]
    : columns;

  const table = useReactTable({
    data,
    columns: finalColumns,
    getRowId: (row) => row.id,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id]);

  const handleExportCsv = () => {
    if (!exportConfig) return;
    const rows = data.map(exportConfig.getRowValues);
    exportToCsv(exportConfig.filename, exportConfig.headers, rows);
    notify.success("تم تصدير الملف بصيغة CSV/Excel بنجاح");
  };

  const handleCopy = async () => {
    if (!exportConfig) return;
    const rows = data.map(exportConfig.getRowValues);
    await copyTableText(exportConfig.headers, rows);
    notify.success("تم نسخ بيانات الجدول إلى الحافظة");
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="ps-9"
            />
          </div>
          {toolbarExtra}
          {selectedIds.length > 0 && onBulkDelete ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                onBulkDelete(selectedIds);
                setRowSelection({});
              }}
            >
              <Trash2 className="h-4 w-4" />
              حذف المحدد ({selectedIds.length})
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {importConfig ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setImportOpen(true)}
            >
              <Upload className="h-3.5 w-3.5 text-primary" />
              استيراد CSV
            </Button>
          ) : null}
          {exportConfig ? (
            <>
              <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
                <Copy className="h-3.5 w-3.5" />
                نسخ
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
                <Download className="h-3.5 w-3.5" />
                تصدير إكسل
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                طباعة
              </Button>
            </>
          ) : null}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <Columns3 className="h-3.5 w-3.5" />
                الأعمدة
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((col) => col.getCanHide())
                .map((col) => (
                  <DropdownMenuItem
                    key={col.id}
                    onClick={(e) => {
                      e.preventDefault();
                      col.toggleVisibility(!col.getIsVisible());
                    }}
                  >
                    <Checkbox checked={col.getIsVisible()} />
                    <span>
                      {typeof col.columnDef.header === "string"
                        ? col.columnDef.header
                        : col.id}
                    </span>
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="p-4">
            <EmptyState />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs font-bold text-muted-foreground">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        scope="col"
                        onClick={header.column.getToggleSortingHandler()}
                        className="px-4 py-3.5 text-start whitespace-nowrap select-none cursor-pointer"
                      >
                        <div className="flex items-center gap-1">
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                          {header.column.getIsSorted() === "asc"
                            ? " ↑"
                            : header.column.getIsSorted() === "desc"
                              ? " ↓"
                              : ""}
                        </div>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-border">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-muted/40"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 align-middle">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {meta && meta.totalPages > 0 ? (
        <div className="no-print flex flex-col items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground sm:flex-row">
          <div>
            إجمالي السجلات: <strong className="text-foreground">{meta.total}</strong> — صفحة{" "}
            <strong className="text-foreground">{meta.page}</strong> من{" "}
            <strong className="text-foreground">{meta.totalPages}</strong>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!meta.hasPrevPage}
              onClick={() => onPageChange(meta.page - 1)}
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
              السابق
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!meta.hasNextPage}
              onClick={() => onPageChange(meta.page + 1)}
            >
              التالي
              <ChevronLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
            </Button>
          </div>
        </div>
      ) : null}

      {importConfig ? (
        <ImportDialog
          open={importOpen}
          onOpenChange={setImportOpen}
          config={importConfig}
        />
      ) : null}
    </div>
  );
}
