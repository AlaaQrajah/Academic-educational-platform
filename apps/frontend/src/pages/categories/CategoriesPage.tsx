import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Edit, Layers, Plus, Trash2 } from "lucide-react";
import {
  categorySchema,
  type CategoryDTO,
  type CreateCategoryInput,
} from "@repo/shared";
import { useDebounce } from "@/hooks/use-debounce";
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

const TYPE_LABELS: Record<string, string> = {
  course: "دورات",
  book: "كتب",
  product: "منتجات",
};

export default function CategoriesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryDTO | null>(null);
  const [deleting, setDeleting] = useState<CategoryDTO | null>(null);

  const { data, isLoading } = useResourceList<CategoryDTO>(
    "categories",
    "/categories",
    {
      page,
      limit: 10,
      search: debouncedSearch,
      type: typeFilter,
    }
  );

  const { createMutation, updateMutation, deleteMutation } = useResourceMutations<
    CreateCategoryInput,
    Partial<CreateCategoryInput>
  >("categories", "/categories");

  const form = useForm<CreateCategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      type: "product",
      icon: "Layers",
      color: "#2563eb",
      description: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (editing) {
      form.reset(editing);
    } else {
      form.reset({
        name: "",
        slug: "",
        type: "product",
        icon: "Layers",
        color: "#2563eb",
        description: "",
        isActive: true,
      });
    }
  }, [editing, form, formOpen]);

  const onSubmit = async (values: CreateCategoryInput) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const columns: ColumnDef<CategoryDTO, unknown>[] = [
    {
      accessorKey: "name",
      header: "التصنيف",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: row.original.color || "#2563eb" }}
          >
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <p className="font-bold">{row.original.name}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {row.original.slug}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: "القسم",
      cell: ({ row }) => (
        <Badge variant="default">
          {TYPE_LABELS[row.original.type] ?? row.original.type}
        </Badge>
      ),
    },
    {
      accessorKey: "itemsCount",
      header: "العناصر المرتبطة",
      cell: ({ row }) => (
        <Badge variant="secondary">{row.original.itemsCount} عنصر</Badge>
      ),
    },
    {
      accessorKey: "description",
      header: "الوصف",
      cell: ({ row }) => (
        <span className="line-clamp-1 max-w-xs text-muted-foreground">
          {row.original.description || "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "العمليات",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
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
        title="تصنيفات المنتجات والأقسام"
        description="تنظيم تصنيفات الدورات التدريبية والكتب ومنتجات المتجر"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة تصنيف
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
        searchPlaceholder="ابحث عن تصنيف..."
        toolbarExtra={
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الأقسام</SelectItem>
              <SelectItem value="course">دورات</SelectItem>
              <SelectItem value="book">كتب</SelectItem>
              <SelectItem value="product">منتجات</SelectItem>
            </SelectContent>
          </Select>
        }
        exportConfig={{
          filename: "categories",
          headers: ["الاسم", "الرابط", "النوع", "العناصر"],
          getRowValues: (c) => [c.name, c.slug, c.type, c.itemsCount],
        }}
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل تصنيف" : "إضافة تصنيف جديد"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>اسم التصنيف</Label>
                <Input {...form.register("name")} />
              </div>
              <div className="space-y-1.5">
                <Label>الرابط المختصر (Slug)</Label>
                <Input
                  {...form.register("slug")}
                  placeholder="اتركه فارغاً للتوليد التلقائي"
                />
              </div>
              <div className="space-y-1.5">
                <Label>القسم</Label>
                <Select
                  value={form.watch("type")}
                  onValueChange={(v) =>
                    form.setValue("type", v as CreateCategoryInput["type"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">منتجات</SelectItem>
                    <SelectItem value="course">دورات</SelectItem>
                    <SelectItem value="book">كتب</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>اللون المميز</Label>
                <Input type="color" className="h-10 p-1" {...form.register("color")} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>الوصف</Label>
              <Textarea {...form.register("description")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">{editing ? "حفظ التعديلات" : "إضافة التصنيف"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={`هل تريد حذف التصنيف "${deleting?.name}"؟`}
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
