import { NextRequest } from "next/server";
import { getCorsHeaders, handleCorsPreflight } from "@/middlewares/cors";
import { authenticateRequest } from "@/middlewares/with-auth";
import { checkRateLimit } from "@/middlewares/with-rate-limit";
import { uploadAndOptimizeImage } from "@/services/storage.service";
import { AppError } from "@/utils/api-error";
import { fail, ok } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  const corsHeaders = getCorsHeaders(req);
  try {
    await checkRateLimit(req);
    await authenticateRequest(req);

    const contentType = req.headers.get("content-type") ?? "";
    let fileBuffer: Buffer;
    let folder = "cloudsoft";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const folderField = formData.get("folder");
      if (typeof folderField === "string" && folderField.trim()) {
        folder = folderField.trim();
      }
      if (!file || !(file instanceof File)) {
        throw AppError.badRequest("يرجى اختيار ملف صورة صالح");
      }
      if (!file.type.startsWith("image/")) {
        throw AppError.badRequest("يسمح برفع ملفات الصور فقط");
      }
      if (file.size > 4 * 1024 * 1024) {
        throw AppError.badRequest("الحد الأقصى لحجم الصورة 4 ميجابايت");
      }
      const arrayBuffer = await file.arrayBuffer();
      fileBuffer = Buffer.from(arrayBuffer);
    } else {
      const json = (await req.json()) as { dataUrl?: string; folder?: string };
      if (!json?.dataUrl || !json.dataUrl.startsWith("data:image/")) {
        throw AppError.badRequest("بيانات الصورة غير صالحة");
      }
      if (json.folder) folder = json.folder;
      const base64Part = json.dataUrl.split(",")[1] ?? "";
      fileBuffer = Buffer.from(base64Part, "base64");
    }

    const result = await uploadAndOptimizeImage({ buffer: fileBuffer, folder });
    const res = ok(result, "تم ضغط الصورة ومعالجتها بنجاح");
    for (const [k, v] of Object.entries(corsHeaders)) {
      res.headers.set(k, v);
    }
    return res;
  } catch (error) {
    if (error instanceof AppError) {
      return fail(error.message, error.statusCode, error.code, error.errors, corsHeaders);
    }
    return fail("تعذر معالجة الصورة المرفوعة", 500, "UPLOAD_ERROR", undefined, corsHeaders);
  }
}

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
