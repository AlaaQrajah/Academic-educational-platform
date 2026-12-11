import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { api } from "@/lib/axios";
import { exportToCsv } from "@/lib/export";
import { parseCsvText } from "@/lib/import";
import { notify } from "@/components/ToastNotification";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ImportConfig {
  resource: "students" | "books" | "products";
  queryKey: string;
  sampleHeaders: string[];
  sampleRow: string[];
  columnMap: Record<string, string>;
}

export function ImportDialog({
  open,
  onOpenChange,
  config,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: ImportConfig;
}) {
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<Array<Record<string, string>>>([]);
  const [filename, setFilename] = useState("");
  const [resultSummary, setResultSummary] = useState<{
    importedCount: number;
    failedCount: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);

  const importMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<{
        data: {
          importedCount: number;
          failedCount: number;
          errors: Array<{ row: number; message: string }>;
        };
      }>(`/bulk-import/${config.resource}`, { rows });
      return res.data.data;
    },
    onSuccess: async (res) => {
      setResultSummary(res);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [config.queryKey] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
      notify.success(`تم استيراد ${res.importedCount} سجل بنجاح`);
    },
    onError: () => notify.error("فشل استيراد الملف، تحقق من تنسيق الأعمدة"),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    setResultSummary(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const parsed = parseCsvText(reader.result, config.columnMap);
        setRows(parsed);
      }
    };
    reader.readAsText(file, "utf-8");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) {
          setRows([]);
          setFilename("");
          setResultSummary(null);
        }
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            استيراد جماعي من ملف CSV / Excel
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 p-3 text-xs">
            <span>حمل قالب CSV الجاهز واملأه بالبيانات ثم ارفعه هنا:</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                exportToCsv(
                  `template-${config.resource}`,
                  config.sampleHeaders,
                  [config.sampleRow]
                )
              }
            >
              <Download className="h-3.5 w-3.5" />
              تنزيل القالب
            </Button>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center hover:border-primary/60">
            <Upload className="mb-2 h-8 w-8 text-primary" />
            <span className="font-bold">
              {filename || "اختر ملف CSV (UTF-8) من جهازك"}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              يدعم الفواصل القياسية والعناوين العربية أو الإنجليزية
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {rows.length > 0 ? (
            <div className="rounded-xl border border-border bg-card p-3 text-xs">
              <p className="font-bold text-foreground">
                تمت قراءة {rows.length} صفاً بنجاح (معاينة أول 3 صفوف):
              </p>
              <pre className="mt-2 max-h-32 overflow-auto rounded-lg bg-muted p-2 text-[11px]" dir="ltr">
                {JSON.stringify(rows.slice(0, 3), null, 2)}
              </pre>
            </div>
          ) : null}

          {resultSummary ? (
            <div className="space-y-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
              <p className="font-bold text-emerald-700 dark:text-emerald-300">
                تم استيراد: {resultSummary.importedCount} • فشل:{" "}
                {resultSummary.failedCount}
              </p>
              {resultSummary.errors.slice(0, 4).map((er, i) => (
                <p key={i} className="text-rose-600">
                  صف {er.row}: {er.message}
                </p>
              ))}
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            إغلاق
          </Button>
          <Button
            type="button"
            disabled={rows.length === 0 || importMutation.isPending}
            onClick={() => importMutation.mutate()}
          >
            {importMutation.isPending ? "جاري الاستيراد..." : `بدء الاستيراد (${rows.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
