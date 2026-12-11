import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { BookOpen, Edit, ExternalLink, Plus, Trash2 } from "lucide-react";
import {
  bookSchema,
  type BookDTO,
  type CategoryDTO,
  type CreateBookInput,
} from "@repo/shared";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency } from "@/lib/utils";
import {
  useResourceList,
  useResourceMutations,
} from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FORMAT_LABELS: Record<string, string> = {
  physical: "ورقي",
  digital: "رقمي PDF",
  both: "ورقي + رقمي",
};

export default function BooksPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formatFilter, setFormatFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BookDTO | null>(null);
  const [deleting, setDeleting] = useState<BookDTO | null>(null);

  const { data, isLoading } = useResourceList<BookDTO>("books", "/books", {
    page,
    limit: 10,
    search: debouncedSearch,
    format: formatFilter,
  });

  const { data: categoriesData } = useResourceList<CategoryDTO>(
    "categories",
    "/categories",
    { page: 1, limit: 50, type: "book" }
  );

  const { createMutation, updateMutation, deleteMutation } = useResourceMutations<
    CreateBookInput,
    Partial<CreateBookInput>
  >("books", "/books");

  const form = useForm<CreateBookInput>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: "",
      author: "",
      isbn: "",
      categoryId: "",
      price: 29,
      stock: 10,
      format: "both",
      previewUrl: "",
      description: "",
    },
  });

  useEffect(() => {
    if (editing) {
      form.reset(editing);
    } else {
      form.reset({
        title: "",
        author: "",
        isbn: `978-603-${Math.floor(10000 + Math.random() * 89999)}`,
        categoryId: categoriesData?.data[0]?.id ?? "",
        price: 29,
        stock: 10,
        format: "both",
        previewUrl: "",
        description: "",
      });
    }
  }, [editing, form, formOpen, categoriesData]);

  const onSubmit = async (values: CreateBookInput) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const columns: ColumnDef<BookDTO, unknown>[] = [
    {
      accessorKey: "title",
      header: "الكتاب",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold">{row.original.title}</p>
            <p className="text-xs text-muted-foreground">{row.original.author}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "isbn",
      header: "ISBN",
      cell: ({ row }) => (
        <span className="font-mono text-xs" dir="ltr">
          {row.original.isbn}
        </span>
      ),
    },
    {
      accessorKey: "format",
      header: "النسخة",
      cell: ({ row }) => (
        <Badge variant="secondary">
          {FORMAT_LABELS[row.original.format] ?? row.original.format}
        </Badge>
      ),
    },
    {
      accessorKey: "stock",
      header: "المخزون",
      cell: ({ row }) => (
        <Badge variant={row.original.stock <= 5 ? "warning" : "success"}>
          {row.original.stock} نسخة
        </Badge>
      ),
    },
    {
      accessorKey: "price",
      header: "السعر",
      cell: ({ row }) => (
        <span className="font-bold">{formatCurrency(row.original.price)}</span>
      ),
    },
    {
      id: "actions",
      header: "العمليات",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          {row.original.previewUrl ? (
            <Button type="button" variant="outline" size="sm" asChild>
              <a href={row.original.previewUrl} target="_blank" rel="noreferrer" title="معاينة PDF">
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditing(row.original);
              setFormOpen(true);
            }}
          >
            <Edit className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-rose-600"
            onClick={() => setDeleting(row.original)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="إدارة الكتب الدراسية"
        description="إدارة المراجع والكتب الورقية والرقمية وروابط المعاينة"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة كتاب
          </Button>
        }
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
        searchPlaceholder="ابحث بعنوان الكتاب، المؤلف، أو ISBN..."
        toolbarExtra={
          <Select value={formatFilter} onValueChange={setFormatFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الصيغ</SelectItem>
              <SelectItem value="physical">ورقي</SelectItem>
              <SelectItem value="digital">رقمي PDF</SelectItem>
              <SelectItem value="both">ورقي + رقمي</SelectItem>
            </SelectContent>
          </Select>
        }
        exportConfig={{
          filename: "books",
          headers: ["العنوان", "المؤلف", "ISBN", "السعر", "المخزون"],
          getRowValues: (b) => [b.title, b.author, b.isbn, b.price, b.stock],
        }}
        importConfig={{
          resource: "books",
          queryKey: "books",
          sampleHeaders: ["العنوان", "المؤلف", "ISBN", "السعر", "المخزون"],
          sampleRow: ["مقدمة في TypeScript", "أ. محمد العلي", "978-603-99001", "45", "20"],
          columnMap: {
            "العنوان": "title",
            "المؤلف": "author",
            "السعر": "price",
            "المخزون": "stock",
            ISBN: "isbn",
          },
        }}
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل كتاب" : "إضافة كتاب جديد"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>عنوان الكتاب</Label>
                <Input {...form.register("title")} />
              </div>
              <div className="space-y-1.5">
                <Label>المؤلف</Label>
                <Input {...form.register("author")} />
              </div>
              <div className="space-y-1.5">
                <Label>رقم ISBN</Label>
                <Input {...form.register("isbn")} />
              </div>
              <div className="space-y-1.5">
                <Label>التصنيف</Label>
                <Select
                  value={form.watch("categoryId")}
                  onValueChange={(v) => form.setValue("categoryId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categoriesData?.data ?? []).map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>السعر ($)</Label>
                <Input type="number" step="0.01" {...form.register("price")} />
              </div>
              <div className="space-y-1.5">
                <Label>الكمية</Label>
                <Input type="number" {...form.register("stock")} />
              </div>
              <div className="space-y-1.5">
                <Label>النسخة</Label>
                <Select
                  value={form.watch("format")}
                  onValueChange={(v) =>
                    form.setValue("format", v as CreateBookInput["format"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="both">ورقي + رقمي</SelectItem>
                    <SelectItem value="physical">ورقي</SelectItem>
                    <SelectItem value="digital">رقمي PDF</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>رابط معاينة PDF</Label>
                <Input {...form.register("previewUrl")} placeholder="https://..." />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>وصف الكتاب</Label>
              <Textarea {...form.register("description")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">{editing ? "حفظ التعديلات" : "إضافة الكتاب"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={`هل تريد حذف الكتاب "${deleting?.title}"؟`}
        onConfirm={async () => {
          if (deleting) {
            await deleteMutation.mutateAsync(deleting.id);
            setDeleting(null);
          }
        }}
      />
    </div>
  );
}
