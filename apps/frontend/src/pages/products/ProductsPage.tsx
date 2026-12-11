import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { AlertTriangle, Edit, Package, Plus, Trash2 } from "lucide-react";
import {
  productSchema,
  type CategoryDTO,
  type CreateProductInput,
  type ProductDTO,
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
import { FileUploader } from "@/components/shared/FileUploader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/controls";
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

export default function ProductsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProductDTO | null>(null);
  const [deleting, setDeleting] = useState<ProductDTO | null>(null);

  const { data, isLoading } = useResourceList<ProductDTO>("products", "/products", {
    page,
    limit: 10,
    search: debouncedSearch,
    lowStock: lowStockOnly ? "true" : undefined,
  });

  const { data: categoriesData } = useResourceList<CategoryDTO>(
    "categories",
    "/categories",
    { page: 1, limit: 50, type: "product" }
  );

  const { createMutation, updateMutation, deleteMutation } = useResourceMutations<
    CreateProductInput,
    Partial<CreateProductInput>
  >("products", "/products");

  const form = useForm<CreateProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      categoryId: "",
      price: 49,
      discountPercent: 0,
      stock: 15,
      lowStockThreshold: 5,
      image: "",
      description: "",
      isAvailable: true,
    },
  });

  useEffect(() => {
    if (editing) {
      form.reset(editing);
    } else {
      form.reset({
        name: "",
        sku: `PRD-${Math.floor(100000 + Math.random() * 899999)}`,
        categoryId: categoriesData?.data[0]?.id ?? "",
        price: 49,
        discountPercent: 0,
        stock: 15,
        lowStockThreshold: 5,
        image: "",
        description: "",
        isAvailable: true,
      });
    }
  }, [editing, form, formOpen, categoriesData]);

  const onSubmit = async (values: CreateProductInput) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const columns: ColumnDef<ProductDTO, unknown>[] = [
    {
      accessorKey: "name",
      header: "المنتج",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.original.image ? (
            <img
              src={row.original.image}
              alt={row.original.name}
              className="h-10 w-10 rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600">
              <Package className="h-5 w-5" />
            </div>
          )}
          <div>
            <p className="font-bold">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.categoryName || "عام"}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "sku",
      header: "SKU",
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.sku}</span>,
    },
    {
      accessorKey: "price",
      header: "السعر",
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <span className="font-bold">{formatCurrency(row.original.finalPrice)}</span>
          {row.original.discountPercent > 0 ? (
            <div className="flex items-center gap-1 text-xs">
              <span className="line-through text-muted-foreground">
                {formatCurrency(row.original.price)}
              </span>
              <Badge variant="success">-{row.original.discountPercent}%</Badge>
            </div>
          ) : null}
        </div>
      ),
    },
    {
      accessorKey: "stock",
      header: "المخزون",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Badge variant={row.original.isLowStock ? "destructive" : "success"}>
            {row.original.isLowStock ? (
              <AlertTriangle className="h-3 w-3" />
            ) : null}
            {row.original.stock} متوفر
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "isAvailable",
      header: "الحالة",
      cell: ({ row }) => (
        <Badge variant={row.original.isAvailable ? "success" : "secondary"}>
          {row.original.isAvailable ? "متاح للبيع" : "غير متاح"}
        </Badge>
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
        title="إدارة المنتجات والمخزون"
        description="متابعة الأسعار والخصومات وتنبيهات انخفاض المخزون"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            إضافة منتج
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
        searchPlaceholder="ابحث باسم المنتج أو رمز SKU..."
        toolbarExtra={
          <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs">
            <Switch
              checked={lowStockOnly}
              onCheckedChange={(v) => {
                setLowStockOnly(v);
                setPage(1);
              }}
            />
            <span>منخفض المخزون فقط</span>
          </div>
        }
        exportConfig={{
          filename: "products",
          headers: ["المنتج", "SKU", "السعر", "الخصم %", "المخزون"],
          getRowValues: (p) => [
            p.name,
            p.sku,
            p.finalPrice,
            p.discountPercent,
            p.stock,
          ],
        }}
        importConfig={{
          resource: "products",
          queryKey: "products",
          sampleHeaders: ["المنتج", "SKU", "السعر", "الخصم %", "المخزون"],
          sampleRow: ["سماعة بلوتوث", "PRD-9901", "85", "10", "15"],
          columnMap: {
            "المنتج": "name",
            SKU: "sku",
            "السعر": "price",
            "الخصم %": "discountPercent",
            "المخزون": "stock",
          },
        }}
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "تعديل منتج" : "إضافة منتج جديد"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>اسم المنتج</Label>
                <Input {...form.register("name")} />
              </div>
              <div className="space-y-1.5">
                <Label>رمز SKU</Label>
                <Input {...form.register("sku")} />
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
                <Label>نسبة الخصم (%)</Label>
                <Input type="number" {...form.register("discountPercent")} />
              </div>
              <div className="space-y-1.5">
                <Label>الكمية المتوفرة</Label>
                <Input type="number" {...form.register("stock")} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>وصف المنتج</Label>
              <Textarea {...form.register("description")} />
            </div>
            <div className="space-y-1.5">
              <Label>صورة المنتج</Label>
              <FileUploader
                value={form.watch("image")}
                onChange={(val) => form.setValue("image", val)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={form.watch("isAvailable")}
                onCheckedChange={(v) => form.setValue("isAvailable", v)}
              />
              <Label>المنتج متاح للبيع</Label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">{editing ? "حفظ التعديلات" : "إضافة المنتج"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={`هل تريد حذف المنتج "${deleting?.name}"؟`}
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
