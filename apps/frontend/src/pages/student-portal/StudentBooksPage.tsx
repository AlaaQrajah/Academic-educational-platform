import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { notify } from "@/components/ToastNotification";
import {
  BookOpen,
  ExternalLink,
  Search,
  ShoppingCart,
} from "lucide-react";
import type { BookDTO } from "@repo/shared";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { useCartStore } from "@/stores/cart.store";
import { useResourceList } from "@/features/shared/use-crud-resource";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FORMAT_LABELS: Record<string, string> = {
  physical: "نسخة ورقية",
  digital: "نسخة رقمية PDF",
  both: "ورقي + رقمي",
};

export default function StudentBooksPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [format, setFormat] = useState("all");
  const debouncedSearch = useDebounce(search, 300);

  const addItem = useCartStore((s) => s.addItem);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const { data, isLoading } = useResourceList<BookDTO>("books", "/books", {
    page: 1,
    limit: 50,
    search: debouncedSearch,
    format,
  });

  const books = data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="المكتبة والكتب الدراسية"
        description="تصفح المراجع الدراسية، حمّل المعاينات الرقمية، أو أضف النسخ إلى سلتك"
        actions={
          <Button variant="outline" onClick={() => navigate("/student/store")}>
            <ShoppingCart className="h-4 w-4" />
            سلة المشتريات ({cartCount})
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بعنوان الكتاب أو المؤلف..."
            className="ps-9"
          />
        </div>

        <Select value={format} onValueChange={setFormat}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الصيغ</SelectItem>
            <SelectItem value="physical">نسخة ورقية</SelectItem>
            <SelectItem value="digital">نسخة رقمية PDF</SelectItem>
            <SelectItem value="both">ورقي + رقمي</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <EmptyState title="لا توجد كتب مطابقة" />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <Card key={book.id} className="flex flex-col justify-between">
              <CardContent className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <Badge variant="secondary">
                      {FORMAT_LABELS[book.format] ?? book.format}
                    </Badge>
                    <span className="text-lg font-extrabold text-primary">
                      {formatCurrency(book.price)}
                    </span>
                  </div>
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-foreground">{book.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    تأليف: {book.author}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                    {book.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  {book.previewUrl ? (
                    <Button variant="outline" size="sm" asChild>
                      <a href={book.previewUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="h-3.5 w-3.5" />
                        معاينة
                      </a>
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="sm"
                    className="flex-1"
                    disabled={book.stock <= 0}
                    onClick={() => {
                      addItem({
                        itemType: "book",
                        itemId: book.id,
                        title: book.title,
                        unitPrice: book.price,
                      });
                      notify.success(`تمت إضافة "${book.title}" إلى السلة`);
                    }}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {book.stock > 0 ? "إضافة للسلة" : "نفذت الكمية"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
