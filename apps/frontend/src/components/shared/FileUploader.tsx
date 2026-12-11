import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { ImagePlus, Loader2, X } from "lucide-react";
import { api } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { notify } from "@/components/ToastNotification";

export function FileUploader({
  value,
  onChange,
  folder = "cloudsoft",
  label = "اسحب الصورة وأفلتها هنا، أو انقر للاختيار (ضغط WebP تلقائي)",
  className,
}: {
  value?: string;
  onChange: (urlOrDataUrl: string) => void;
  folder?: string;
  label?: string;
  className?: string;
}) {
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        const res = await api.post<{ data: { url: string; provider: string } }>(
          "/uploads/image",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        if (res.data?.data?.url) {
          onChange(res.data.data.url);
          notify.success("تم رفع الصورة وضغطها بنجاح");
          return;
        }
      } catch {
        // Fallback cleanly to client DataURL if offline or server upload fails
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            onChange(reader.result);
          }
        };
        reader.readAsDataURL(file);
      } finally {
        setUploading(false);
      }
    },
    [folder, onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxFiles: 1,
    maxSize: 4 * 1024 * 1024,
  });

  return (
    <div className={cn("space-y-2", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/40 p-4 text-center transition-colors hover:border-primary/60",
          isDragActive && "border-primary bg-primary/5"
        )}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="flex flex-col items-center gap-2 py-3 text-xs text-muted-foreground">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <span>جاري معالجة الصورة وضغطها...</span>
          </div>
        ) : value ? (
          <div className="relative">
            <img
              src={value}
              alt="معاينة"
              className="h-24 w-24 rounded-xl object-cover shadow-xs"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              aria-label="إزالة الصورة"
              className="absolute -top-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-white shadow-sm"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <>
            <ImagePlus className="mb-2 h-7 w-7 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">{label}</p>
          </>
        )}
      </div>
    </div>
  );
}
